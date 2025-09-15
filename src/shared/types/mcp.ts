export interface McpResource {
  id: string;
  path: string;
  type: string;
  title: string;
  description: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface McpToolRequest {
  name: string;
  arguments: Record<string, string | number | boolean>;
}

export interface McpToolResponse {
  content: McpResponseContent[];
}

export interface McpResponseContent {
  type: 'text' | 'resource';
  text?: string;
  resource?: McpResource;
}

export interface McpServerCapabilities {
  resources?: boolean;
  tools?: boolean;
  prompts?: boolean;
}
