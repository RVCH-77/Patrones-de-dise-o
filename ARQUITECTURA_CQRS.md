# Arquitectura CQRS - Flujos Diferenciados

## Descripción General

Esta implementación de CQRS (Command Query Responsibility Segregation) utiliza **flujos diferenciados** según el tipo de operación:

- **Comandos (Escritura)**: Pasan por el patrón CQRS completo
- **Consultas (Lectura)**: Acceden directamente al DAO para mayor eficiencia

## Flujos de Arquitectura

### 🔄 Comandos (Operaciones de Escritura)
**Flujo**: `Vista > Controlador > CQRS > DAO`

```
┌─────────┐    ┌──────────────┐    ┌──────────────┐    ┌─────────┐
│  Vista  │───▶│ MainController│───▶│ CQRSController│───▶│   DAO   │
└─────────┘    └──────────────┘    └──────────────┘    └─────────┘
                                           │
                                           ▼
                                   ┌──────────────┐
                                   │   Commands   │
                                   │   Handlers   │
                                   │ Validations  │
                                   └──────────────┘
```

**Operaciones que usan este flujo:**
- ✅ Registro de cuenta (`POST /api/cqrs/register`)
- ✅ Creación de usuario (`POST /api/cqrs/users`)
- ✅ Actualización de perfil (`PUT /api/cqrs/profile/:id`)
- ✅ Actualización de usuario (`PUT /api/cqrs/users/:id`)
- ✅ Eliminación de usuario (`DELETE /api/cqrs/users/:id`)

### 🔍 Consultas (Operaciones de Lectura)
**Flujo**: `Vista > Controlador > DAO`

```
┌─────────┐    ┌──────────────┐    ┌─────────┐
│  Vista  │───▶│ MainController│───▶│   DAO   │
└─────────┘    └──────────────┘    └─────────┘
```

**Operaciones que usan este flujo:**
- ✅ Obtener todos los usuarios (`GET /api/cqrs/users`)
- ✅ Obtener usuario por ID (`GET /api/cqrs/users/:id`)
- ✅ Buscar usuarios (`GET /api/cqrs/search`)
- ✅ Estadísticas del sistema (`GET /api/cqrs/stats`)

## Estructura de Archivos

```
src/CQRS/
├── Controllers/
│   ├── MainController.js      # 🆕 Controlador principal con flujos diferenciados
│   └── CQRSController.js      # Controlador CQRS para comandos
├── Commands/                  # Solo para operaciones de escritura
│   ├── CreateUserCommand.js
│   ├── UpdateUserCommand.js
│   └── DeleteUserCommand.js
├── Queries/                   # ⚠️ No se usan en el nuevo flujo
│   └── ...
├── Dao/                      # Manejadores de comandos
│   ├── DaoUsuarioCommand.js
│   └── DaousuarioQuery.js
├── Models/
│   └── UsuarioCqrs.js        # DAO con acceso directo a BD
└── Routes/
    └── cqrsRoutes.js         # 🔄 Rutas actualizadas con flujos diferenciados
```

## Ventajas de esta Arquitectura

### Para Comandos (Escritura)
- ✅ **Validación robusta**: Comandos con validaciones específicas
- ✅ **Separación de responsabilidades**: Lógica de negocio encapsulada
- ✅ **Trazabilidad**: Logs detallados de operaciones de escritura
- ✅ **Extensibilidad**: Fácil agregar nuevos comandos

### Para Consultas (Lectura)
- ✅ **Performance optimizada**: Acceso directo al DAO
- ✅ **Simplicidad**: Menos capas para operaciones simples
- ✅ **Eficiencia**: Menor overhead para consultas frecuentes
- ✅ **Escalabilidad**: Consultas más rápidas

## Implementación Técnica

### MainController.js
El controlador principal que decide el flujo según el tipo de operación:

```javascript
// Comandos - Pasan por CQRS
async registerAccount(req, res) {
    console.log('🔄 Flujo COMANDO: Vista > Controlador > CQRS > DAO');
    await this.cqrsController.createUser(req, res);
}

// Consultas - Acceso directo al DAO
async getAllUsers(req, res) {
    console.log('🔍 Flujo CONSULTA: Vista > Controlador > DAO');
    const users = await this.userRepository.getAllUsers(limit, offset);
    // ...
}
```

### Rutas Diferenciadas
Las rutas están claramente documentadas según su flujo:

```javascript
// COMANDOS - Vista > Controlador > CQRS > DAO
router.post('/register', async (req, res) => {
    await mainController.registerAccount(req, res);
});

// CONSULTAS - Vista > Controlador > DAO
router.get('/users', async (req, res) => {
    await mainController.getAllUsers(req, res);
});
```

## Logs y Trazabilidad

Cada operación incluye logs que identifican el flujo utilizado:

- **Comandos**: `🔄 Flujo COMANDO - [Operación]: Vista > Controlador > CQRS > DAO`
- **Consultas**: `🔍 Flujo CONSULTA - [Operación]: Vista > Controlador > DAO`

## Respuestas de API

Las respuestas incluyen información sobre el flujo utilizado:

```json
{
    "success": true,
    "data": { ... },
    "flow": "Vista > Controlador > DAO"
}
```

## Migración y Compatibilidad

- ✅ **Backward Compatible**: Las rutas existentes siguen funcionando
- ✅ **Nuevas rutas**: Se agregaron rutas específicas como `/register` y `/profile/:id`
- ✅ **Sin breaking changes**: La API existente no se ve afectada

## Próximos Pasos

1. **Testing**: Implementar tests unitarios para ambos flujos
2. **Monitoring**: Agregar métricas de performance por flujo
3. **Caching**: Implementar cache para consultas frecuentes
4. **Documentation**: Generar documentación automática de API

---

**Versión**: 2.0.0  
**Fecha**: Octubre 2024  
**Patrón**: CQRS con Flujos Diferenciados