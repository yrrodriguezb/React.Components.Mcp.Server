# Configuración

## Variables de Entorno

### Archivo .env

Crear un archivo `.env` en la raíz del proyecto:

```env
# Entorno de ejecución
NODE_ENV=development

# Rutas de directorios
MCP_SERVER_DOCS_PATH=./docs
MCP_SERVER_EXAMPLES_PATH=./examples
MCP_SERVER_BASE_DIR=/ruta/completa/al/proyecto

# Configuración de logging
MCP_SERVER_LOG_LEVEL=info
```

### Variables Disponibles

#### NODE_ENV
- **Descripción**: Define el entorno de ejecución
- **Valores**: `development`, `production`, `test`
- **Por defecto**: `development`

#### MCP_SERVER_DOCS_PATH
- **Descripción**: Ruta al directorio de documentación
- **Ejemplo**: `./docs`, `/path/to/docs`
- **Por defecto**: `{BASE_DIR}/docs`

#### MCP_SERVER_EXAMPLES_PATH
- **Descripción**: Ruta al directorio de ejemplos
- **Ejemplo**: `./examples`, `/path/to/examples`
- **Por defecto**: `{BASE_DIR}/examples`

#### MCP_SERVER_BASE_DIR
- **Descripción**: Directorio base del proyecto
- **Ejemplo**: `/home/usuario/proyecto`
- **Por defecto**: `process.cwd()`

#### MCP_SERVER_LOG_LEVEL
- **Descripción**: Nivel de logging
- **Valores**: `error`, `warn`, `info`, `debug`
- **Por defecto**: `info`

## Configuración por Entorno

### Desarrollo (development)
```env
NODE_ENV=development
MCP_SERVER_LOG_LEVEL=debug
MCP_SERVER_DOCS_PATH=./docs
MCP_SERVER_EXAMPLES_PATH=./examples
```

### Producción (production)
```env
NODE_ENV=production
MCP_SERVER_LOG_LEVEL=warn
MCP_SERVER_DOCS_PATH=/app/docs
MCP_SERVER_EXAMPLES_PATH=/app/examples
```

### Testing (test)
```env
NODE_ENV=test
MCP_SERVER_LOG_LEVEL=error
MCP_SERVER_DOCS_PATH=./tests/fixtures/docs
MCP_SERVER_EXAMPLES_PATH=./tests/fixtures/examples
```

## Estructura de Directorios

### Directorio de Documentación

El directorio `MCP_SERVER_DOCS_PATH` debe contener archivos de documentación:

```
docs/
├── components/
│   ├── button.md
│   ├── input.md
│   └── modal.md
├── guides/
│   ├── getting-started.md
│   └── best-practices.md
└── api/
    └── reference.md
```

**Formatos soportados**: `.md`, `.mdx`

### Directorio de Ejemplos

El directorio `MCP_SERVER_EXAMPLES_PATH` debe contener ejemplos de código:

```
examples/
├── components/
│   ├── button-example.tsx
│   ├── input-example.jsx
│   └── modal-example.ts
├── hooks/
│   └── use-counter.ts
└── utils/
    └── helpers.js
```

**Formatos soportados**: `.tsx`, `.ts`, `.jsx`, `.js`

## Configuración de TypeScript

### tsconfig.json

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "commonjs",
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "experimentalDecorators": true,
    "emitDecoratorMetadata": true
  }
}
```

### Rutas de Módulos

El proyecto está configurado para resolución de módulos relativa:

```typescript
// En lugar de
import { FilePath } from '../../../domain/value-objects/FilePath';

// Usar rutas relativas claras
import { FilePath } from '../../domain/value-objects/FilePath';
```

## Configuración de Jest

### jest.config.ts

```typescript
export default {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/src', '<rootDir>/tests'],
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80
    }
  }
};
```

## Configuración de ESLint

### .eslintrc.js

```javascript
module.exports = {
  parser: '@typescript-eslint/parser',
  extends: [
    'eslint:recommended',
    '@typescript-eslint/recommended',
    'prettier'
  ],
  rules: {
    '@typescript-eslint/no-explicit-any': 'error',
    '@typescript-eslint/explicit-function-return-type': 'error'
  }
};
```

## Configuración de Prettier

### .prettierrc

```json
{
  "semi": true,
  "trailingComma": "es5",
  "singleQuote": true,
  "printWidth": 80,
  "tabWidth": 2,
  "useTabs": false
}
```

## Logging

### Configuración del Logger

```typescript
// Los logs se colorean automáticamente según el nivel
Logger.error('Error message', error);    // Rojo
Logger.warn('Warning message', data);    // Amarillo
Logger.info('Info message', data);       // Azul
Logger.debug('Debug message', data);     // Verde
```

### Niveles de Log

1. **ERROR**: Solo errores críticos
2. **WARN**: Advertencias y errores
3. **INFO**: Información general + WARN + ERROR
4. **DEBUG**: Información detallada + todos los anteriores

## Contenedor de Dependencias

### Configuración del DIContainer

```typescript
const container = DIContainer.getInstance();
container.configure({
  docsPath: Environment.config.docsPath,
  examplesPath: Environment.config.examplesPath
});
```

### Registro de Servicios

```typescript
// Singleton - Una instancia por aplicación
container.registerSingleton('IDocumentService', () =>
  new DocumentService(repository, fileService, docsPath, examplesPath)
);

// Factory - Nueva instancia cada vez
container.register('IFileSystemService', () =>
  new FileSystemService()
);
```

## Configuración de Azure DevOps

### azure-pipelines.yml

```yaml
trigger: none

pool:
  vmImage: 'windows-latest'

variables:
  nodeVersion: '20.x'

stages:
- stage: Test
- stage: Build
- stage: Security
- stage: Package
```

## Mejores Prácticas

### Variables de Entorno
- Nunca commitear archivos `.env` con datos sensibles
- Usar `.env.example` para documentar variables requeridas
- Validar variables críticas al inicio de la aplicación

### Rutas de Archivos
- Usar rutas absolutas en producción
- Usar rutas relativas en desarrollo
- Validar que los directorios existan antes de usarlos

### Configuración por Capas
- Configuración de infraestructura en `Environment`
- Configuración de aplicación en servicios específicos
- Configuración de dominio en entidades

### Seguridad
- No exponer rutas internas del sistema
- Validar todas las rutas de entrada
- Usar permisos mínimos necesarios