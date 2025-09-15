export type PrimitiveValue = string | number | boolean;

export type MetadataRecord = Record<string, PrimitiveValue>;

export type SearchArgumentValue = string | number | string[];

export type SearchArguments = Record<string, SearchArgumentValue>;

export type JsonSerializable =
  | PrimitiveValue
  | JsonSerializable[]
  | { [key: string]: JsonSerializable };
