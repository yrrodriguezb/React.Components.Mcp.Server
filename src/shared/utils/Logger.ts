import { Environment } from '../config/Environment';

export enum LogLevel {
  ERROR = 0,
  WARN = 1,
  INFO = 2,
  DEBUG = 3,
}

export class Logger {
  private static instance: Logger;
  private logLevel: LogLevel;

  // ANSI color codes
  private readonly colors = {
    reset: '\x1b[0m',
    red: '\x1b[31m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    green: '\x1b[32m',
    gray: '\x1b[90m',
    bold: '\x1b[1m',
  };

  private constructor() {
    this.logLevel = this.parseLogLevel(Environment.config.logLevel);
  }

  static getInstance(): Logger {
    if (!Logger.instance) {
      Logger.instance = new Logger();
    }
    return Logger.instance;
  }

  private parseLogLevel(level: string): LogLevel {
    switch (level.toLowerCase()) {
      case 'error':
        return LogLevel.ERROR;
      case 'warn':
        return LogLevel.WARN;
      case 'info':
        return LogLevel.INFO;
      case 'debug':
        return LogLevel.DEBUG;
      default:
        return LogLevel.INFO;
    }
  }

  private shouldLog(level: LogLevel): boolean {
    return level <= this.logLevel;
  }

  private colorize(text: string, color: string): string {
    return `${color}${text}${this.colors.reset}`;
  }

  private formatMessage(
    level: string,
    message: string,
    color: string,
    data?: Record<string, unknown>
  ): string {
    const timestamp = this.colorize(new Date().toISOString(), this.colors.gray);
    const levelText = this.colorize(`[${level}]`, color);
    const baseMessage = `${timestamp} ${levelText} ${message}`;

    if (data) {
      const dataText = this.colorize(
        JSON.stringify(data, null, 2),
        this.colors.gray
      );
      return `${baseMessage}\n${dataText}`;
    }

    return baseMessage;
  }

  error(message: string, error?: Error | Record<string, unknown>): void {
    if (!this.shouldLog(LogLevel.ERROR)) return;

    if (error instanceof Error) {
      const formattedMessage = this.formatMessage(
        'ERROR',
        message,
        this.colors.red
      );
      const errorStack = this.colorize(
        error.stack ?? error.message,
        this.colors.red
      );
      console.error(`${formattedMessage}\n${errorStack}`);
    } else {
      console.error(
        this.formatMessage('ERROR', message, this.colors.red, error)
      );
    }
  }

  warn(message: string, data?: Record<string, unknown>): void {
    if (!this.shouldLog(LogLevel.WARN)) return;
    console.warn(this.formatMessage('WARN', message, this.colors.yellow, data));
  }

  info(message: string, data?: Record<string, unknown>): void {
    if (!this.shouldLog(LogLevel.INFO)) return;
    console.info(this.formatMessage('INFO', message, this.colors.blue, data));
  }

  debug(message: string, data?: Record<string, unknown>): void {
    if (!this.shouldLog(LogLevel.DEBUG)) return;
    console.debug(
      this.formatMessage('DEBUG', message, this.colors.green, data)
    );
  }
}
