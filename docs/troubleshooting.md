# Guía de Resolución de Problemas

## Problemas Comunes

### 1. Error al Instalar Dependencias

#### Problema
```bash
npm install
# Error: Cannot resolve dependency tree
```

#### Solución
```bash
# Limpiar cache de npm
npm cache clean --force

# Eliminar node_modules y package-lock.json
rm -rf node_modules package-lock.json

# Reinstalar dependencias
npm install

# Si persiste, usar force
npm install --force
```

### 2. Errores de TypeScript

#### Problema: "Cannot find module"
```
Error: Cannot find module '../domain/entities/ComponentDocument'
```

#### Solución
```bash
# Verificar que todos los archivos existen
npm run typecheck

# Reconstruir el proyecto
npm run build:clean

# Verificar rutas de importación
# Usar rutas relativas correctas
import { ComponentDocument } from '../../domain/entities/ComponentDocument';
```

#### Problema: "Type errors in strict mode"
```typescript
// Error: Object is possibly 'null'
const document = await repository.findById(id);
console.log(document.title); // Error aquí
```

#### Solución
```typescript
// Usar null checking
const document = await repository.findById(id);
if (document) {
  console.log(document.title);
}

// O usar optional chaining
console.log(document?.title);
```

### 3. Errores de ESLint

#### Problema: "no-explicit-any"
```typescript
// Error: Unexpected any. Specify a different type
function processData(data: any): any {
  return data;
}
```

#### Solución
```typescript
// Usar tipos específicos
interface InputData {
  id: string;
  content: string;
}

function processData(data: InputData): InputData {
  return data;
}
```

#### Problema: "explicit-function-return-type"
```typescript
// Error: Missing return type on function
function getData() {
  return { id: 1, name: 'test' };
}
```

#### Solución
```typescript
// Agregar tipo de retorno explícito
function getData(): { id: number; name: string } {
  return { id: 1, name: 'test' };
}
```

### 4. Errores en Pruebas

#### Problema: "Jest encountered an unexpected token"
```
SyntaxError: Cannot use import statement outside a module
```

#### Solución
```bash
# Verificar configuración de Jest
cat jest.config.ts

# Asegurar que usa ts-jest
npm install --save-dev ts-jest @types/jest

# Limpiar cache de Jest
npx jest --clearCache
```

#### Problema: "ReferenceError: Cannot access before initialization"
```typescript
// Error en pruebas de integración
const { mcpServer } = await createMcpServerTest();
```

#### Solución
```typescript
// Asegurar orden correcto de inicialización
const createMcpServerTest = async () => {
  const container = setupTestContainer();
  // Esperar a que todo esté configurado
  await container.configure({
    docsPath: './tests/fixtures/docs',
    examplesPath: './tests/fixtures/examples',
  });

  const mcpServer = container.resolve<IMcpServer>('IMcpServer');
  return { mcpServer };
};
```

### 5. Errores del Servidor MCP

#### Problema: "MCP Server failed to initialize"
```
Error: Failed to start server: connect ECONNREFUSED
```

#### Solución
```bash
# Verificar configuración de entorno
cat .env

# Asegurar que las rutas existen
mkdir -p docs examples

# Verificar permisos de archivos
ls -la docs/ examples/

# Ejecutar con logs detallados
LOG_LEVEL=debug npm run dev
```

#### Problema: "No documents found"
```json
{
  "success": false,
  "error": "No documents found in specified directories"
}
```

#### Solución
```bash
# Verificar que existen archivos en las rutas
ls -la docs/
ls -la examples/

# Crear archivos de prueba
echo "# Test Document" > docs/test.md
echo "console.log('test');" > examples/test.js

# Refrescar documentos
# En el cliente MCP
{
  "name": "refresh_documents",
  "arguments": {}
}
```

### 6. Problemas de Rendimiento

#### Problema: "Server responds slowly"

#### Diagnóstico
```typescript
// Agregar logging de performance
const startTime = Date.now();
const result = await expensiveOperation();
const duration = Date.now() - startTime;
logger.debug('Operation took', { duration, operation: 'expensiveOperation' });
```

#### Solución
```typescript
// Implementar cache
private documentCache = new Map<string, ComponentDocument>();

async getDocument(id: string): Promise<ComponentDocument | null> {
  // Verificar cache primero
  if (this.documentCache.has(id)) {
    return this.documentCache.get(id)!;
  }

  // Si no está en cache, obtener de repositorio
  const document = await this.repository.findById(id);
  if (document) {
    this.documentCache.set(id, document);
  }

  return document;
}
```

