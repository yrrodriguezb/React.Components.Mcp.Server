export interface McpToolSchema {
  type: 'object';
  properties: Record<string, McpSchemaProperty>;
  required?: string[];
  oneOf?: Array<{ required: string[] }>;
}

export interface McpSchemaProperty {
  type: 'string' | 'number' | 'array' | 'boolean' | 'object';
  description?: string;
  enum?: string[];
  items?: McpSchemaProperty;
  minimum?: number;
  maximum?: number;
}

export interface McpToolDefinition {
  name: string;
  description: string;
  inputSchema: McpToolSchema;
}

export type McpToolName =
  | 'search_documents'
  | 'get_document'
  | 'refresh_documents';
