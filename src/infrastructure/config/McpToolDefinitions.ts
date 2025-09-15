import { McpToolDefinition } from '../../shared/types/tool-definitions';

export const MCP_TOOL_DEFINITIONS: McpToolDefinition[] = [
  {
    name: 'search_documents',
    description: 'Search for documents by type, tags, or content',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Search query' },
        type: {
          type: 'string',
          enum: ['documentation', 'example', 'component'],
        },
        tags: { type: 'array', items: { type: 'string' } },
        limit: { type: 'number', minimum: 1, maximum: 100 },
        offset: { type: 'number', minimum: 0 },
      },
    },
  },
  {
    name: 'get_document',
    description: 'Get a specific document by ID or path',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        path: { type: 'string' },
      },
      oneOf: [{ required: ['id'] }, { required: ['path'] }],
    },
  },
  {
    name: 'refresh_documents',
    description: 'Refresh the document cache from filesystem',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
];
