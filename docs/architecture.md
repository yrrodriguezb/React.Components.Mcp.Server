# Arquitectura del Proyecto

## Visión General

El MCP Server está construido siguiendo los principios de **Clean Architecture** y **SOLID**, garantizando un código mantenible, escalable y testeable.

## Capas de la Arquitectura

### 1. Domain Layer (`src/domain/`)

La capa más interna que contiene la lógica de negocio pura.

```
domain/
├── entities/           # Entidades de negocio
│   └── ComponentDocument.ts
├── interfaces/         # Contratos del dominio
│   ├── IDocumentRepository.ts
│   ├── IFileSystemService.ts
│   └── IMcpServer.ts
└── value-objects/      # Objetos de valor
    ├── DocumentContent.ts
    └── FilePath.ts
```

**Responsabilidades:**
- Definir entidades de negocio
- Establecer reglas de negocio
- Definir contratos (interfaces)

### 2. Application Layer (`src/application/`)

Contiene los casos de uso y lógica de aplicación.

```
application/
├── interfaces/         # Contratos de aplicación
│   └── IDocumentService.ts
└── use-cases/         # Casos de uso
    └── DocumentService.ts
```

**Responsabilidades:**
- Implementar casos de uso
- Orchestrar la lógica de negocio
- Manejar el flujo de datos

### 3. Infrastructure Layer (`src/infrastructure/`)

Implementa los adaptadores externos y servicios de infraestructura.

```
infrastructure/
├── adapters/          # Adaptadores a sistemas externos
│   └── McpServerAdapter.ts
├── config/           # Configuraciones
│   └── McpToolDefinitions.ts
├── repositories/     # Implementaciones de repositorios
│   └── DocumentRepository.ts
└── services/         # Servicios de infraestructura
    ├── FileSystemService.ts
    └── McpToolExecutor.ts
```

**Responsabilidades:**
- Implementar repositorios
- Adaptar protocolos externos (MCP)
- Manejar I/O y persistencia

### 4. Presentation Layer (`src/presentation/`)

Maneja la interacción con el exterior.

```
presentation/
├── controllers/      # Controladores
└── middlewares/      # Middlewares
```

**Responsabilidades:**
- Manejar requests/responses
- Validación de entrada
- Transformación de datos

### 5. Shared Layer (`src/shared/`)

Código compartido entre capas.

```
shared/
├── config/           # Configuración global
│   └── Environment.ts
├── container/        # Inyección de dependencias
│   └── DIContainer.ts
├── types/           # Tipos TypeScript
│   ├── mcp.ts
│   ├── primitives.ts
│   └── tool-definitions.ts
└── utils/           # Utilidades
    └── Logger.ts
```

## Principios SOLID

### Single Responsibility Principle (SRP)
Cada clase tiene una única razón para cambiar.

**Ejemplo:**
- `FileSystemService`: Solo maneja operaciones del sistema de archivos
- `DocumentRepository`: Solo maneja persistencia de documentos

### Open/Closed Principle (OCP)
Abierto para extensión, cerrado para modificación.

**Ejemplo:**
- Nuevas herramientas MCP se pueden agregar sin modificar `McpToolExecutor`
- Nuevos tipos de documentos se pueden agregar extendiendo `DocumentType`

### Liskov Substitution Principle (LSP)
Las implementaciones deben ser intercambiables.

**Ejemplo:**
- Cualquier implementación de `IDocumentRepository` puede sustituir a otra
- Todas las implementaciones respetan los contratos definidos

### Interface Segregation Principle (ISP)
Interfaces específicas y cohesivas.

**Ejemplo:**
- `IFileSystemService`: Solo operaciones de archivos
- `IDocumentService`: Solo operaciones de documentos
- `IMcpServer`: Solo operaciones del servidor MCP

### Dependency Inversion Principle (DIP)
Dependencia de abstracciones, no de implementaciones.

**Ejemplo:**
- `DocumentService` depende de `IDocumentRepository`, no de `DocumentRepository`
- `McpServerAdapter` depende de `IDocumentService`, no de implementación concreta

## Flujo de Datos

```
MCP Client → McpServerAdapter → McpToolExecutor → DocumentService → DocumentRepository
                                                      ↓
                                               FileSystemService
```

## Patrones de Diseño Implementados

### 1. Repository Pattern
- `IDocumentRepository` y `DocumentRepository`
- Abstrae la persistencia de datos

### 2. Adapter Pattern
- `McpServerAdapter` adapta el protocolo MCP
- `FileSystemService` adapta operaciones del SO

### 3. Strategy Pattern
- `McpToolExecutor` ejecuta diferentes estrategias de herramientas
- Cada herramienta MCP es una estrategia diferente

### 4. Dependency Injection
- `DIContainer` maneja todas las dependencias
- Facilita testing y desacoplamiento

### 5. Factory Pattern
- `DIContainer.configure()` actúa como factory
- Crea e inyecta dependencias según configuración

## Beneficios de esta Arquitectura

### Mantenibilidad
- Código organizado y fácil de entender
- Responsabilidades claras por capa
- Bajo acoplamiento entre componentes

### Testabilidad
- Dependencias inyectadas permiten mocking fácil
- Lógica de negocio aislada y testeable
- Casos de uso claramente definidos

### Escalabilidad
- Nuevas funcionalidades se agregan siguiendo los mismos patrones
- Fácil extensión sin modificar código existente
- Arquitectura preparada para crecimiento

### Flexibilidad
- Fácil intercambio de implementaciones
- Adaptación a nuevos requerimientos
- Soporte para múltiples protocolos/interfaces