export class FilePath {
  private readonly _value: string;

  constructor(path: string) {
    if (!path || path.trim().length === 0) {
      throw new Error('File path cannot be empty');
    }
    this._value = path.trim();
  }

  get value(): string {
    return this._value;
  }

  equals(other: FilePath): boolean {
    return this._value === other._value;
  }

  toString(): string {
    return this._value;
  }
}
