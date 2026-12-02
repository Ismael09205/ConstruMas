# Migración de fotos: Supabase Storage → Cloudinary

Este documento explica **cómo se migró** el almacenamiento de fotos de los listings de Supabase Storage a Cloudinary, **qué archivos se crearon o cambiaron**, y **cómo Clean Architecture y SOLID hicieron que la migración fuera segura y localizada**.

---

## 1. ¿Por qué Cloudinary?

Cloudinary es un servicio especializado en imágenes:

| Ventaja | Qué significa para ConstruMas |
|---|---|
| **Optimización automática** (`f_auto,q_auto`) | Cada celular recibe la foto en el formato y la calidad más livianos, así cargan más rápido |
| **Transformaciones por URL** | Se puede pedir otro tamaño o recorte sin guardar copias (usamos `w_1200`) |
| **CDN global** | Las fotos se entregan desde servidores cercanos al usuario |
| **Plan gratuito amplio** | Ya no llenamos el storage de Supabase |

---

## 2. El reto: qué había que resolver

| Problema | Solución |
|---|---|
| Subir fotos desde la app sin exponer claves | Usar un **upload preset "Unsigned"** de Cloudinary: la app solo conoce el *cloud name* y el nombre del preset, que son datos públicos |
| Borrar fotos exige la **API secret**, que nunca debe ir en la app | Crear una **Supabase Edge Function** que guarda la secret en el servidor y hace el borrado |
| Ya existían listings con fotos en Supabase | Que **convivan**: las rutas nuevas llevan el prefijo `cloudinary:` y las que no lo tienen siguen siendo de Supabase |
| Que un usuario no borre fotos de otro | Las fotos se guardan como `<vendorId>/<nombre>` y la Edge Function verifica que el ID pertenezca al usuario autenticado |

---

## 3. Lo que se creó y lo que se cambió

### Archivos nuevos

| Archivo | Capa | Qué hace |
|---|---|---|
| `src/features/listings/infrastructure/cloudinary-listing-photo-storage.ts` | Infrastructure | Clase `CloudinaryListingPhotoStorage`, que **implementa el mismo port** `ListingPhotoStorage` que la versión de Supabase |
| `src/shared/infrastructure/cloudinary/config.ts` | Infrastructure (shared) | Lee `EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME` y `EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET` |
| `supabase/functions/delete-listing-photos/index.ts` | Backend (Edge Function) | Verifica al usuario, firma la petición con la API secret y borra en Cloudinary |

### Archivos modificados

| Archivo | Capa | Cambio |
|---|---|---|
| `src/composition/create-app-services.ts` | Composition | Usa `CloudinaryListingPhotoStorage` en lugar de `SupabaseListingPhotoStorage` |
| `src/features/listings/infrastructure/supabase-listing-repository.ts` | Infrastructure | Ahora **recibe** la función que arma la URL de cada foto, en vez de construirla con Supabase |
| `.env.example` | Configuración | Las 2 variables nuevas de Cloudinary |
| `tsconfig.json`, `eslint.config.js` | Configuración | Ignoran la Edge Function, que corre en otro entorno (Deno) |

### Archivos que NO se tocaron

| Capa | Archivos |
|---|---|
| **Domain** | `listing.ts`, `catalog.ts` |
| **Application** (casos de uso) | `publish-listing.ts`, `edit-listing.ts`, `delete-listing.ts`, `upload-photos.ts`, `ports.ts` |
| **Presentation** (pantallas) | `new-listing-screen.tsx`, `edit-listing-screen.tsx`, `listing-detail-screen.tsx`, `explore-screen.tsx`… |
| **Tests** | Los 70 tests siguen pasando sin modificarlos |

> **Esta es la prueba de que la arquitectura funciona:** se cambió la tecnología de almacenamiento y **ni las reglas de negocio ni la interfaz se enteraron**.

---

## 4. Cómo se hizo, paso a paso

### Paso 1: identificar el contrato (port)

Antes de escribir código se revisó **qué espera la aplicación** de un almacenamiento de fotos. Está en `src/features/listings/application/ports.ts`:

```ts
export interface ListingPhotoStorage {
  upload(vendorId: UserId, localUri: string): Promise<string>;
  remove(paths: string[]): Promise<void>;
}
```

Solo hay que cumplir dos métodos: **subir** (devuelve una ruta) y **borrar** (recibe rutas). Cloudinary debía cumplir exactamente esto.

