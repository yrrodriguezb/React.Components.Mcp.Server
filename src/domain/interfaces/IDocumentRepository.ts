import { ComponentDocument, DocumentType } from '../entities/ComponentDocument';
import { FilePath } from '../value-objects/FilePath';

export interface IDocumentRepository {
  findById(id: string): Promise<ComponentDocument | null>;
  findByPath(filePath: FilePath): Promise<ComponentDocument | null>;
  findByType(type: DocumentType): Promise<ComponentDocument[]>;
  findByTags(tags: string[]): Promise<ComponentDocument[]>;
  findAll(): Promise<ComponentDocument[]>;
  save(document: ComponentDocument): Promise<void>;
  delete(id: string): Promise<boolean>;
  exists(id: string): Promise<boolean>;
  search(query: string): Promise<ComponentDocument[]>;
}
