# SacorWare

Tienda en línea para distribuidores oficiales de **Rena Ware** en Costa Rica. Permite a los clientes explorar el catálogo, chatear con una asesora virtual y hacer pedidos directamente por WhatsApp.

## Funcionalidades

- **Catálogo de productos** — grid con filtros por categoría y búsqueda en tiempo real
- **Productos destacados** — sección especial en el inicio para ofertas o productos clave
- **Ofertas por tiempo limitado** — campo `availableUntil` muestra cuenta regresiva por fecha
- **Modal de vista previa** — al tocar un producto aparece un overlay sin salir de la tienda
- **Pedido por WhatsApp** — formulario con datos del cliente genera un mensaje pre-llenado; incluye la imagen del producto (Cloudinary URL) y solicita foto de cédula
- **Sara (chatbot IA)** — asesora virtual que recomienda productos y muestra tarjetas clicables
- **Panel de administración** — gestión de productos y categorías con subida de imágenes

## Stack

| Capa | Tecnología |
|---|---|
| Framework | Next.js 16 (App Router, Turbopack) |
| Base de datos | Firebase Firestore |
| Imágenes | Cloudinary |
| IA (chatbot) | Groq — `llama-3.1-8b-instant` |
| Estilos | Tailwind CSS v4 |
| Deploy | Vercel |

## Estructura

```
app/
  page.tsx              # Tienda pública
  login/                # Autenticación del administrador
  admin/                # Panel de administración (productos, categorías)
  productos/[id]/       # Página de detalle de producto
  api/
    chat/               # Endpoint del chatbot Sara
    productos/          # CRUD de productos + subida de imágenes

components/
  StoreFront.tsx        # Shell de la tienda (filtros, búsqueda)
  ProductCard.tsx       # Tarjeta de producto
  ProductModal.tsx      # Modal de preview + formulario de pedido
  SaraChat.tsx          # Widget flotante del chatbot

lib/
  firebase.ts           # SDK cliente de Firebase
  firebase-admin.ts     # SDK admin de Firebase (server-side)
  claude.ts             # Cliente Groq + prompt de Sara

scripts/
  seed-renaware.ts      # Scraper del catálogo de renaware.com → Firestore
```

## Variables de entorno

Crea un archivo `.env.local` en la raíz con las siguientes variables:

```env
# Firebase (cliente)
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=

# Firebase Admin (service account)
FIREBASE_PROJECT_ID=
FIREBASE_CLIENT_EMAIL=
FIREBASE_PRIVATE_KEY=

# Groq
GROQ_API_KEY=

# Cloudinary
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

# Admin
ADMIN_EMAIL=
```

## Desarrollo local

```bash
npm install
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000).

El panel de administración está en `/admin` — requiere login con el correo definido en `ADMIN_EMAIL`.

## Poblar el catálogo

Para importar productos desde renaware.com directamente a Firestore:

```bash
npx tsx scripts/seed-renaware.ts
```

## Deploy

El proyecto está configurado para Vercel. Agrega todas las variables de entorno en el dashboard de Vercel antes de hacer deploy.