### Paso 2: crear la nueva implementación

En `cloudinary-listing-photo-storage.ts`:

```ts
export class CloudinaryListingPhotoStorage implements ListingPhotoStorage {
  constructor(
    private readonly config: CloudinaryConfig,
    private readonly client: AppSupabaseClient,       // para llamar a la Edge Function
    private readonly legacy: ListingPhotoStorage,     // la de Supabase, para las fotos viejas
  ) {}

  async upload(vendorId, localUri) {
    // Sube a Cloudinary con el preset unsigned
    // y devuelve "cloudinary:<vendorId>/<nombre>"
  }

  async remove(paths) {
    // Rutas "cloudinary:..." → Edge Function
    // Rutas viejas         → this.legacy.remove(...)
  }
}
```

Observa que **recibe la clase de Supabase como otra implementación del mismo port** (`legacy: ListingPhotoStorage`) y le delega las fotos viejas. Así las dos conviven sin `if` repartidos por la app.

### Paso 3: crear la Edge Function para borrar

`supabase/functions/delete-listing-photos/index.ts` hace esto:

1. Lee el token del usuario y lo verifica con `supabase.auth.getClaims()`.
2. Comprueba que cada foto empiece con `<idDelUsuario>/`, para que nadie borre fotos ajenas.
3. Firma la petición con la **API secret**, que solo existe en el servidor.
4. Llama al endpoint `destroy` de Cloudinary.

### Paso 4: separar la construcción de URLs

Antes, el repositorio armaba la URL de la foto **directamente con Supabase**:

```ts
// ANTES: supabase-listing-repository.ts
return toListing(row, (path) => listingPhotoUrl(this.client, path));
```

Eso amarraba el repositorio a Supabase Storage. Se cambió para que **reciba** la función desde afuera (inyección de dependencias):

```ts
// DESPUÉS
export type PhotoUrlResolver = (path: string) => string;

constructor(
  private readonly client: AppSupabaseClient,
  private readonly photoUrl: PhotoUrlResolver,   // inyectada
) {}

return toListing(row, this.photoUrl);
```

### Paso 5: conectar todo en composition

En `src/composition/create-app-services.ts`:

```ts
// ANTES
const listingRepository = new SupabaseListingRepository(client);
const photoStorage = new SupabaseListingPhotoStorage(client);

// DESPUÉS
const cloudinary = readCloudinaryConfig();
const legacyPhotoStorage = new SupabaseListingPhotoStorage(client);
const photoStorage = new CloudinaryListingPhotoStorage(cloudinary, client, legacyPhotoStorage);
const listingRepository = new SupabaseListingRepository(client, (path) =>
  isCloudinaryPath(path) ? cloudinaryPhotoUrl(cloudinary.cloudName, path) : listingPhotoUrl(client, path),
);
```

Los casos de uso se siguen creando **igual que antes**:

```ts
publish: new PublishListing(listingRepository, photoStorage),
edit:    new EditListing(listingRepository, photoStorage),
remove:  new DeleteListing(listingRepository, photoStorage),
```

`PublishListing` no sabe si `photoStorage` es Supabase o Cloudinary, y no le importa.

### Paso 6: verificar

- `npx tsc --noEmit` → sin errores de tipos.
- `npx expo lint` → sin errores.
- `npx jest` → **70 tests pasan** sin haberlos modificado.
- Edge Function desplegada; una llamada sin sesión responde `401 unauthorized`.

---

## 5. Cómo ayudó Clean Architecture

### Flujo de una publicación: antes y después

```
ANTES                                   DESPUÉS
─────                                   ───────
NewListingScreen                        NewListingScreen            (igual)
      │                                       │
PublishListing                          PublishListing              (igual)
      │ usa ListingPhotoStorage               │ usa ListingPhotoStorage
      ▼                                       ▼
SupabaseListingPhotoStorage             CloudinaryListingPhotoStorage   ← NUEVO
                                              │ fotos viejas
                                              ▼
                                        SupabaseListingPhotoStorage
```

Solo cambió la **última caja**, que pertenece a la capa de infraestructura.

### Qué aportó cada capa

