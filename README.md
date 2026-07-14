# Shop 360 — Insumos Agropecuarios

E-commerce de catálogo para la **Plataforma Agropecuaria 360**. Los clientes arman su pedido y lo finalizan por WhatsApp. Incluye panel de administración con CRUD de productos.

## Stack

- **Next.js 16** (App Router) + **TypeScript** + **Tailwind v4**
- **shadcn/ui** para los componentes
- **SQLite** local vía **@libsql/client** (archivo `.db`, sin servicios externos)
- API Routes de Next para el CRUD
- Carrito con `localStorage` + checkout a WhatsApp

## Funcionalidades

- Catálogo de insumos agropecuarios con filtro por categoría
- Carrito persistente (localStorage) con variantes/presentaciones
- Checkout → arma el mensaje y abre WhatsApp
- Panel `/admin` con login: CRUD de productos + configuración del número de WhatsApp
- Responsive mobile-first, identidad visual de Agropecuaria 360 (verde + Space Grotesk)

## Desarrollo

```bash
npm install
npm run dev
# http://localhost:3000  · panel en /admin
```

La base SQLite se crea sola en `./data/shop.db` con productos de ejemplo (seed) en el primer arranque.

## Panel admin

- Ruta: `/admin`
- Usuario / contraseña por defecto: `admin` / `admin123` (cambiar con env `ADMIN_USER` / `ADMIN_PASS`)

## Variables de entorno

Ver `.env.example`. En producción (Coolify) el volumen persistente se monta en `/app/data`.

## Deploy (Coolify)

Build con el `Dockerfile` (output standalone). Montar un volumen persistente en `/app/data` para conservar la base SQLite entre deploys.

---

Hecho por **VanzaCode**.
