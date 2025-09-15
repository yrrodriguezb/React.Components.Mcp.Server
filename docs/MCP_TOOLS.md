# Herramientas MCP - React Components Server

Este documento describe las herramientas MCP (Model Context Protocol) disponibles en el servidor para documentación y ejemplos de componentes React.

## Información del Servidor

- **Nombre**: `react-components-mcp-server`
- **Versión**: `1.0.0`
- **Protocolo**: MCP 2024-11-05
- **Descripción**: Servidor MCP para biblioteca de documentación y ejemplos de componentes React

## Herramientas Disponibles

### 1. `search_documents`

Busca documentos por contenido, tipo, tags o consulta general.

#### Parámetros

| Parámetro | Tipo | Requerido | Descripción |
|-----------|------|-----------|-------------|
| `query` | `string` | No | Texto a buscar en título, descripción, contenido y tags |
| `type` | `string` | No | Tipo de documento: `"documentation"`, `"example"`, `"component"` |
| `tags` | `string[]` | No | Array de tags para filtrar documentos |
| `limit` | `number` | No | Número máximo de documentos a retornar (1-100) |
| `offset` | `number` | No | Número de documentos a saltar (para paginación) |

#### Ejemplos de Uso

##### Búsqueda por texto
```json
{
  "name": "search_documents",
  "arguments": {
    "query": "button",
    "limit": 5
  }
}
```

##### Búsqueda por tipo
```json
{
  "name": "search_documents",
  "arguments": {
    "type": "documentation"
  }
}
```

##### Búsqueda por tags
```json
{
  "name": "search_documents",
  "arguments": {
    "tags": ["ui", "interactive", "button"]
  }
}
```

##### Búsqueda con paginación
```json
{
  "name": "search_documents",
  "arguments": {
    "query": "component",
    "limit": 10,
    "offset": 20
  }
}
```

#### Respuesta

```json
{
  "content": [
    {
      "type": "text",
      "text": "[
        {
          \"id\": \"encoded_document_id\",
          \"path\": \"docs/components/Button.md\",
          \"type\": \"documentation\",
          \"title\": \"Button Component\",
          \"description\": \"A reusable button component\",
          \"tags\": [\"ui\", \"interactive\", \"button\"],
          \"createdAt\": \"2025-09-13T20:53:57.038Z\",
          \"updatedAt\": \"2025-09-13T20:53:57.038Z\"
        }
      ]"
    }
  ]
}
```

### 2. `get_document`

Obtiene el contenido completo de un documento específico por ID o ruta.

#### Parámetros

| Parámetro | Tipo | Requerido | Descripción |
|-----------|------|-----------|-------------|
| `id` | `string` | Sí* | ID único del documento (base64url encoded) |
| `path` | `string` | Sí* | Ruta del archivo del documento |

*Nota: Se requiere `id` O `path`, no ambos.

#### Ejemplos de Uso

##### Por ID
```json
{
  "name": "get_document",
  "arguments": {
    "id": "ZG9jc1xjb21wb25lbnRzXEJ1dHRvbi5tZA"
  }
}
```

##### Por ruta
```json
{
  "name": "get_document",
  "arguments": {
    "path": "docs/components/Button.md"
  }
}
```

#### Respuesta

```json
{
  "content": [
    {
      "type": "text",
      "text": "{
        \"resource\": {
          \"id\": \"ZG9jc1xjb21wb25lbnRzXEJ1dHRvbi5tZA\",
          \"path\": \"docs/components/Button.md\",
          \"type\": \"documentation\",
          \"title\": \"Button Component\",
          \"description\": \"A reusable button component\",
          \"tags\": [\"ui\", \"interactive\", \"button\"],
          \"createdAt\": \"2025-09-13T20:53:57.038Z\",
          \"updatedAt\": \"2025-09-13T20:53:57.038Z\"
        },
        \"content\": \"# Button Component\\n\\nA reusable button component...\"
      }"
    }
  ]
}
```

### 3. `refresh_documents`

Refresca la caché de documentos leyendo nuevamente todos los archivos del sistema de archivos.

#### Parámetros

Esta herramienta no requiere parámetros.

#### Ejemplo de Uso

```json
{
  "name": "refresh_documents",
  "arguments": {}
}
```

#### Respuesta

