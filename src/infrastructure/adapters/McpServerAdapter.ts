import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ErrorCode,
  ListResourcesRequestSchema,
  ListToolsRequestSchema,
  McpError,
  ReadResourceRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { IMcpServer } from '../../domain/interfaces/IMcpServer';
import { IDocumentService } from '../../application/interfaces/IDocumentService';
import {
  McpResource,
  McpToolRequest,
  McpToolResponse,
  McpServerCapabilities,
} from '../../shared/types/mcp';
import { McpToolExecutor } from '../services/McpToolExecutor';
import { MCP_TOOL_DEFINITIONS } from '../config/McpToolDefinitions';
import { Logger } from '../../shared/utils/Logger';

const { name, version } = require('../../../package.json');

export class McpServerAdapter implements IMcpServer {
  private server: Server;
  private transport: StdioServerTransport;
  private toolExecutor: McpToolExecutor;
  private _isRunning: boolean = false;
  private logger = Logger.getInstance();

  constructor(private documentService: IDocumentService) {
    this.server = new Server(
      {
        name,
        version,
      },
      {
        capabilities: {
          resources: {},
          tools: {},
        },
      }
    );

    this.transport = new StdioServerTransport();
    this.toolExecutor = new McpToolExecutor(documentService);
    this.setupHandlers();
  }

  async initialize(): Promise<void> {
    this.logger.info('Initializing MCP Server...');
    await this.server.connect(this.transport);
    this._isRunning = true;
    this.logger.info('MCP Server connected and running');
  }

  async shutdown(): Promise<void> {
    await this.server.close();
    this._isRunning = false;
  }

  getCapabilities(): McpServerCapabilities {
    return {
      resources: true,
      tools: true,
      prompts: false,
    };
  }

  async listResources(): Promise<McpResource[]> {
    this.logger.debug('listResources() called');
    const result = await this.documentService.getDocumentsAsResources();
    if (!result.success || !result.data) {
      this.logger.error('Failed to get documents as resources', {
        error: result.error,
      });
      throw new McpError(
        ErrorCode.InternalError,
        result.error ?? 'Failed to list resources'
      );
    }
    this.logger.debug('listResources() returning resources', {
      count: result.data.length,
    });
    return result.data;
  }

  async getResource(uri: string): Promise<McpResource | null> {
    const result = await this.documentService.getDocumentById(uri);
    if (!result.success) {
      return null;
    }
    return result.data?.toMcpResource() ?? null;
  }

  async executeTool(request: McpToolRequest): Promise<McpToolResponse> {
    return await this.toolExecutor.execute(request);
  }

  isRunning(): boolean {
    return this._isRunning;
  }

  private setupHandlers(): void {
    this.server.setRequestHandler(ListResourcesRequestSchema, async () => {
      this.logger.debug('Received ListResourcesRequest from MCP client');
      const resources = await this.listResources();
      this.logger.debug('Responding with resources', {
        count: resources.length,
      });
      return { resources };
    });

    this.server.setRequestHandler(ReadResourceRequestSchema, async request => {
      this.logger.debug('Received ReadResourceRequest from MCP client', {
        uri: request.params.uri,
      });
      const resource = await this.getResource(request.params.uri);
      if (!resource) {
        this.logger.error('Resource not found', { uri: request.params.uri });
        throw new McpError(
          ErrorCode.InvalidRequest,
          `Resource not found: ${request.params.uri}`
        );
      }

      const document = await this.documentService.getDocumentById(resource.id);
      if (!document.success || !document.data) {
        this.logger.error('Failed to read resource content', {
          resourceId: resource.id,
        });
        throw new McpError(
          ErrorCode.InternalError,
          'Failed to read resource content'
        );
      }

      this.logger.debug('Successfully read resource', {
        uri: request.params.uri,
        contentLength: document.data.content.content.length,
      });
      return {
        contents: [
          {
            uri: request.params.uri,
            mimeType: 'text/markdown',
            text: document.data.content.content,
          },
        ],
      };
    });

    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
      this.logger.debug('Received ListToolsRequest from MCP client');
      return { tools: MCP_TOOL_DEFINITIONS };
    });

    this.server.setRequestHandler(CallToolRequestSchema, async request => {
      this.logger.debug('Received CallToolRequest from MCP client', {
        toolName: request.params.name,
      });
      const toolRequest: McpToolRequest = {
        name: request.params.name,
        arguments: request.params.arguments as Record<
          string,
          string | number | boolean
        >,
      };

      const response = await this.executeTool(toolRequest);
      this.logger.debug('Tool execution completed', {
        toolName: request.params.name,
      });
      return { content: response.content };
    });
  }
}
