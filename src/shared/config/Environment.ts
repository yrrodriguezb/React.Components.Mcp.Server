import { config } from 'dotenv';
import { join } from 'path';
import * as dotnetExpand from 'dotenv-expand';

// Load environment files in order of precedence
// .env.local takes precedence over .env
const envFiles = ['.env', '.env.local'];
let configEnvironment;

for (const envFile of envFiles) {
  configEnvironment = config({ path: envFile });
  // if (configEnvironment.parsed) {
  //   console.log(`[DEBUG] Loaded ${envFile}`);
  // }
}

if (configEnvironment) {
  dotnetExpand.expand(configEnvironment);
}

// console.log(
//   `[DEBUG] Loaded environment variables: ${JSON.stringify(process.env, null, 2)}`
// );

export interface EnvironmentConfig {
  docsPath: string;
  examplesPath: string;
  nodeEnv: string;
  logLevel: string;
}

export class Environment {
  private static _config: EnvironmentConfig;

  static get config(): EnvironmentConfig {
    if (!Environment._config) {
      Environment._config = Environment.loadConfig();
    }
    return Environment._config;
  }

  private static loadConfig(): EnvironmentConfig {
    const baseDir = process.env.MCP_SERVER_BASE_DIR ?? process.cwd();

    return {
      docsPath: process.env.MCP_SERVER_DOCS_PATH ?? join(baseDir, 'docs'),
      examplesPath:
        process.env.MCP_SERVER_EXAMPLES_PATH ?? join(baseDir, 'examples'),
      nodeEnv: process.env.NODE_ENV ?? 'development',
      logLevel: process.env.MCP_SERVER_LOG_LEVEL ?? 'info',
    };
  }

  static isDevelopment(): boolean {
    return Environment.config.nodeEnv === 'development';
  }

  static isProduction(): boolean {
    return Environment.config.nodeEnv === 'production';
  }

  static isTest(): boolean {
    return Environment.config.nodeEnv === 'test';
  }
}