```json
{
  "content": [
    {
      "type": "text",
      "text": "Successfully refreshed 15 documents"
    }
  ]
}
```

## Tipos de Documentos

El servidor reconoce tres tipos de documentos:

### `documentation`
- Archivos de documentación general
- Ubicación: `docs/` y subdirectorios
- Formatos: `.md`, `.mdx`
- Ejemplos: guías, tutoriales, referencias de API

### `example`
- Ejemplos de código y uso
- Ubicación: `docs/examples/` y subdirectorios
- Formatos: `.tsx`, `.ts`, `.jsx`, `.js`, `.md`, `.mdx`
- Ejemplos: demos, casos de uso, implementaciones

### `component`
- Documentación específica de componentes
- Se determina por front matter o contenido
- Formatos: `.md`, `.mdx`
- Ejemplos: documentación de props, API de componentes

## Metadatos de Documentos

Cada documento incluye los siguientes metadatos:

| Campo | Tipo | Descripción |
|-------|------|-------------|
| `id` | `string` | Identificador único (base64url de la ruta) |
| `path` | `string` | Ruta completa del archivo |
| `type` | `string` | Tipo de documento |
| `title` | `string` | Título del documento (del front matter o nombre de archivo) |
| `description` | `string` | Descripción del documento (del front matter) |
| `tags` | `string[]` | Tags asociados (del front matter) |
| `createdAt` | `string` | Fecha de creación del archivo (ISO 8601) |
| `updatedAt` | `string` | Fecha de última modificación (ISO 8601) |

## Front Matter

Los archivos Markdown pueden incluir metadatos en front matter YAML:

```yaml
---
title: "Button Component"
description: "A reusable button component with various styles"
type: "component"
tags: ["ui", "interactive", "button"]
---

# Contenido del documento...
```

### Campos de Front Matter Soportados

| Campo | Tipo | Descripción |
|-------|------|-------------|
| `title` | `string` | Título del documento |
| `description` | `string` | Descripción breve |
| `type` | `string` | Tipo de documento (sobrescribe detección automática) |
| `tags` | `array` | Lista de tags para categorización |

## Configuración del Servidor

### Variables de Entorno

| Variable | Descripción | Valor por Defecto |
|----------|-------------|-------------------|
| `DOCS_PATH` | Ruta al directorio de documentación | `./docs` |
| `EXAMPLES_PATH` | Ruta al directorio de ejemplos | `./docs/examples` |
| `LOG_LEVEL` | Nivel de logging | `info` |
| `NODE_ENV` | Entorno de ejecución | `development` |

### Extensiones de Archivo Soportadas

- **Documentación**: `.md`, `.mdx`
- **Código**: `.ts`, `.tsx`, `.js`, `.jsx`

## Conectar Cliente MCP

### Claude Desktop

Agregar en `~/.config/claude-desktop/claude_desktop_config.json` (macOS/Linux) o
`%APPDATA%/Claude/claude_desktop_config.json` (Windows):

```json
{
  "mcpServers": {
    "react-components": {
      "command": "node",
      "args": ["/ruta/completa/al/dist/index.js"],
      "env": {
        "DOCS_PATH": "/ruta/a/docs",
        "EXAMPLES_PATH": "/ruta/a/examples"
      }
    }
  }
}
```

### Cliente Personalizado

```javascript
const { spawn } = require('child_process');

// Iniciar servidor MCP
const server = spawn('node', ['dist/index.js'], {
  stdio: ['pipe', 'pipe', 'inherit'],
  env: {
    ...process.env,
    DOCS_PATH: './docs',
    EXAMPLES_PATH: './examples'
  }
});

// Enviar solicitud de inicialización
const initRequest = {
  jsonrpc: '2.0',
  id: 1,
  method: 'initialize',
  params: {
    protocolVersion: '2024-11-05',
    capabilities: {},
    clientInfo: { name: 'mi-cliente', version: '1.0.0' }
  }
};

server.stdin.write(JSON.stringify(initRequest) + '\n');

// Usar herramientas
const searchRequest = {
  jsonrpc: '2.0',
  id: 2,
  method: 'tools/call',
  params: {
    name: 'search_documents',
    arguments: { query: 'button', limit: 5 }
  }
};

server.stdin.write(JSON.stringify(searchRequest) + '\n');
```

