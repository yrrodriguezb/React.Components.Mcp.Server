import { FilePath } from '../value-objects/FilePath';
import { DocumentContent } from '../value-objects/DocumentContent';
import { McpResource } from '../../shared/types/mcp';

export enum DocumentType {
  DOCUMENTATION = 'documentation',
  EXAMPLE = 'example',
  COMPONENT = 'component',
}

export class ComponentDocument {
  private readonly _id: string;
  private readonly _filePath: FilePath;
  private readonly _content: DocumentContent;
  private readonly _type: DocumentType;
  private readonly _title: string;
  private readonly _description?: string;
  private readonly _tags: string[];
  private readonly _createdAt: Date;
  private readonly _updatedAt: Date;

  constructor(
    id: string,
    filePath: FilePath,
    content: DocumentContent,
    type: DocumentType,
    title: string,
    options: {
      description?: string;
      tags?: string[];
      createdAt?: Date;
      updatedAt?: Date;
    } = {}
  ) {
    if (!id || id.trim().length === 0) {
      throw new Error('Document ID cannot be empty');
    }
    if (!title || title.trim().length === 0) {
      throw new Error('Document title cannot be empty');
    }

    this._id = id.trim();
    this._filePath = filePath;
    this._content = content;
    this._type = type;
    this._title = title.trim();
    this._description = options.description?.trim() || undefined;
    this._tags = options.tags ?? [];
    this._createdAt = options.createdAt ?? new Date();
    this._updatedAt = options.updatedAt ?? new Date();
  }

  get id(): string {
    return this._id;
  }

  get filePath(): FilePath {
    return this._filePath;
  }

  get content(): DocumentContent {
    return this._content;
  }

  get type(): DocumentType {
    return this._type;
  }

  get title(): string {
    return this._title;
  }

  get description(): string | undefined {
    return this._description;
  }

  get tags(): string[] {
    return [...this._tags];
  }

  get createdAt(): Date {
    return this._createdAt;
  }

  get updatedAt(): Date {
    return this._updatedAt;
  }

  hasTag(tag: string): boolean {
    return this._tags.includes(tag);
  }

  toMcpResource(): McpResource {
    return {
      id: this._id,
      path: this._filePath.value,
      type: this._type,
      title: this._title,
      description: this._description ?? '',
      tags: this._tags,
      createdAt: this._createdAt.toISOString(),
      updatedAt: this._updatedAt.toISOString(),
    };
  }

  equals(other: ComponentDocument): boolean {
    return (
      this._id === other._id &&
      this._filePath.equals(other._filePath) &&
      this._content.equals(other._content)
    );
  }
}
