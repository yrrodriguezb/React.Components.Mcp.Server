import {
  McpResource,
  McpToolRequest,
  McpToolResponse,
  McpServerCapabilities,
} from '../../shared/types/mcp';

export interface IMcpServer {
  initialize(): Promise<void>;
  shutdown(): Promise<void>;
  getCapabilities(): McpServerCapabilities;
  listResources(): Promise<McpResource[]>;
  getResource(uri: string): Promise<McpResource | null>;
  executeTool(request: McpToolRequest): Promise<McpToolResponse>;
  isRunning(): boolean;
}
