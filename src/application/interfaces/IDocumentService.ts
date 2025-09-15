import {
  ComponentDocument,
  DocumentType,
} from '../../domain/entities/ComponentDocument';
import { FilePath } from '../../domain/value-objects/FilePath';
import { McpResource } from '../../shared/types/mcp';

export interface DocumentSearchOptions {
  type?: DocumentType;
  tags?: string[];
  query?: string;
  limit?: number;
  offset?: number;
}

export interface DocumentServiceResult<T> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface IDocumentService {
  initialize(): Promise<void>;
  getDocumentById(
    id: string
  ): Promise<DocumentServiceResult<ComponentDocument>>;
  getDocumentByPath(
    path: string
  ): Promise<DocumentServiceResult<ComponentDocument>>;
  getAllDocuments(): Promise<DocumentServiceResult<ComponentDocument[]>>;
  searchDocuments(
    options: DocumentSearchOptions
  ): Promise<DocumentServiceResult<ComponentDocument[]>>;
  refreshDocuments(): Promise<DocumentServiceResult<number>>;
  getDocumentsAsResources(): Promise<DocumentServiceResult<McpResource[]>>;
  validateDocument(filePath: FilePath): Promise<DocumentServiceResult<boolean>>;
}
