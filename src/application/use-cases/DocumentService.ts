import { parse } from 'path';
import matter from 'gray-matter';
import {
  IDocumentService,
  DocumentSearchOptions,
  DocumentServiceResult,
} from '../interfaces/IDocumentService';
import { IDocumentRepository } from '../../domain/interfaces/IDocumentRepository';
import { IFileSystemService } from '../../domain/interfaces/IFileSystemService';
import {
  ComponentDocument,
  DocumentType,
} from '../../domain/entities/ComponentDocument';
import { FilePath } from '../../domain/value-objects/FilePath';
import { DocumentContent } from '../../domain/value-objects/DocumentContent';
import { McpResource } from '../../shared/types/mcp';
import { Logger } from '../../shared/utils/Logger';

export class DocumentService implements IDocumentService {
  private logger = Logger.getInstance();

  constructor(
    private documentRepository: IDocumentRepository,
    private fileSystemService: IFileSystemService,
    private docsPath: string,
    private examplesPath: string
  ) {}

  async initialize(): Promise<void> {
    this.logger.info('Initializing DocumentService...');
    await this.loadDocumentsFromFilesystem();
    this.logger.info('DocumentService initialization completed');
  }

  private async loadDocumentsFromFilesystem(): Promise<void> {
    try {
      this.logger.info('Loading documents from filesystem...');
      this.logger.debug('Docs path', { path: this.docsPath });
      this.logger.debug('Examples path', { path: this.examplesPath });

      // Load documents from docs directory
      await this.loadDocumentsFromDirectory(
        this.docsPath,
        DocumentType.COMPONENT
      );

      // Load examples from examples directory
      await this.loadDocumentsFromDirectory(
        this.examplesPath,
        DocumentType.EXAMPLE
      );
    } catch (error) {
      this.logger.error(
        'Error loading documents from filesystem:',
        error as Error
      );
    }
  }

  private async loadDocumentsFromDirectory(
    directoryPath: string,
    type: DocumentType
  ): Promise<void> {
    try {
      const files = await this.fileSystemService.listFiles(
        new FilePath(directoryPath),
        '**/*.md'
      );
      this.logger.info(
        `Found ${files.length} markdown files in ${directoryPath}`
      );

      for (const fileInfo of files) {
        try {
          const content = await this.fileSystemService.readFile(fileInfo.path);
          const document = this.createDocumentFromContent(
            fileInfo.path.toString(),
            content.content,
            type
          );
          await this.documentRepository.save(document);
          this.logger.debug(`Loaded document: ${document.title}`);
        } catch (error) {
          this.logger.error(
            `Error loading document ${fileInfo.path.toString()}:`,
            error as Error
          );
        }
      }
    } catch (error) {
      this.logger.error(
        `Error scanning directory ${directoryPath}:`,
        error as Error
      );
    }
  }

  private createDocumentFromContent(
    filePath: string,
    content: string,
    type: DocumentType
  ): ComponentDocument {
    const parsedPath = parse(filePath);
    const { data: frontMatter, content: markdownContent } = matter(content);

    const title = frontMatter.title || parsedPath.name;
    const description = frontMatter.description || '';
    const tags = frontMatter.tags || [];

    return new ComponentDocument(
      parsedPath.name, // id
      new FilePath(filePath),
      new DocumentContent(markdownContent),
      type,
      title,
      {
        description,
        tags,
      }
    );
  }

  async getDocumentById(
    id: string
  ): Promise<DocumentServiceResult<ComponentDocument>> {
    try {
      const document = await this.documentRepository.findById(id);
      if (!document) {
        return { success: false, error: 'Document not found' };
      }
      return { success: true, data: document };
    } catch (error) {
      return {
        success: false,
        error: `Failed to get document: ${error instanceof Error ? error.message : 'Unknown error'}`,
      };
    }
  }

  async getDocumentByPath(
    path: string
  ): Promise<DocumentServiceResult<ComponentDocument>> {
    try {
      const filePath = new FilePath(path);
      const document = await this.documentRepository.findByPath(filePath);
      if (!document) {
        return { success: false, error: 'Document not found' };
      }
      return { success: true, data: document };
    } catch (error) {
      return {
        success: false,
        error: `Failed to get document by path: ${error instanceof Error ? error.message : 'Unknown error'}`,
      };
    }
  }

  async getAllDocuments(): Promise<DocumentServiceResult<ComponentDocument[]>> {
    try {
      const documents = await this.documentRepository.findAll();
      return { success: true, data: documents };
    } catch (error) {
      return {
        success: false,
        error: `Failed to get all documents: ${error instanceof Error ? error.message : 'Unknown error'}`,
      };
    }
  }

