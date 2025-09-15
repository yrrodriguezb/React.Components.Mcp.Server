import { ErrorCode, McpError } from '@modelcontextprotocol/sdk/types.js';
import { IDocumentService } from '../../application/interfaces/IDocumentService';
import { McpToolRequest, McpToolResponse } from '../../shared/types/mcp';
import { SearchArguments } from '../../shared/types/primitives';

export class McpToolExecutor {
  constructor(private documentService: IDocumentService) {}

  async execute(request: McpToolRequest): Promise<McpToolResponse> {
    switch (request.name) {
      case 'search_documents':
        return await this.handleSearchDocuments(request);
      case 'get_document':
        return await this.handleGetDocument(request);
      case 'refresh_documents':
        return await this.handleRefreshDocuments(request);
      default:
        throw new McpError(
          ErrorCode.MethodNotFound,
          `Tool not found: ${request.name}`
        );
    }
  }

  private async handleSearchDocuments(
    request: McpToolRequest
  ): Promise<McpToolResponse> {
    const { query, type, tags, limit, offset } = request.arguments;

    const searchOptions: SearchArguments = {};

    if (typeof query === 'string') {
      searchOptions.query = query;
    }

    if (typeof type === 'string') {
      searchOptions.type = type;
    }

    if (Array.isArray(tags)) {
      const validTags = tags.filter((t): t is string => typeof t === 'string');
      if (validTags.length > 0) {
        searchOptions.tags = validTags;
      }
    }

    if (typeof limit === 'number') {
      searchOptions.limit = limit;
    }

    if (typeof offset === 'number') {
      searchOptions.offset = offset;
    }

    const result = await this.documentService.searchDocuments(searchOptions);

    if (!result.success || !result.data) {
      throw new McpError(
        ErrorCode.InternalError,
        result.error ?? 'Search failed'
      );
    }

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(
            result.data.map(doc => doc.toMcpResource()),
            null,
            2
          ),
        },
      ],
    };
  }

  private async handleGetDocument(
    request: McpToolRequest
  ): Promise<McpToolResponse> {
    const { id, path } = request.arguments;

    let result;
    if (typeof id === 'string') {
      result = await this.documentService.getDocumentById(id);
    } else if (typeof path === 'string') {
      result = await this.documentService.getDocumentByPath(path);
    } else {
      throw new McpError(
        ErrorCode.InvalidParams,
        'Either id or path must be provided'
      );
    }

    if (!result.success || !result.data) {
      throw new McpError(
        ErrorCode.InvalidRequest,
        result.error ?? 'Document not found'
      );
    }

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(
            {
              resource: result.data.toMcpResource(),
              content: result.data.content.content,
            },
            null,
            2
          ),
        },
      ],
    };
  }

  private async handleRefreshDocuments(
    _request: McpToolRequest
  ): Promise<McpToolResponse> {
    const result = await this.documentService.refreshDocuments();

    if (!result.success) {
      throw new McpError(
        ErrorCode.InternalError,
        result.error ?? 'Refresh failed'
      );
    }

    return {
      content: [
        {
          type: 'text',
          text: `Successfully refreshed ${result.data ?? 0} documents`,
        },
      ],
    };
  }
}
