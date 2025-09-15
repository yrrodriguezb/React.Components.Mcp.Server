import { MetadataRecord } from '../../shared/types/primitives';

export class DocumentContent {
  private readonly _content: string;
  private readonly _metadata: MetadataRecord | undefined;

  constructor(content: string, metadata?: MetadataRecord) {
    if (content === null || content === undefined) {
      throw new Error('Document content cannot be null or undefined');
    }
    this._content = content;
    this._metadata = metadata;
  }

  get content(): string {
    return this._content;
  }

  get metadata(): MetadataRecord | undefined {
    return this._metadata;
  }

  get length(): number {
    return this._content.length;
  }

  isEmpty(): boolean {
    return this._content.trim().length === 0;
  }

  equals(other: DocumentContent): boolean {
    return (
      this._content === other._content &&
      JSON.stringify(this._metadata) === JSON.stringify(other._metadata)
    );
  }
}