  async searchDocuments(
    options: DocumentSearchOptions
  ): Promise<DocumentServiceResult<ComponentDocument[]>> {
    try {
      let documents: ComponentDocument[] = [];

      if (options.query) {
        documents = await this.documentRepository.search(options.query);
      } else if (options.type) {
        documents = await this.documentRepository.findByType(options.type);
      } else if (options.tags && options.tags.length > 0) {
        documents = await this.documentRepository.findByTags(options.tags);
      } else {
        documents = await this.documentRepository.findAll();
      }

      if (options.offset && options.offset > 0) {
        documents = documents.slice(options.offset);
      }

      if (options.limit && options.limit > 0) {
        documents = documents.slice(0, options.limit);
      }

      return { success: true, data: documents };
    } catch (error) {
      return {
        success: false,
        error: `Failed to search documents: ${error instanceof Error ? error.message : 'Unknown error'}`,
      };
    }
  }

  async refreshDocuments(): Promise<DocumentServiceResult<number>> {
    try {
      let processedCount = 0;

      const docsResult = await this.processDirectory(
        this.docsPath,
        DocumentType.DOCUMENTATION
      );
      if (!docsResult.success) {
        return docsResult;
      }
      processedCount += docsResult.data ?? 0;

      const examplesResult = await this.processDirectory(
        this.examplesPath,
        DocumentType.EXAMPLE
      );
      if (!examplesResult.success) {
        return examplesResult;
      }
      processedCount += examplesResult.data ?? 0;

      return { success: true, data: processedCount };
    } catch (error) {
      return {
        success: false,
        error: `Failed to refresh documents: ${error instanceof Error ? error.message : 'Unknown error'}`,
      };
    }
  }

  async getDocumentsAsResources(): Promise<
    DocumentServiceResult<McpResource[]>
  > {
    try {
      const documents = await this.documentRepository.findAll();
      const resources = documents.map(doc => doc.toMcpResource());
      return { success: true, data: resources };
    } catch (error) {
      return {
        success: false,
        error: `Failed to get documents as resources: ${error instanceof Error ? error.message : 'Unknown error'}`,
      };
    }
  }

  async validateDocument(
    filePath: FilePath
  ): Promise<DocumentServiceResult<boolean>> {
    try {
      const exists = await this.fileSystemService.fileExists(filePath);
      if (!exists) {
        return { success: false, error: 'File does not exist' };
      }

      const fileInfo = await this.fileSystemService.getFileInfo(filePath);
      const isValidExtension = [
        '.md',
        '.mdx',
        '.tsx',
        '.ts',
        '.jsx',
        '.js',
      ].includes(fileInfo.extension);

      return { success: true, data: isValidExtension };
    } catch (error) {
      return {
        success: false,
        error: `Failed to validate document: ${error instanceof Error ? error.message : 'Unknown error'}`,
      };
    }
  }

  private async processDirectory(
    directoryPath: string,
    type: DocumentType
  ): Promise<DocumentServiceResult<number>> {
    try {
      const dirPath = new FilePath(directoryPath);
      const exists = await this.fileSystemService.fileExists(dirPath);
      if (!exists) {
        return { success: true, data: 0 };
      }

      const files = await this.fileSystemService.listFiles(
        dirPath,
        '**/*.{md,mdx,tsx,ts,jsx,js}'
      );
      let processedCount = 0;

      for (const fileInfo of files) {
        try {
          const content = await this.fileSystemService.readFile(fileInfo.path);
          const document = await this.createDocumentFromFile(
            fileInfo.path,
            content,
            type
          );

          if (document) {
            await this.documentRepository.save(document);
            processedCount++;
          }
        } catch (error) {
          // Log error but continue processing other files
          this.logger.error(
            `Failed to process file ${fileInfo.path.value}:`,
            error as Error
          );
        }
      }

      return { success: true, data: processedCount };
    } catch (error) {
      return {
        success: false,
        error: `Failed to process directory ${directoryPath}: ${error instanceof Error ? error.message : 'Unknown error'}`,
      };
    }
  }

  private async createDocumentFromFile(
    filePath: FilePath,
    content: DocumentContent,
    type: DocumentType
  ): Promise<ComponentDocument | null> {
    try {
      const fileInfo = await this.fileSystemService.getFileInfo(filePath);
      const parsedPath = parse(filePath.value);

      let frontMatter;
      let documentContent = content.content;

      // Parse front matter if it's a markdown file
      if (['.md', '.mdx'].includes(fileInfo.extension)) {
        const parsed = matter(content.content);
        frontMatter = parsed.data;
        documentContent = parsed.content;
      }

      const id = this.generateDocumentId(filePath);
      const title = frontMatter?.title ?? parsedPath.name;
      const description = frontMatter?.description;
      const tags = Array.isArray(frontMatter?.tags) ? frontMatter.tags : [];

      const documentContentObj = new DocumentContent(
        documentContent,
        frontMatter
      );

      return new ComponentDocument(
        id,
        filePath,
        documentContentObj,
        type,
        title,
        {
          description,
          tags,
          createdAt: fileInfo.createdAt,
          updatedAt: fileInfo.updatedAt,
        }
      );
    } catch (error) {
      this.logger.error(
        `Failed to create document from file ${filePath.value}:`,
        error as Error
      );
      return null;
    }
  }

  private generateDocumentId(filePath: FilePath): string {
    return Buffer.from(filePath.value).toString('base64url');
  }
}
