import { IDocumentRepository } from '../../domain/interfaces/IDocumentRepository';
import {
  ComponentDocument,
  DocumentType,
} from '../../domain/entities/ComponentDocument';
import { FilePath } from '../../domain/value-objects/FilePath';

export class DocumentRepository implements IDocumentRepository {
  private documents: Map<string, ComponentDocument> = new Map();

  async findById(id: string): Promise<ComponentDocument | null> {
    return this.documents.get(id) ?? null;
  }

  async findByPath(filePath: FilePath): Promise<ComponentDocument | null> {
    for (const document of this.documents.values()) {
      if (document.filePath.equals(filePath)) {
        return document;
      }
    }
    return null;
  }

  async findByType(type: DocumentType): Promise<ComponentDocument[]> {
    const result: ComponentDocument[] = [];
    for (const document of this.documents.values()) {
      if (document.type === type) {
        result.push(document);
      }
    }
    return result;
  }

  async findByTags(tags: string[]): Promise<ComponentDocument[]> {
    if (tags.length === 0) {
      return [];
    }

    const result: ComponentDocument[] = [];
    for (const document of this.documents.values()) {
      const hasAllTags = tags.every(tag => document.hasTag(tag));
      if (hasAllTags) {
        result.push(document);
      }
    }
    return result;
  }

  async findAll(): Promise<ComponentDocument[]> {
    return Array.from(this.documents.values());
  }

  async save(document: ComponentDocument): Promise<void> {
    this.documents.set(document.id, document);
  }

  async delete(id: string): Promise<boolean> {
    return this.documents.delete(id);
  }

  async exists(id: string): Promise<boolean> {
    return this.documents.has(id);
  }

  async search(query: string): Promise<ComponentDocument[]> {
    if (!query || query.trim().length === 0) {
      return [];
    }

    const searchTerm = query.toLowerCase().trim();
    const result: ComponentDocument[] = [];

    for (const document of this.documents.values()) {
      const titleMatch = document.title.toLowerCase().includes(searchTerm);
      const descriptionMatch =
        document.description?.toLowerCase().includes(searchTerm) ?? false;
      const contentMatch = document.content.content
        .toLowerCase()
        .includes(searchTerm);
      const tagsMatch = document.tags.some(tag =>
        tag.toLowerCase().includes(searchTerm)
      );

      if (titleMatch || descriptionMatch || contentMatch || tagsMatch) {
        result.push(document);
      }
    }

    return result;
  }

  async clear(): Promise<void> {
    this.documents.clear();
  }

  async count(): Promise<number> {
    return this.documents.size;
  }
}
