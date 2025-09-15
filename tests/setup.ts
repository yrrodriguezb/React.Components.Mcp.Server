// Set test environment variables
process.env.NODE_ENV = 'test';
process.env.MCP_SERVER_LOG_LEVEL = 'error';
process.env.MCP_SERVER_DOCS_PATH = './tests/fixtures/docs';
process.env.MCP_SERVER_EXAMPLES_PATH = './tests/fixtures/examples';

// Global test setup
beforeEach(() => {
  jest.clearAllMocks();
});

// Increase timeout for integration tests
jest.setTimeout(30000);