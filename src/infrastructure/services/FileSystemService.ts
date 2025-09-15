import { promises as fs } from 'fs';
import { join, extname, basename } from 'path';
import { glob } from 'glob';
import {
  IFileSystemService,
  FileInfo,
} from '../../domain/interfaces/IFileSystemService';
import { FilePath } from '../../domain/value-objects/FilePath';
import { DocumentContent } from '../../domain/value-objects/DocumentContent';

export class FileSystemService implements IFileSystemService {
  async readFile(filePath: FilePath): Promise<DocumentContent> {
    try {
      const content = await fs.readFile(filePath.value, 'utf-8');
      return new DocumentContent(content);
    } catch (error) {
      throw new Error(
        `Failed to read file ${filePath.value}: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  async writeFile(filePath: FilePath, content: DocumentContent): Promise<void> {
    try {
      await fs.writeFile(filePath.value, content.content, 'utf-8');
    } catch (error) {
      throw new Error(
        `Failed to write file ${filePath.value}: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  async fileExists(filePath: FilePath): Promise<boolean> {
    try {
      await fs.access(filePath.value);
      return true;
    } catch {
      return false;
    }
  }

  async getFileInfo(filePath: FilePath): Promise<FileInfo> {
    try {
      const stats = await fs.stat(filePath.value);
      const name = basename(filePath.value);
      const extension = extname(filePath.value);

      return {
        path: filePath,
        name,
        extension,
        size: stats.size,
        createdAt: stats.birthtime,
        updatedAt: stats.mtime,
        isDirectory: stats.isDirectory(),
      };
    } catch (error) {
      throw new Error(
        `Failed to get file info for ${filePath.value}: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  async listFiles(
    directoryPath: FilePath,
    pattern = '**/*'
  ): Promise<FileInfo[]> {
    try {
      // Normalize path separators for glob
      const normalizedDir = directoryPath.value.replace(/\\/g, '/');
      const searchPattern = `${normalizedDir}/${pattern}`;
      const files = await glob(searchPattern, { nodir: true });

      const fileInfoPromises = files.map(async file => {
        const filePath = new FilePath(file);
        return await this.getFileInfo(filePath);
      });

      return await Promise.all(fileInfoPromises);
    } catch (error) {
      throw new Error(
        `Failed to list files in ${directoryPath.value}: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  async listDirectories(directoryPath: FilePath): Promise<FileInfo[]> {
    try {
      const entries = await fs.readdir(directoryPath.value, {
        withFileTypes: true,
      });
      const directories = entries.filter(entry => entry.isDirectory());

      const dirInfoPromises = directories.map(async dir => {
        const dirPath = new FilePath(join(directoryPath.value, dir.name));
        return await this.getFileInfo(dirPath);
      });

      return await Promise.all(dirInfoPromises);
    } catch (error) {
      throw new Error(
        `Failed to list directories in ${directoryPath.value}: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  async createDirectory(directoryPath: FilePath): Promise<void> {
    try {
      await fs.mkdir(directoryPath.value, { recursive: true });
    } catch (error) {
      throw new Error(
        `Failed to create directory ${directoryPath.value}: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  async deleteFile(filePath: FilePath): Promise<boolean> {
    try {
      await fs.unlink(filePath.value);
      return true;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        return false;
      }
      throw new Error(
        `Failed to delete file ${filePath.value}: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  async copyFile(
    sourcePath: FilePath,
    destinationPath: FilePath
  ): Promise<void> {
    try {
      await fs.copyFile(sourcePath.value, destinationPath.value);
    } catch (error) {
      throw new Error(
        `Failed to copy file from ${sourcePath.value} to ${destinationPath.value}: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  async moveFile(
    sourcePath: FilePath,
    destinationPath: FilePath
  ): Promise<void> {
    try {
      await fs.rename(sourcePath.value, destinationPath.value);
    } catch (error) {
      throw new Error(
        `Failed to move file from ${sourcePath.value} to ${destinationPath.value}: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }
}
