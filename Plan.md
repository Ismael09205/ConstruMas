# Plan.md — RemanenteObra

## 1. Descripción del Proyecto

**RemanenteObra** es un marketplace para la compraventa de materiales sobrantes de construcción y remodelación.

Ejemplos:
- Cajas sobrantes de porcelanato y cerámica.
- Rollos parciales de cable.
- Planchas de gypsum.
- Pintura sellada.
- Grifería, herramientas y materiales de acabado.

### Objetivo
Conectar vendedores que disponen de materiales sobrantes con compradores interesados en adquirirlos a precios convenientes, promoviendo el ahorro y la reducción de desperdicios.

## 2. Funcionalidades Principales

### Autenticación y roles
- `vendor`: vendedor que publica y administra materiales.
- `customer`: comprador que explora publicaciones y contacta vendedores.
- Autenticación mediante Supabase Auth.
- Gestión de perfiles y roles.

### Catálogo de materiales
Cada publicación debe incluir:
- Título y descripción.
- Categoría.
- Cantidad y unidad de medida.
- Condición del material.
- Precio.
- Ubicación.
- Fotografías.
- Información del vendedor.

Los vendedores podrán crear, editar y administrar sus publicaciones.

### Chat en tiempo real
Implementar mensajería mediante Supabase Realtime.

- Cada conversación estará vinculada a una publicación mediante `listing_id`.
- Los usuarios podrán comunicarse directamente.
- Los mensajes deben persistirse y actualizarse en tiempo real.
- El acceso a las conversaciones debe estar restringido a sus participantes.

## 3. Stack Tecnológico

**Supabase:**
- Auth: autenticación.
- PostgreSQL: base de datos.
- Realtime: mensajería instantánea.
- Storage: fotografías de publicaciones.

Toda integración con Supabase debe mantenerse encapsulada y respetar la arquitectura del proyecto.

No acceder directamente al SDK de Supabase desde componentes de presentación. Implementar políticas RLS y proteger las credenciales.

## 4. Skills de Ingeniería de Software (Uso Obligatorio)

Para toda tarea de planificación, implementación, revisión o refactorización, consulta y aplica las siguientes Skills instaladas en Claude Code:

- `clean-architecture`: aplicar sus directrices para mantener una arquitectura limpia y correctamente estructurada.
- `solid`: aplicar sus principios para garantizar un diseño mantenible y desacoplado.
- `kent-beck-style`: aplicar sus prácticas para mantener código simple, probado y fácil de evolucionar.

**No reinventes ni dupliques las directrices de estas Skills.** Consulta sus archivos `SKILL.md` y sigue sus instrucciones originales.

## 5. Protocolo de Desarrollo

Antes de implementar cualquier funcionalidad:

1. Leer este archivo `CLAUDE.md`.
2. Consultar las tres Skills y aplicar las que correspondan a la tarea.
3. Analizar la estructura y el código existente.
4. Presentar brevemente el enfoque de implementación y los archivos involucrados.
5. Implementar respetando la arquitectura y las convenciones del proyecto.
6. Ejecutar las pruebas y validaciones correspondientes.
7. Informar los cambios realizados y los resultados de las pruebas.

## 6. Reglas Generales

- Evitar sobreingeniería y abstracciones innecesarias.
- No duplicar lógica ni responsabilidades.
- Respetar la estructura existente del proyecto.
- No modificar funcionalidades ajenas a la tarea.
- No asumir que una implementación es correcta sin validarla.
- No afirmar que una Skill fue aplicada o una prueba ejecutada si realmente no se hizo.

**Objetivo:** construir RemanenteObra como un marketplace mantenible, seguro y escalable, aplicando consistentemente las tres Skills durante su desarrollo.