### 7. Problemas de Configuración

#### Problema: "Environment variables not loaded"
```
Error: Cannot read property 'docsPath' of undefined
```

#### Solución
```bash
# Verificar que existe .env
ls -la .env

# Si no existe, copiar desde ejemplo
cp .env.example .env

# Verificar contenido
cat .env

# Asegurar que dotenv se carga al inicio
# En src/index.ts debe estar al principio:
import { config } from 'dotenv';
config();
```

#### Problema: "Invalid path configuration"
```
Error: ENOENT: no such file or directory, scandir '/invalid/path'
```

#### Solución
```bash
# Verificar rutas en .env
grep PATH .env

# Usar rutas relativas para desarrollo
DOCS_PATH=./docs
EXAMPLES_PATH=./examples

# O rutas absolutas para producción
DOCS_PATH=/app/docs
EXAMPLES_PATH=/app/examples
```

### 8. Problemas de Build

#### Problema: "Build fails with type errors"
```
error TS2345: Argument of type 'string | undefined' is not assignable to parameter of type 'string'
```

#### Solución
```typescript
// Verificar nullish values
const path = process.env.DOCS_PATH;
if (!path) {
  throw new Error('DOCS_PATH environment variable is required');
}

// O usar default values
const path = process.env.DOCS_PATH ?? './docs';
```

#### Problema: "Cannot resolve module paths"
```
Module not found: Error: Can't resolve './non-existent-file'
```

#### Solución
```bash
# Verificar que todos los archivos existen
find src -name "*.ts" -exec echo "Checking: {}" \; -exec node -e "console.log('OK')" \;

# Verificar imports
grep -r "import.*from" src/ | grep -v "node_modules"

# Reconstruir desde cero
npm run clean
npm run build
```

## Herramientas de Diagnóstico

### 1. Verificación Completa del Sistema

```bash
#!/bin/bash
# health-check.sh

echo "🔍 Verificando sistema..."

# Node.js version
echo "Node.js: $(node --version)"

# npm version
echo "npm: $(npm --version)"

# TypeScript version
echo "TypeScript: $(npx tsc --version)"

# Verificar dependencias
echo "📦 Verificando dependencias..."
npm audit

# Verificar tipos
echo "🔧 Verificando tipos..."
npm run typecheck

# Verificar lint
echo "✨ Verificando código..."
npm run lint

# Ejecutar pruebas
echo "🧪 Ejecutando pruebas..."
npm test

echo "✅ Verificación completa"
```

### 2. Script de Limpieza

```bash
#!/bin/bash
# clean-reset.sh

echo "🧹 Limpiando proyecto..."

# Eliminar archivos generados
rm -rf node_modules
rm -rf dist
rm -rf coverage
rm -f package-lock.json

# Limpiar cache
npm cache clean --force

# Reinstalar
npm install

# Rebuild
npm run build

echo "✅ Proyecto limpio y reconstruido"
```

### 3. Debug del Servidor MCP

```bash
# Ejecutar con debug máximo
DEBUG=* LOG_LEVEL=debug npm run dev

# Verificar conexión MCP
echo '{"jsonrpc": "2.0", "method": "initialize", "id": 1}' | node dist/index.js

# Probar herramientas
echo '{"jsonrpc": "2.0", "method": "tools/call", "params": {"name": "search_documents", "arguments": {"query": "test"}}, "id": 2}' | node dist/index.js
```

## Contacto y Soporte

### Reportar Bugs

1. Verificar que el problema no esté en esta guía
2. Reproducir el error con pasos específicos
3. Incluir información del sistema:
   - Versión de Node.js
   - Sistema operativo
   - Logs relevantes
4. Crear issue en el repositorio con template

### Logs Útiles

```typescript
// Para debugging, incluir contexto completo
logger.error('Error occurred', {
  error: error.message,
  stack: error.stack,
  context: {
    userId,
    operation: 'searchDocuments',
    parameters: { query, limit }
  }
});
```

### Información del Sistema

```bash
# Información completa para reportes
echo "Sistema: $(uname -a)"
echo "Node: $(node --version)"
echo "npm: $(npm --version)"
echo "Memoria: $(free -h)"
echo "Disco: $(df -h)"
```