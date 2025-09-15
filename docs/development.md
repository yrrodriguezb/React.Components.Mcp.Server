# Guía de Desarrollo

## Configuración del Entorno de Desarrollo

### Requisitos Previos

- **Node.js**: >= 18.0.0
- **npm**: >= 8.0.0
- **TypeScript**: >= 5.3.0
- **Git**: Última versión

### Configuración Inicial

```bash
# Clonar el repositorio
git clone <repository-url>
cd React.Components.Mcp.Server

# Instalar dependencias
npm install

# Configurar variables de entorno
cp .env.example .env
# Editar .env con tus configuraciones

# Verificar instalación
npm run typecheck
npm run lint
npm test
```

### Estructura de Desarrollo

```
React.Components.Mcp.Server/
├── src/                    # Código fuente
├── tests/                  # Pruebas
├── docs/                   # Documentación
├── dist/                   # Build (generado)
├── coverage/               # Reportes de cobertura (generado)
├── node_modules/           # Dependencias (generado)
├── .env                    # Variables de entorno (local)
├── .env.example            # Plantilla de variables
└── README.md               # Documentación principal
```

## Flujo de Trabajo

### 1. Crear Nueva Funcionalidad

```bash
# Crear rama feature
git checkout -b feature/nueva-funcionalidad

# Desarrollar siguiendo TDD
npm run test:watch

# Verificar calidad de código
npm run lint
npm run typecheck
```

### 2. Estructura de Commits

Usar formato convencional:

```
tipo(scope): descripción breve

Descripción más detallada si es necesario.

- Cambio específico 1
- Cambio específico 2
```

**Tipos de commit:**
- `feat`: Nueva funcionalidad
- `fix`: Corrección de bug
- `docs`: Documentación
- `style`: Formato de código
- `refactor`: Refactorización
- `test`: Agregar/modificar pruebas
- `chore`: Tareas de mantenimiento

**Ejemplos:**
```bash
git commit -m "feat(domain): agregar entidad ComponentDocument"
git commit -m "fix(infrastructure): corregir error en FileSystemService"
git commit -m "docs(api): actualizar documentación de endpoints"
```

### 3. Pull Request

Antes de crear un PR:

```bash
# Ejecutar todos los checks
npm run lint:fix
npm run typecheck
npm run test:coverage
npm run build

# Verificar que todo pasa
echo "✅ Todo listo para PR"
```

## Patrones de Desarrollo

### 1. Clean Architecture

#### Reglas por Capa

**Domain (src/domain/)**
```typescript
// ✅ Correcto - Solo lógica de negocio
export class ComponentDocument {
  private validateTitle(title: string): void {
    if (!title.trim()) {
      throw new Error('Title cannot be empty');
    }
  }
}

// ❌ Incorrecto - No incluir dependencias externas
import fs from 'fs'; // No permitido en domain
```

**Application (src/application/)**
```typescript
// ✅ Correcto - Casos de uso coordinando domain
export class DocumentService {
  constructor(
    private repository: IDocumentRepository,
    private fileService: IFileSystemService
  ) {}
}

// ❌ Incorrecto - Lógica de infraestructura
import { SqlConnection } from 'sql-driver'; // No permitido
```

**Infrastructure (src/infrastructure/)**
```typescript
// ✅ Correcto - Implementaciones concretas
export class FileSystemService implements IFileSystemService {
  async readFile(path: FilePath): Promise<DocumentContent> {
    const content = await fs.readFile(path.value, 'utf-8');
    return new DocumentContent(content);
  }
}
```

### 2. SOLID en la Práctica

#### Single Responsibility
```typescript
// ✅ Una responsabilidad
export class FilePath {
  constructor(private path: string) {
    this.validate();
  }

  private validate(): void { /* solo validación */ }
}

// ❌ Múltiples responsabilidades
export class FilePathAndReader {
  readFile(): string { /* no debería estar aquí */ }
}
```

#### Dependency Inversion
```typescript
// ✅ Depender de abstracciones
export class DocumentService {
  constructor(private repository: IDocumentRepository) {}
}

// ❌ Depender de implementaciones
export class DocumentService {
  constructor(private repository: DocumentRepository) {}
}
```

### 3. Testing Patterns

#### Estructura de Pruebas
```typescript
// Patrón AAA: Arrange, Act, Assert
const createDocumentService = () => {
  const mockRepo = createMockRepository();
  return { service: new DocumentService(mockRepo), mockRepo };
};

test('should get document by id successfully', async () => {
  // Arrange
  const { service, mockRepo } = createDocumentService();
  const expectedDoc = createSampleDocument();
  mockRepo.findById.mockResolvedValue(expectedDoc);

  // Act
  const result = await service.getDocumentById('doc-1');

  // Assert
  expect(result.success).toBe(true);
  expect(result.data).toBe(expectedDoc);
});
```

#### Factory Functions
```typescript
// Usar factory functions para crear objetos de prueba
const createSampleDocument = (overrides = {}) => {
  return new ComponentDocument(
    'default-id',
    new FilePath('/default/path'),
    new DocumentContent('default content'),
    DocumentType.DOCUMENTATION,
    'Default Title',
    overrides
  );
};
```

