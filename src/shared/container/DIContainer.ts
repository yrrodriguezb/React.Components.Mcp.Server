import { IDocumentRepository } from '../../domain/interfaces/IDocumentRepository';
import { IFileSystemService } from '../../domain/interfaces/IFileSystemService';
import { IDocumentService } from '../../application/interfaces/IDocumentService';
import { IMcpServer } from '../../domain/interfaces/IMcpServer';
import { DocumentRepository } from '../../infrastructure/repositories/DocumentRepository';
import { FileSystemService } from '../../infrastructure/services/FileSystemService';
import { DocumentService } from '../../application/use-cases/DocumentService';
import { McpServerAdapter } from '../../infrastructure/adapters/McpServerAdapter';

export interface ContainerDependencies {
  docsPath: string;
  examplesPath: string;
}

export class DIContainer {
  private static instance: DIContainer;
  private dependencies: Map<string, unknown> = new Map();

  private constructor() {}

  static getInstance(): DIContainer {
    if (!DIContainer.instance) {
      DIContainer.instance = new DIContainer();
    }
    return DIContainer.instance;
  }

  register<T>(token: string, factory: () => T): void {
    this.dependencies.set(token, factory);
  }

  registerSingleton<T>(token: string, factory: () => T): void {
    let instance: T;
    this.dependencies.set(token, () => {
      if (!instance) {
        instance = factory();
      }
      return instance;
    });
  }

  resolve<T>(token: string): T {
    const factory = this.dependencies.get(token) as (() => T) | undefined;
    if (!factory) {
      throw new Error(`No registration found for token: ${token}`);
    }
    return factory();
  }

  configure(config: ContainerDependencies): void {
    // Register singletons
    this.registerSingleton<IFileSystemService>('IFileSystemService', () => {
      return new FileSystemService();
    });

    this.registerSingleton<IDocumentRepository>('IDocumentRepository', () => {
      return new DocumentRepository();
    });

    this.registerSingleton<IDocumentService>('IDocumentService', () => {
      const documentRepository = this.resolve<IDocumentRepository>(
        'IDocumentRepository'
      );
      const fileSystemService =
        this.resolve<IFileSystemService>('IFileSystemService');
      return new DocumentService(
        documentRepository,
        fileSystemService,
        config.docsPath,
        config.examplesPath
      );
    });

    this.registerSingleton<IMcpServer>('IMcpServer', () => {
      const documentService =
        this.resolve<IDocumentService>('IDocumentService');
      return new McpServerAdapter(documentService);
    });
  }

  clear(): void {
    this.dependencies.clear();
  }
}
