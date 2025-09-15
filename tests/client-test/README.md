# MCP Client Test

Cliente de prueba TypeScript para el servidor MCP.

## Estructura

```
tests/client-test/
├── types.ts         # Interfaces y tipos TypeScript
├── mcp-client.ts    # Implementación del cliente MCP
├── index.ts         # Punto de entrada y main()
└── README.md        # Esta documentación
```

## Uso

### Ejecutar con ts-node

```bash
# Desde la raíz del proyecto
npx ts-node tests/client-test/index.ts
```

### Compilar y ejecutar

```bash
# Compilar TypeScript
npx tsc tests/client-test/*.ts --outDir dist/tests

# Ejecutar JavaScript compilado
node dist/tests/index.js
```

## Funcionalidades

El cliente de prueba ejecuta las siguientes pruebas automáticamente:

1. **Inicialización MCP** - Conecta con el servidor usando protocolo MCP 2024-11-05
2. **Listar herramientas** - Obtiene la lista de herramientas disponibles
3. **Refrescar documentos** - Actualiza la caché de documentos
4. **Buscar documentos** - Búsqueda general con query "component"
5. **Obtener documento** - Recupera el contenido completo de un documento
6. **Búsqueda por tipo** - Busca documentos de tipo "component"
7. **Búsqueda por tags** - Busca documentos con tag "button"

## Interfaces

### `McpClient`

Cliente principal que maneja la comunicación con el servidor MCP.

**Métodos principales:**
- `start()` - Inicia el servidor y establece conexión
- `initialize()` - Envía mensaje de inicialización MCP
- `sendRequest(method, params)` - Envía petición JSON-RPC
- `testTools()` - Ejecuta todas las pruebas
- `stop()` - Detiene el cliente y el servidor

### Tipos de Datos

Ver `types.ts` para definiciones completas de:
- `McpRequest` - Formato de petición JSON-RPC
- `McpResponse` - Formato de respuesta JSON-RPC
- `InitializeParams` - Parámetros de inicialización
- `ToolCallParams` - Parámetros para llamadas de herramientas
- `SearchDocumentArgs` - Argumentos para search_documents
- `GetDocumentArgs` - Argumentos para get_document
- `DocumentMetadata` - Metadatos de documentos

## Ejemplo de Salida

```
🚀 Starting MCP Server...
📝 Server log: [INFO] Starting MCP React Components Server...
📝 Server log: [INFO] MCP Server initialized successfully
🤝 Initializing MCP connection...
✅ Initialization response: {
  "protocolVersion": "2024-11-05",
  "capabilities": {...},
  "serverInfo": {...}
}

🔧 Testing MCP tools...

1️⃣ Testing tools/list...
✅ Available tools: {...}

2️⃣ Testing refresh_documents...
✅ Refresh result: {...}

...

🎉 All tests completed successfully!
```

## Desarrollo

### Agregar Nueva Prueba

1. Crear método privado `testNuevaFuncionalidad()`
2. Llamarlo desde `testTools()`
3. Usar tipos apropiados de `types.ts`

### Modificar Configuración

Editar las constantes en `mcp-client.ts`:
- Argumentos del proceso spawn
- Timeout de peticiones
- Parámetros de inicialización

### Debugging

Usar `LOG_LEVEL=debug` para logs detallados del servidor:

```bash
LOG_LEVEL=debug npx ts-node tests/client-test/index.ts
```