## Convenciones de Código

### Naming Conventions

```typescript
// Clases: PascalCase
export class DocumentService {}

// Interfaces: PascalCase con prefijo I
export interface IDocumentRepository {}

// Variables y funciones: camelCase
const documentService = new DocumentService();
const getUserById = (id: string) => {};

// Constantes: SCREAMING_SNAKE_CASE
const MAX_RETRY_COUNT = 3;

// Archivos: kebab-case o PascalCase según tipo
DocumentService.ts           // Clases
document-service.test.ts     // Pruebas
mcp-tool-definitions.ts      // Configuraciones
```

### Estructura de Archivos

```typescript
// Orden de imports
import { Server } from '@modelcontextprotocol/sdk'; // Externos
import { IMcpServer } from '../../domain/interfaces/IMcpServer'; // Dominio
import { McpToolExecutor } from '../services/McpToolExecutor'; // Infraestructura

// Orden de declaraciones en clase
export class MyClass {
  // 1. Propiedades privadas
  private readonly _property: string;

  // 2. Constructor
  constructor(private dependency: IDependency) {}

  // 3. Métodos públicos
  public publicMethod(): void {}

  // 4. Métodos privados
  private privateMethod(): void {}
}
```

### TypeScript Best Practices

```typescript
// ✅ Usar tipos específicos
interface SearchOptions {
  query?: string;
  limit?: number;
}

// ❌ Evitar any
function search(options: any): any {}

// ✅ Usar readonly cuando aplique
interface ReadonlyData {
  readonly id: string;
  readonly items: readonly string[];
}

// ✅ Usar nullish coalescing
const value = config.timeout ?? DEFAULT_TIMEOUT;

// ✅ Usar optional chaining
const title = document?.metadata?.title;
```

## Herramientas de Desarrollo

### Scripts Útiles

```bash
# Desarrollo
npm run dev           # Ejecutar con hot reload
npm run dev:debug     # Ejecutar con debugger

# Calidad de código
npm run lint          # Verificar ESLint
npm run lint:fix      # Corregir errores ESLint
npm run format        # Formatear con Prettier
npm run typecheck     # Verificar tipos TypeScript

# Testing
npm test              # Ejecutar todas las pruebas
npm run test:watch    # Ejecutar en modo watch
npm run test:coverage # Generar reporte de cobertura
npm run test:unit     # Solo pruebas unitarias
npm run test:integration # Solo pruebas de integración

# Build
npm run build         # Construir proyecto
npm run build:clean   # Limpiar y construir
npm run clean         # Limpiar archivos generados
```

### VS Code Configuration

Configuración recomendada en `.vscode/settings.json`:

```json
{
  "typescript.preferences.importModuleSpecifier": "relative",
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": true,
    "source.organizeImports": true
  },
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "files.exclude": {
    "**/node_modules": true,
    "**/dist": true,
    "**/coverage": true
  }
}
```

### Extensiones Recomendadas

```json
{
  "recommendations": [
    "ms-vscode.vscode-typescript-next",
    "esbenp.prettier-vscode",
    "dbaeumer.vscode-eslint",
    "orta.vscode-jest",
    "ms-vscode.vscode-json"
  ]
}
```

## Debugging

### VS Code Launch Configuration

`.vscode/launch.json`:

```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "Debug Server",
      "type": "node",
      "request": "launch",
      "program": "${workspaceFolder}/src/index.ts",
      "outFiles": ["${workspaceFolder}/dist/**/*.js"],
      "runtimeArgs": ["-r", "ts-node/register"],
      "env": {
        "NODE_ENV": "development",
        "LOG_LEVEL": "debug"
      }
    },
    {
      "name": "Debug Tests",
      "type": "node",
      "request": "launch",
      "program": "${workspaceFolder}/node_modules/.bin/jest",
      "args": ["--runInBand"],
      "console": "integratedTerminal",
      "internalConsoleOptions": "neverOpen"
    }
  ]
}
```

### Logging para Debug

```typescript
// Usar diferentes niveles según la situación
logger.debug('Detailed info for debugging', { data });
logger.info('General information', { summary });
logger.warn('Something unexpected', { warning });
logger.error('Error occurred', error);
```

## Performance

### Consideraciones

1. **Lazy Loading**: Cargar documentos bajo demanda
2. **Caching**: Mantener documentos en memoria
3. **Batch Operations**: Procesar múltiples archivos juntos
4. **Async Operations**: Usar async/await consistentemente

### Monitoring

```typescript
// Medir performance de operaciones
const startTime = Date.now();
await expensiveOperation();
const duration = Date.now() - startTime;
logger.debug('Operation completed', { duration });
```

## Troubleshooting

### Problemas Comunes

1. **Error de tipos TypeScript**: Verificar imports y tipos
2. **Tests fallan**: Limpiar caché de Jest: `npx jest --clearCache`
3. **ESLint errors**: Ejecutar `npm run lint:fix`
4. **Build fails**: Verificar `npm run typecheck`

### Logs Útiles

```bash
# Ver logs detallados
LOG_LEVEL=debug npm run dev

# Analizar bundle
npm run build -- --analyze

# Limpiar completamente
rm -rf node_modules dist coverage
npm install
```