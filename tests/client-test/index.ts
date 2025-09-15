#!/usr/bin/env node

import { McpClient } from './mcp-client';

// Main execution
async function main(): Promise<void> {
  const client = new McpClient();

  try {
    await client.start();
    await client.testTools();

    console.log('\n🎉 All tests completed successfully!');
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error('❌ Test failed:', errorMessage);
  } finally {
    await client.stop();
    process.exit(0);
  }
}

// Handle graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n👋 Received SIGINT, shutting down...');
  process.exit(0);
});

if (require.main === module) {
  main().catch(console.error);
}