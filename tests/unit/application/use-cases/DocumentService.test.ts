import { DocumentService } from '../../../../src/application/use-cases/DocumentService';
import { IDocumentRepository } from '../../../../src/domain/interfaces/IDocumentRepository';
import { IFileSystemService } from '../../../../src/domain/interfaces/IFileSystemService';
import { ComponentDocument, DocumentType } from '../../../../src/domain/entities/ComponentDocument';
import { FilePath } from '../../../../src/domain/value-objects/FilePath';
import { DocumentContent } from '../../../../src/domain/value-objects/DocumentContent';

const createMockDocumentRepository = (): jest.Mocked<IDocumentRepository> => {
  return {
    findById: jest.fn(),
    findByPath: jest.fn(),
    findByType: jest.fn(),
    findByTags: jest.fn(),
    findAll: jest.fn(),
    save: jest.fn(),
    delete: jest.fn(),
    exists: jest.fn(),
    search: jest.fn(),
  };
};

const createMockFileSystemService = (): jest.Mocked<IFileSystemService> => {
  return {
    readFile: jest.fn(),
    writeFile: jest.fn(),
    fileExists: jest.fn(),
    getFileInfo: jest.fn(),
    listFiles: jest.fn(),
    listDirectories: jest.fn(),
    createDirectory: jest.fn(),
    deleteFile: jest.fn(),
    copyFile: jest.fn(),
    moveFile: jest.fn(),
  };
};

const createDocumentService = (
  mockRepo?: jest.Mocked<IDocumentRepository>,
  mockFileService?: jest.Mocked<IFileSystemService>
) => {
  const repository = mockRepo || createMockDocumentRepository();
  const fileService = mockFileService || createMockFileSystemService();
  return {
    service: new DocumentService(repository, fileService, '/docs', '/examples'),
    repository,
    fileService,
  };
};

const createSampleDocument = () => {
  const filePath = new FilePath('/docs/sample.md');
  const content = new DocumentContent('Sample content');
  return new ComponentDocument(
    'doc-1',
    filePath,
    content,
    DocumentType.DOCUMENTATION,
    'Sample Document'
  );
};

test('should get document by id successfully', async () => {
  const { service, repository } = createDocumentService();
  const sampleDoc = createSampleDocument();
  repository.findById.mockResolvedValue(sampleDoc);

  const result = await service.getDocumentById('doc-1');

  expect(result.success).toBe(true);
  expect(result.data).toBe(sampleDoc);
  expect(repository.findById).toHaveBeenCalledWith('doc-1');
});

test('should return error when document not found by id', async () => {
  const { service, repository } = createDocumentService();
  repository.findById.mockResolvedValue(null);

  const result = await service.getDocumentById('non-existent');

  expect(result.success).toBe(false);
  expect(result.error).toBe('Document not found');
});

test('should get document by path successfully', async () => {
  const { service, repository } = createDocumentService();
  const sampleDoc = createSampleDocument();
  repository.findByPath.mockResolvedValue(sampleDoc);

  const result = await service.getDocumentByPath('/docs/sample.md');

  expect(result.success).toBe(true);
  expect(result.data).toBe(sampleDoc);
});

test('should get all documents successfully', async () => {
  const { service, repository } = createDocumentService();
  const documents = [createSampleDocument()];
  repository.findAll.mockResolvedValue(documents);

  const result = await service.getAllDocuments();

  expect(result.success).toBe(true);
  expect(result.data).toEqual(documents);
});

test('should search documents by query', async () => {
  const { service, repository } = createDocumentService();
  const documents = [createSampleDocument()];
  repository.search.mockResolvedValue(documents);

  const result = await service.searchDocuments({ query: 'sample' });

  expect(result.success).toBe(true);
  expect(result.data).toEqual(documents);
  expect(repository.search).toHaveBeenCalledWith('sample');
});

test('should search documents by type', async () => {
  const { service, repository } = createDocumentService();
  const documents = [createSampleDocument()];
  repository.findByType.mockResolvedValue(documents);

  const result = await service.searchDocuments({ type: DocumentType.DOCUMENTATION });

  expect(result.success).toBe(true);
  expect(result.data).toEqual(documents);
  expect(repository.findByType).toHaveBeenCalledWith(DocumentType.DOCUMENTATION);
});

test('should validate existing document successfully', async () => {
  const { service, fileService } = createDocumentService();
  const filePath = new FilePath('/docs/sample.md');
  fileService.fileExists.mockResolvedValue(true);
  fileService.getFileInfo.mockResolvedValue({
    path: filePath,
    name: 'sample.md',
    extension: '.md',
    size: 100,
    createdAt: new Date(),
    updatedAt: new Date(),
    isDirectory: false,
  });

  const result = await service.validateDocument(filePath);

  expect(result.success).toBe(true);
  expect(result.data).toBe(true);
});

test('should return error when validating non-existent document', async () => {
  const { service, fileService } = createDocumentService();
  const filePath = new FilePath('/docs/non-existent.md');
  fileService.fileExists.mockResolvedValue(false);

  const result = await service.validateDocument(filePath);

  expect(result.success).toBe(false);
  expect(result.error).toBe('File does not exist');
});