## Casos de Uso

### 1. Búsqueda de Componentes
```json
{
  "name": "search_documents",
  "arguments": {
    "tags": ["ui", "component"],
    "limit": 10
  }
}
```

### 2. Obtener Documentación Específica
```json
{
  "name": "get_document",
  "arguments": {
    "path": "docs/components/Button.md"
  }
}
```

### 3. Explorar Ejemplos
```json
{
  "name": "search_documents",
  "arguments": {
    "type": "example",
    "query": "form"
  }
}
```

### 4. Actualizar Caché después de Cambios
```json
{
  "name": "refresh_documents",
  "arguments": {}
}
```

## Manejo de Errores

### Errores Comunes

| Error | Causa | Solución |
|-------|-------|----------|
| `Document not found` | ID o ruta no existe | Verificar que el documento existe y refrescar caché |
| `Invalid search parameters` | Parámetros mal formados | Validar tipos y formatos de parámetros |
| `File system error` | Problemas de acceso a archivos | Verificar permisos y rutas de configuración |

### Códigos de Respuesta

- **Éxito**: Contenido en formato JSON con datos solicitados
- **Error**: Objeto de error MCP con descripción detallada

```json
{
  "error": {
    "code": -32000,
    "message": "Document not found",
    "data": {
      "id": "invalid_document_id"
    }
  }
}
```

## Testing del Servidor

### Cliente de Pruebas TypeScript

El proyecto incluye un cliente de pruebas completo en `tests/client-test/`:

```bash
# Probar servidor con entorno por defecto
npm run test:mcp

# Probar con entorno local
npm run test:mcp:local

# Probar con entorno de testing
npm run test:mcp:test
```

### Scripts Disponibles

#### Desarrollo
```bash
npm run dev              # Desarrollo por defecto
npm run dev:local        # NODE_ENV=development
npm run dev:test         # NODE_ENV=test
```

#### Producción
```bash
npm run build            # Compilar TypeScript
npm run start            # Producción por defecto
npm run start:local      # NODE_ENV=development
npm run start:test       # NODE_ENV=test
```

#### Testing MCP
```bash
npm run test:mcp         # Cliente con entorno por defecto
npm run test:mcp:local   # Cliente con NODE_ENV=development
npm run test:mcp:test    # Cliente con NODE_ENV=test
```

### Configuración de Entornos

#### Archivos de Configuración
```bash
.env              # Configuración por defecto
.env.local        # Configuración local (NODE_ENV=development)
.env.test         # Configuración de testing (NODE_ENV=test)
```

#### Ejemplo .env.local
```env
NODE_ENV=development
LOG_LEVEL=debug
DOCS_PATH=./docs
EXAMPLES_PATH=./docs/examples
```

## Desarrollo y Extensión

### Agregar Nueva Herramienta MCP

1. Definir herramienta en `src/infrastructure/config/McpToolDefinitions.ts`
2. Implementar manejador en `src/infrastructure/services/McpToolExecutor.ts`
3. Agregar lógica de negocio en `src/application/use-cases/DocumentService.ts`
4. Probar con `npm run test:mcp:local`
5. Actualizar esta documentación

### Estructura del Proyecto

```
src/
├── application/           # Casos de uso y lógica de aplicación
├── domain/                # Entidades y interfaces del dominio
├── infrastructure/        # Implementaciones y adaptadores
│   ├── config/            # Configuraciones MCP
│   ├── services/          # Servicios de infraestructura
│   └── adapters/          # Adaptadores MCP
└── shared/                # Utilidades y tipos compartidos
```

## Monitoreo y Logging

### Logs del Servidor

```bash
# Ejecutar con logging detallado
LOG_LEVEL=debug npm run dev

# Logs típicos
[INFO] MCP Server initialized successfully
[DEBUG] Processing directory: ./docs
[DEBUG] Found 15 files in ./docs
```

### Métricas

El servidor registra:
- Número de documentos cargados
- Tiempo de respuesta de herramientas
- Errores de sistema de archivos
- Estadísticas de uso de herramientas

## Versionado y Compatibilidad

- **Versión actual**: 1.0.0
- **Protocolo MCP**: 2024-11-05
- **Node.js**: >=18.0.0
- **Compatibilidad**: Todos los clientes MCP que soporten el protocolo 2024-11-05