import { DIContainer } from './shared/container/DIContainer';
import { Environment } from './shared/config/Environment';
import { Logger } from './shared/utils/Logger';
import { IMcpServer } from './domain/interfaces/IMcpServer';
import { IDocumentService } from './application/interfaces/IDocumentService';

async function startMcpServer(): Promise<void> {
  const logger = Logger.getInstance();

  try {
    logger.info('Starting MCP React Components Server...');
    logger.debug('Environment configuration', {
      nodeEnv: Environment.config.nodeEnv,
      docsPath: Environment.config.docsPath,
      examplesPath: Environment.config.examplesPath,
    });

    // Configure dependency injection container
    const container = DIContainer.getInstance();
    container.configure({
      docsPath: Environment.config.docsPath,
      examplesPath: Environment.config.examplesPath,
    });

    // Get document service and initialize documents
    const documentService =
      container.resolve<IDocumentService>('IDocumentService');
    await documentService.initialize();

    // Get MCP server instance
    const mcpServer = container.resolve<IMcpServer>('IMcpServer');

    // Initialize server
    await mcpServer.initialize();

    logger.info('MCP Server initialized successfully');
    logger.info('Server is ready to handle requests');

    // Handle graceful shutdown
    process.on('SIGINT', async () => {
      logger.info('Received SIGINT, shutting down gracefully...');
      await shutdownServer(mcpServer, logger);
    });

    process.on('SIGTERM', async () => {
      logger.info('Received SIGTERM, shutting down gracefully...');
      await shutdownServer(mcpServer, logger);
    });
  } catch (error) {
    logger.error('Failed to start server', error as Error);
    process.exit(1);
  }
}

async function shutdownServer(
  mcpServer: IMcpServer,
  logger: Logger
): Promise<void> {
  try {
    if (mcpServer.isRunning()) {
      await mcpServer.shutdown();
      logger.info('MCP Server shut down successfully');
    }

    // Clear container
    const container = DIContainer.getInstance();
    container.clear();

    logger.info('Server shutdown completed');
    process.exit(0);
  } catch (error) {
    logger.error('Error during shutdown', error as Error);
    process.exit(1);
  }
}

// Start the server
startMcpServer().catch(error => {
  const logger = Logger.getInstance();
  logger.error('Unhandled error during server startup', error as Error);
  process.exit(1);
});
