import { DocumentService } from '../../src/application/use-cases/DocumentService';
import { DocumentRepository } from '../../src/infrastructure/repositories/DocumentRepository';
import { FileSystemService } from '../../src/infrastructure/services/FileSystemService';

const createDocumentServiceForTest = () => {
  const repository = new DocumentRepository();
  const fileService = new FileSystemService();
  const service = new DocumentService(
    repository,
    fileService,
    './tests/fixtures/docs',
    './tests/fixtures/examples'
  );

  return { service, repository, fileService };
};

test('should process documents from fixture directories', async () => {
  const { service } = createDocumentServiceForTest();

  const refreshResult = await service.refreshDocuments();

  expect(refreshResult.success).toBe(true);
  expect(typeof refreshResult.data).toBe('number');
  expect(refreshResult.data).toBeGreaterThanOrEqual(0);
});

test('should find documents after processing', async () => {
  const { service } = createDocumentServiceForTest();

  // Process documents first
  await service.refreshDocuments();

  // Get all documents
  const allDocsResult = await service.getAllDocuments();

  expect(allDocsResult.success).toBe(true);
  expect(Array.isArray(allDocsResult.data)).toBe(true);
});

test('should search processed documents by query', async () => {
  const { service } = createDocumentServiceForTest();

  // Process documents first
  await service.refreshDocuments();

  // Search for documents
  const searchResult = await service.searchDocuments({
    query: 'Button',
  });

  expect(searchResult.success).toBe(true);
  expect(Array.isArray(searchResult.data)).toBe(true);
});

test('should convert documents to MCP resources format', async () => {
  const { service } = createDocumentServiceForTest();

  // Process documents first
  await service.refreshDocuments();

  // Get as resources
  const resourcesResult = await service.getDocumentsAsResources();

  expect(resourcesResult.success).toBe(true);
  expect(Array.isArray(resourcesResult.data)).toBe(true);

  if (resourcesResult.data && resourcesResult.data.length > 0) {
    const resource = resourcesResult.data[0];
    expect(resource).toHaveProperty('id');
    expect(resource).toHaveProperty('path');
    expect(resource).toHaveProperty('type');
    expect(resource).toHaveProperty('title');
    expect(resource).toHaveProperty('description');
    expect(resource).toHaveProperty('tags');
    expect(resource).toHaveProperty('createdAt');
    expect(resource).toHaveProperty('updatedAt');
  }
});

test('should handle search with different options', async () => {
  const { service } = createDocumentServiceForTest();

  // Process documents first
  await service.refreshDocuments();

  // Test different search options
  const searchByType = await service.searchDocuments({
    type: 'documentation' as any,
  });

  const searchByLimit = await service.searchDocuments({
    limit: 1,
  });

  const searchByOffset = await service.searchDocuments({
    offset: 0,
    limit: 5,
  });

  expect(searchByType.success).toBe(true);
  expect(searchByLimit.success).toBe(true);
  expect(searchByOffset.success).toBe(true);
});

test('should handle empty search gracefully', async () => {
  const { service } = createDocumentServiceForTest();

  // Search without documents (no refresh called)
  const searchResult = await service.searchDocuments({
    query: 'nonexistent',
  });

  expect(searchResult.success).toBe(true);
  expect(Array.isArray(searchResult.data)).toBe(true);
  expect(searchResult.data?.length).toBe(0);
});