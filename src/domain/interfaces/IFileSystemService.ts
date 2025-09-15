import { FilePath } from '../value-objects/FilePath';
import { DocumentContent } from '../value-objects/DocumentContent';

export interface FileInfo {
  path: FilePath;
  name: string;
  extension: string;
  size: number;
  createdAt: Date;
  updatedAt: Date;
  isDirectory: boolean;
}

export interface IFileSystemService {
  readFile(filePath: FilePath): Promise<DocumentContent>;
  writeFile(filePath: FilePath, content: DocumentContent): Promise<void>;
  fileExists(filePath: FilePath): Promise<boolean>;
  getFileInfo(filePath: FilePath): Promise<FileInfo>;
  listFiles(directoryPath: FilePath, pattern?: string): Promise<FileInfo[]>;
  listDirectories(directoryPath: FilePath): Promise<FileInfo[]>;
  createDirectory(directoryPath: FilePath): Promise<void>;
  deleteFile(filePath: FilePath): Promise<boolean>;
  copyFile(sourcePath: FilePath, destinationPath: FilePath): Promise<void>;
  moveFile(sourcePath: FilePath, destinationPath: FilePath): Promise<void>;
}
