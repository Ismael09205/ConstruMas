# ConstruMas — marketplace RemanenteObra

Compraventa de materiales sobrantes de construcción (Expo SDK 57 + Supabase).

- **Vendedor (`vendor`)**: publica, edita, pausa, marca como vendida o elimina sus publicaciones (1–2 fotos).
- **Comprador (`customer`)**: explora, busca por título, filtra por categoría y chatea con el vendedor.
- El rol se elige al registrarse y no se puede cambiar.

## Puesta en marcha

```bash
npm install
cp .env.example .env.local   # URL y clave *publicable* del proyecto Supabase
npx expo start
```

Comandos de verificación:

```bash
npm test             # Jest (dominio, casos de uso, mapeadores, presentación)
npx tsc --noEmit     # tipos
npx expo lint        # lint
npx expo-doctor      # dependencias y configuración
```

`expo-image-picker`, `expo-image-manipulator` y `expo-sqlite` vienen incluidos en Expo Go. Si agregas una librería nativa que no lo esté, necesitarás un development build.

## Arquitectura

Cada funcionalidad (`auth`, `listings`, `chat`) es un corte vertical con capas cuyas dependencias apuntan hacia dentro:

```
src/
  app/                    Rutas de Expo Router (archivos delgados que solo montan pantallas)
  composition/            Raíz de composición: único lugar que elige las implementaciones
  features/<feature>/
    domain/               Entidades y reglas puras (sin React, Expo ni Supabase)
    application/          Casos de uso + puertos (interfaces) que necesitan
    infrastructure/       Adaptadores de Supabase que implementan los puertos + mapeadores
    presentation/         Pantallas, hooks y textos en español
  shared/                 IDs tipados, cliente Supabase, tema y componentes UI
supabase/migrations/      Esquema, RLS, Realtime y bucket de Storage
```

Convenciones:

- Las pantallas obtienen los servicios con `useServices()` (contexto), nunca del SDK de Supabase ni de la raíz de composición.
- Las operaciones con reglas pasan por un caso de uso (`PublishListing`, `EditListing`, `DeleteListing`, `StartConversation`, `SendMessage`, `SignUp`). Las lecturas simples y las escrituras de un solo paso que ya protege la base de datos con RLS (por ejemplo, cambiar el estado) usan el puerto directamente.
- Las reglas que decide Supabase (formato del correo, fortaleza de la contraseña) no se duplican en el dominio; sus errores se traducen en `auth-failure-mapper.ts`.
- Los textos visibles viven en `presentation/*-messages.ts` y `labels.ts`; el dominio solo expone códigos.

## Diseño y animación

- Tokens en `src/shared/presentation/theme.ts` (paleta de `Design.md`, tipografía Manrope cargada con `useFonts`).
- Componentes base en `src/shared/presentation/components/` (`AppText`, `AppButton`, `TextField`, `TabStrip`, `Icon`, `BrandLottie`…).
- Animaciones Lottie propias en `assets/lottie/`, generadas por código: edita `scripts/lottie/generate.mjs` y ejecuta `node scripts/lottie/generate.mjs`.
- Reanimated en las microinteracciones (botones, campos con error, paralaje del detalle, mensajes en vivo). Ambas respetan "reducir movimiento".
- Teclado: los formularios usan `KeyboardAwareForm` y el chat usa `KeyboardAvoidingView` con la altura del header. No se usa `react-native-keyboard-controller` para mantener compatibilidad con Expo Go.

## Seguridad (Supabase)

- RLS en todas las tablas, con `GRANT` explícitos (las tablas nuevas ya no se exponen por defecto en la Data API).
- `profiles.role` se copia una sola vez al registrarse (trigger) y no tiene permiso de `UPDATE`. La autorización nunca lee `user_metadata`.
- Solo los vendedores crean publicaciones y solo el dueño las edita o borra. Solo un comprador inicia un chat, y solo sobre una publicación activa.
- Solo los participantes leen y escriben los mensajes. Realtime aplica la misma RLS a cada suscriptor.
- Las fotos van al bucket público `listing-photos` (solo JPEG, máximo 2 MB). Cada vendedor solo escribe en `<su-uid>/`. La app reduce cada foto a 1280 px antes de subirla.
- En la app solo va la clave publicable (`.env.local`, ignorado por git).

Después de cambiar el esquema, regenera `src/shared/infrastructure/supabase/database.types.ts`.
