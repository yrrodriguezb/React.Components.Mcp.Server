#!/usr/bin/env node

import { spawn, ChildProcess } from 'child_process';
import { EventEmitter } from 'events';
import {
  McpRequest,
  McpNotification,
  McpResponse,
  PendingRequest,
  InitializeParams,
  ToolCallParams,
  SearchDocumentArgs,
  GetDocumentArgs,
  DocumentMetadata
} from './types';

export class McpClient extends EventEmitter {
  private process: ChildProcess | null = null;
  private requestId = 1;
  private pendingRequests = new Map<number, PendingRequest>();

  constructor() {
    super();
  }

  async start(): Promise<void> {
    console.log('🚀 Starting MCP Server...');

    // Start the server process
    this.process = spawn('node', ['dist/index.js'], {
      stdio: ['pipe', 'pipe', 'pipe'],
      env: { ...process.env, NODE_ENV: 'development' }
    });

    if (!this.process.stderr || !this.process.stdout || !this.process.stdin) {
      throw new Error('Failed to create process streams');
    }

    this.process.stderr.on('data', (data: Buffer) => {
      console.log('📝 Server log:', data.toString().trim());
    });

    this.process.stdout.on('data', (data: Buffer) => {
      const messages = data.toString().trim().split('\n');
      for (const message of messages) {
        if (message.trim()) {
          try {
            const response: McpResponse = JSON.parse(message);
            this.handleResponse(response);
          } catch (error) {
            console.log('📝 Server output:', message);
          }
        }
      }
    });

    this.process.on('error', (error: Error) => {
      console.error('❌ Server process error:', error);
    });

    this.process.on('exit', (code: number | null) => {
      console.log(`📤 Server exited with code ${code}`);
    });

    // Wait a bit for server to start
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Send initialize request
    await this.initialize();
  }

  async initialize(): Promise<unknown> {
    console.log('🤝 Initializing MCP connection...');

    const initParams: InitializeParams = {
      protocolVersion: '2024-11-05',
      capabilities: {
        roots: {
          listChanged: true
        },
        sampling: {}
      },
      clientInfo: {
        name: 'test-client',
        version: '1.0.0'
      }
    };

    const response = await this.sendRequest('initialize', initParams);
    console.log('✅ Initialization response:', JSON.stringify(response, null, 2));

    // Send initialized notification
    this.sendNotification('notifications/initialized');

    return response;
  }

  async sendRequest(method: string, params: Record<string, unknown> = {}): Promise<unknown> {
    if (!this.process || !this.process.stdin) {
      throw new Error('Process not available');
    }

    const id = this.requestId++;
    const request: McpRequest = {
      jsonrpc: '2.0',
      id,
      method,
      params
    };

    return new Promise((resolve, reject) => {
      this.pendingRequests.set(id, { resolve, reject });
      this.process!.stdin!.write(JSON.stringify(request) + '\n');

      // Timeout after 10 seconds
      setTimeout(() => {
        if (this.pendingRequests.has(id)) {
          this.pendingRequests.delete(id);
          reject(new Error('Request timeout'));
        }
      }, 10000);
    });
  }

  sendNotification(method: string, params: Record<string, unknown> = {}): void {
    if (!this.process || !this.process.stdin) {
      throw new Error('Process not available');
    }

    const notification: McpNotification = {
      jsonrpc: '2.0',
      method,
      params
    };
    this.process.stdin.write(JSON.stringify(notification) + '\n');
  }

  private handleResponse(response: McpResponse): void {
    if (response.id && this.pendingRequests.has(response.id)) {
      const { resolve, reject } = this.pendingRequests.get(response.id)!;
      this.pendingRequests.delete(response.id);

      if (response.error) {
        reject(new Error(JSON.stringify(response.error)));
      } else {
        resolve(response.result);
      }
    }
  }

  async testTools(): Promise<void> {
    console.log('\n🔧 Testing MCP tools...\n');

    try {
      // Test 1: List available tools
      console.log('1️⃣ Testing tools/list...');
      const tools = await this.sendRequest('tools/list');
      console.log('✅ Available tools:', JSON.stringify(tools, null, 2));

      const toolsResult = tools as { tools?: Array<{ name: string }> };
      if (toolsResult.tools && toolsResult.tools.length > 0) {
        // Test 2: Refresh documents
        await this.testRefreshDocuments();

        // Test 3: Search documents
        const searchResult = await this.testSearchDocuments();

        // Test 4: Get a specific document (if any found)
        await this.testGetDocument(searchResult);

        // Test 5: Search by type
        await this.testSearchByType();

        // Test 6: Search by tags
        await this.testSearchByTags();
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      console.error('❌ Error testing tools:', errorMessage);
    }
  }

  private async testRefreshDocuments(): Promise<void> {
    console.log('\n2️⃣ Testing refresh_documents...');
    const refreshParams: ToolCallParams = {
      name: 'refresh_documents',
      arguments: {}
    };

    const refreshResult = await this.sendRequest('tools/call', refreshParams);
    console.log('✅ Refresh result:', JSON.stringify(refreshResult, null, 2));
  }

  private async testSearchDocuments(): Promise<unknown> {
    console.log('\n3️⃣ Testing search_documents...');
    const searchParams: ToolCallParams = {
      name: 'search_documents',
      arguments: {
        query: 'component',
        limit: 5
      } as SearchDocumentArgs
    };

    const searchResult = await this.sendRequest('tools/call', searchParams);
    console.log('✅ Search result:', JSON.stringify(searchResult, null, 2));
    return searchResult;
  }

  private async testGetDocument(searchResult: unknown): Promise<void> {
    const result = searchResult as { content?: Array<{ type: string; text: string }> };

    if (result.content && result.content[0] && result.content[0].text) {
      try {
        const searchData: DocumentMetadata[] = JSON.parse(result.content[0].text);
        if (searchData.length > 0) {
          const firstDoc = searchData[0];
          console.log('\n4️⃣ Testing get_document...');

          const getDocParams: ToolCallParams = {
            name: 'get_document',
            arguments: {
              id: firstDoc.id
            } as GetDocumentArgs
          };

          const docResult = await this.sendRequest('tools/call', getDocParams);
          console.log('✅ Document result:', JSON.stringify(docResult, null, 2));
        }
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        console.log('ℹ️ Could not parse search results for document test:', errorMessage);
      }
    }
  }

  private async testSearchByType(): Promise<void> {
    console.log('\n5️⃣ Testing search by type (component)...');
    const typeSearchParams: ToolCallParams = {
      name: 'search_documents',
      arguments: {
        type: 'component'
      } as SearchDocumentArgs
    };

    const typeSearchResult = await this.sendRequest('tools/call', typeSearchParams);
    console.log('✅ Type search result:', JSON.stringify(typeSearchResult, null, 2));
  }

  private async testSearchByTags(): Promise<void> {
    console.log('\n6️⃣ Testing search by tags...');
    const tagSearchParams: ToolCallParams = {
      name: 'search_documents',
      arguments: {
        tags: ['button']
      } as SearchDocumentArgs
    };

    const tagSearchResult = await this.sendRequest('tools/call', tagSearchParams);
    console.log('✅ Tag search result:', JSON.stringify(tagSearchResult, null, 2));
  }

  async stop(): Promise<void> {
    console.log('\n🛑 Stopping client...');
    if (this.process) {
      this.process.kill('SIGTERM');
    }
  }
}