| Capa | Cómo ayudó en la migración |
|---|---|
| **Domain** | Las reglas (máximo 2 fotos, título válido, solo vendedores publican) no dependen de dónde se guardan las fotos. **Cero cambios.** |
| **Application** | Los casos de uso dependen del port `ListingPhotoStorage`, no de Supabase. **Cero cambios.** |
| **Infrastructure** | Es la única capa que habla con servicios externos, así que **todo el trabajo nuevo vivió aquí**. |
| **Presentation** | Las pantallas reciben objetos `Listing` con una `url` ya lista. No saben si viene de Supabase o de Cloudinary. **Cero cambios.** |
| **Composition** | Es el único lugar que decide qué implementación se usa. El "interruptor" de la migración está aquí. |

### ¿Qué habría pasado sin Clean Architecture?

Si las pantallas o los casos de uso llamaran directamente a `supabase.storage.from('listing-photos')...`:

- Habría que buscar y reescribir cada llamada en pantallas, formularios y casos de uso.
- Los tests se romperían o tendrían que reescribirse.
- Sería fácil olvidar un lugar y dejar la app mitad en Supabase y mitad en Cloudinary.
- Mezclar las fotos viejas con las nuevas habría llenado el código de `if` en todas partes.

---

## 6. Cómo se aplicó SOLID en cada parte

### S: Responsabilidad única
Cada archivo nuevo hace **una sola cosa**:

| Archivo | Única responsabilidad |
|---|---|
| `cloudinary/config.ts` | Leer la configuración |
| `cloudinary-listing-photo-storage.ts` | Subir y borrar fotos en Cloudinary |
| `delete-listing-photos/index.ts` | Borrar de forma segura con la API secret |
| `supabase-listing-repository.ts` | Ahora **solo** guarda y lee listings; ya no sabe armar URLs de fotos |

El repositorio **ganó** en responsabilidad única: antes también construía URLs de Supabase Storage.

### O: Abierto / Cerrado
Se **agregó** una clase nueva (`CloudinaryListingPhotoStorage`) en vez de **modificar** `PublishListing`, `EditListing` o `DeleteListing`. El sistema se extendió con un nuevo proveedor de fotos sin tocar el código que ya funcionaba.

### L: Sustitución de Liskov
`CloudinaryListingPhotoStorage` **reemplaza** a `SupabaseListingPhotoStorage` y los casos de uso funcionan igual, porque cumple el contrato completo:
- `upload` devuelve una ruta válida.
- `remove` realmente borra, tanto en Cloudinary como en Supabase para las fotos viejas.

Por eso se eligió la Edge Function y no dejar `remove` vacío: un `remove` que no hace nada habría **roto el contrato** y violado Liskov.

### I: Segregación de interfaces
El port `ListingPhotoStorage` solo tiene 2 métodos (`upload` y `remove`), así que implementarlo para Cloudinary fue sencillo. Como está **separado** de `ListingRepository`, cambiar las fotos no obligó a tocar nada del guardado de listings.

### D: Inversión de dependencias
- Los casos de uso dependen de la **abstracción** `ListingPhotoStorage`, no de Supabase ni de Cloudinary.
- El repositorio ahora recibe `PhotoUrlResolver` por constructor en vez de crear URLs de Supabase por su cuenta.
- `composition/` **inyecta** las implementaciones concretas.

Gracias a esto, la migración fue **cambiar qué se inyecta**, no reescribir la lógica.

---

## 7. Configuración necesaria

### En la app (`.env.local`)
```
EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME=tu-cloud-name
EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET=tu-preset-unsigned
```
Son datos públicos: con ellos solo se puede **subir** usando el preset.

### En Supabase (Edge Functions → Secrets)
```
CLOUDINARY_CLOUD_NAME
CLOUDINARY_API_KEY
CLOUDINARY_API_SECRET
```
Son datos privados y **nunca** van en la app.

---

## 8. Resumen

| | |
|---|---|
| **Archivos nuevos** | 3 (storage de Cloudinary, config y Edge Function) |
| **Archivos modificados de código** | 2 (composition y repositorio) |
| **Casos de uso modificados** | 0 |
| **Pantallas modificadas** | 0 |
| **Reglas de negocio modificadas** | 0 |
| **Tests rotos** | 0 de 70 |

> **Conclusión:** Clean Architecture convirtió un cambio de proveedor de fotos en un cambio **localizado en la capa de infraestructura y en composition**. Las capas internas (domain y application) y la interfaz quedaron intactas, que es justamente el objetivo de separar el código en capas.
