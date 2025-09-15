import { DocumentContent } from '../../../../src/domain/value-objects/DocumentContent';

const createDocumentContent = (content: string, metadata?: Record<string, string | number | boolean>) => {
  return new DocumentContent(content, metadata);
};

const createDocumentContentWithNullContent = () => {
  return () => new DocumentContent(null as any);
};

const createDocumentContentWithUndefinedContent = () => {
  return () => new DocumentContent(undefined as any);
};

test('should create DocumentContent with valid content', () => {
  const content = 'This is some content';
  const docContent = createDocumentContent(content);

  expect(docContent.content).toBe(content);
  expect(docContent.length).toBe(content.length);
});

test('should create DocumentContent with content and metadata', () => {
  const content = 'Content with metadata';
  const metadata = { title: 'Test Title', version: 1, published: true };
  const docContent = createDocumentContent(content, metadata);

  expect(docContent.content).toBe(content);
  expect(docContent.metadata).toEqual(metadata);
});

test('should throw error when content is null', () => {
  const createNullContent = createDocumentContentWithNullContent();
  expect(createNullContent).toThrow('Document content cannot be null or undefined');
});

test('should throw error when content is undefined', () => {
  const createUndefinedContent = createDocumentContentWithUndefinedContent();
  expect(createUndefinedContent).toThrow('Document content cannot be null or undefined');
});

test('should return correct length for content', () => {
  const content = 'Hello World!';
  const docContent = createDocumentContent(content);

  expect(docContent.length).toBe(12);
});

test('should return true for isEmpty when content is empty or whitespace', () => {
  const emptyContent = createDocumentContent('');
  const whitespaceContent = createDocumentContent('   ');

  expect(emptyContent.isEmpty()).toBe(true);
  expect(whitespaceContent.isEmpty()).toBe(true);
});

test('should return false for isEmpty when content has text', () => {
  const docContent = createDocumentContent('Some content');

  expect(docContent.isEmpty()).toBe(false);
});

test('should return true when comparing equal DocumentContent objects', () => {
  const content = 'Same content';
  const metadata = { author: 'Test Author' };
  const docContent1 = createDocumentContent(content, metadata);
  const docContent2 = createDocumentContent(content, metadata);

  expect(docContent1.equals(docContent2)).toBe(true);
});

test('should return false when comparing different DocumentContent objects', () => {
  const docContent1 = createDocumentContent('Content 1');
  const docContent2 = createDocumentContent('Content 2');

  expect(docContent1.equals(docContent2)).toBe(false);
});