# Referencia de API

## Herramientas MCP Disponibles

El servidor expone las siguientes herramientas a través del protocolo MCP:

### search_documents

Busca documentos por criterios específicos.

**Parámetros:**
- `query` (string, opcional): Término de búsqueda en contenido
- `type` (string, opcional): Tipo de documento (`documentation`, `example`, `component`)
- `tags` (array<string>, opcional): Lista de tags para filtrar
- `limit` (number, opcional): Máximo número de resultados (1-100)
- `offset` (number, opcional): Número de resultados a omitir

**Ejemplo de uso:**
```json
{
  "name": "search_documents",
  "arguments": {
    "query": "Button component",
    "type": "documentation",
    "tags": ["ui", "component"],
    "limit": 10,
    "offset": 0
  }
}
```

**Respuesta:**
```json
{
  "content": [{
    "type": "text",
    "text": "[{\"id\":\"doc1\",\"title\":\"Button\",\"type\":\"documentation\"}]"
  }]
}
```

### get_document

Obtiene un documento específico por ID o ruta.

**Parámetros:**
- `id` (string): ID único del documento
- `path` (string): Ruta del archivo

*Nota: Debe proporcionar `id` O `path`, no ambos.*

**Ejemplo por ID:**
```json
{
  "name": "get_document",
  "arguments": {
    "id": "ZG9jcy9idXR0b24ubWQ="
  }
}
```

**Ejemplo por ruta:**
```json
{
  "name": "get_document",
  "arguments": {
    "path": "/docs/button.md"
  }
}
```

**Respuesta:**
```json
{
  "content": [{
    "type": "text",
    "text": "{\"resource\":{\"id\":\"doc1\",\"title\":\"Button\"},\"content\":\"# Button\\n\\nDocumentación del botón...\"}"
  }]
}
```

### refresh_documents

Actualiza la caché de documentos leyendo desde el sistema de archivos.

**Parámetros:**
Ninguno.

**Ejemplo:**
```json
{
  "name": "refresh_documents",
  "arguments": {}
}
```

**Respuesta:**
```json
{
  "content": [{
    "type": "text",
    "text": "Successfully refreshed 25 documents"
  }]
}
```

## Recursos MCP

### Listar Recursos

Obtiene todos los documentos como recursos MCP.

**Endpoint:** `list_resources`

**Respuesta:**
```json
{
  "resources": [
    {
      "uri": "doc://ZG9jcy9idXR0b24ubWQ=",
      "name": "Button Component",
      "description": "Componente de botón reutilizable",
      "mimeType": "text/markdown"
    }
  ]
}
```

### Leer Recurso

Lee el contenido completo de un recurso específico.

**Endpoint:** `read_resource`

**Parámetros:**
- `uri`: URI del recurso

**Respuesta:**
```json
{
  "contents": [{
    "uri": "doc://ZG9jcy9idXR0b24ubWQ=",
    "mimeType": "text/markdown",
    "text": "# Button Component\\n\\nEste es un componente..."
  }]
}
```

## Tipos de Datos

### McpResource

```typescript
interface McpResource {
  id: string;           // ID único del documento
  path: string;         // Ruta del archivo
  type: string;         // Tipo de documento
  title: string;        // Título del documento
  description: string;  // Descripción
  tags: string[];       // Lista de tags
  createdAt: string;    // Fecha de creación (ISO)
  updatedAt: string;    // Fecha de actualización (ISO)
}
```

### DocumentType

```typescript
enum DocumentType {
  DOCUMENTATION = 'documentation',
  EXAMPLE = 'example',
  COMPONENT = 'component'
}
```

### DocumentSearchOptions

```typescript
interface DocumentSearchOptions {
  type?: DocumentType;
  tags?: string[];
  query?: string;
  limit?: number;
  offset?: number;
}
```

### DocumentServiceResult

```typescript
interface DocumentServiceResult<T> {
  success: boolean;
  data?: T;
  error?: string;
}
```

## Códigos de Error

### MCP Error Codes

- `InvalidRequest` (-32600): Solicitud inválida
- `MethodNotFound` (-32601): Método no encontrado
- `InvalidParams` (-32602): Parámetros inválidos
- `InternalError` (-32603): Error interno del servidor

### Errores Personalizados

#### DocumentNotFound
```json
{
  "code": -32600,
  "message": "Document not found",
  "data": { "id": "invalid-id" }
}
```

#### InvalidPath
```json
{
  "code": -32602,
  "message": "Either id or path must be provided"
}
```

#### SearchFailed
```json
{
  "code": -32603,
  "message": "Failed to search documents: Invalid query syntax"
}
```

## Ejemplos de Integración

### Integración con VS Code

```typescript
// Configuración en settings.json
{
  "mcp.servers": {
    "react-components": {
      "command": "node",
      "args": ["dist/index.js"],
      "env": {
        "DOCS_PATH": "./docs",
        "EXAMPLES_PATH": "./examples"
      }
    }
  }
}
```

### Integración con Claude

```typescript
// Cliente MCP para Claude
const client = new McpClient();
await client.connect('stdio', {
  command: 'node',
  args: ['dist/index.js']
});

// Buscar componentes
const result = await client.callTool('search_documents', {
  query: 'authentication',
  type: 'component'
});
```

## Capacidades del Servidor

```json
{
  "capabilities": {
    "resources": true,    // Soporta listado de recursos
    "tools": true,        // Soporta herramientas personalizadas
    "prompts": false      // No soporta prompts predefinidos
  }
}
```

## Metadatos de Front Matter

Los archivos Markdown pueden incluir metadatos YAML:

```markdown
---
title: "Button Component"
description: "Componente de botón reutilizable con múltiples variantes"
tags: ["component", "ui", "button"]
author: "Yeison Rodriguez"
version: "1.0.0"
---

# Button Component

Contenido del documento...
```

**Campos soportados:**
- `title`: Título del documento
- `description`: Descripción breve
- `tags`: Array de tags
- `author`: Autor del documento
- `version`: Versión del componente
- `category`: Categoría del documento
- `published`: Estado de publicación (boolean)

## Rate Limiting

No hay rate limiting implementado actualmente. Para uso en producción se recomienda implementar:

- Límite de requests por minuto
- Throttling en búsquedas complejas
- Cache de resultados frecuentes

## Logging y Monitoreo

### Eventos Registrados

- Inicio/cierre del servidor
- Requests de herramientas MCP
- Errores de búsqueda
- Operaciones de archivo
- Cache refresh

### Formato de Logs

```
[2024-01-15T10:30:00.000Z] [INFO] MCP Server initialized successfully
[2024-01-15T10:30:05.123Z] [DEBUG] Tool executed: search_documents {"query": "button"}
[2024-01-15T10:30:05.456Z] [ERROR] Document not found {"id": "invalid-id"}
```