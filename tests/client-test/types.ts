export interface McpRequest {
  jsonrpc: string;
  id: number;
  method: string;
  params?: Record<string, unknown>;
}

export interface McpNotification {
  jsonrpc: string;
  method: string;
  params?: Record<string, unknown>;
}

export interface McpResponse {
  jsonrpc: string;
  id?: number;
  result?: unknown;
  error?: {
    code: number;
    message: string;
    data?: unknown;
  };
}

export interface PendingRequest {
  resolve: (value: unknown) => void;
  reject: (error: Error) => void;
}

export interface InitializeParams {
  protocolVersion: string;
  capabilities: {
    roots?: {
      listChanged?: boolean;
    };
    sampling?: Record<string, unknown>;
  };
  clientInfo: {
    name: string;
    version: string;
  };
}

export interface ToolCallParams {
  name: string;
  arguments: Record<string, unknown>;
}

export interface SearchDocumentArgs {
  query?: string;
  type?: 'documentation' | 'example' | 'component';
  tags?: string[];
  limit?: number;
  offset?: number;
}

export interface GetDocumentArgs {
  id?: string;
  path?: string;
}

export interface DocumentMetadata {
  id: string;
  path: string;
  type: string;
  title: string;
  description: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}