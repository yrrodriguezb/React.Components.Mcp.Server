import { FilePath } from '../../../../src/domain/value-objects/FilePath';

const createFilePath = (path: string) => {
  return () => new FilePath(path);
};

const createFilePathWithValue = (path: string) => {
  return new FilePath(path);
};

test('should create a valid FilePath with a non-empty string', () => {
  const path = '/path/to/file.txt';
  const filePath = createFilePathWithValue(path);

  expect(filePath.value).toBe(path);
});

test('should trim whitespace from the path', () => {
  const path = '  /path/to/file.txt  ';
  const filePath = createFilePathWithValue(path);

  expect(filePath.value).toBe('/path/to/file.txt');
});

test('should throw error for empty string', () => {
  const createEmptyPath = createFilePath('');
  expect(createEmptyPath).toThrow('File path cannot be empty');
});

test('should throw error for whitespace only string', () => {
  const createWhitespacePath = createFilePath('   ');
  expect(createWhitespacePath).toThrow('File path cannot be empty');
});

test('should return true for same paths when comparing with equals', () => {
  const path1 = createFilePathWithValue('/path/to/file.txt');
  const path2 = createFilePathWithValue('/path/to/file.txt');

  expect(path1.equals(path2)).toBe(true);
});

test('should return false for different paths when comparing with equals', () => {
  const path1 = createFilePathWithValue('/path/to/file1.txt');
  const path2 = createFilePathWithValue('/path/to/file2.txt');

  expect(path1.equals(path2)).toBe(false);
});

test('should return the path value as string with toString', () => {
  const path = '/path/to/file.txt';
  const filePath = createFilePathWithValue(path);

  expect(filePath.toString()).toBe(path);
});