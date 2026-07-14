import { createClient, type Client } from "@libsql/client";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import type { Product } from "./types";

// Ubicación del archivo SQLite. En producción se monta un volumen en /app/data.
const DB_FILE = process.env.DB_PATH || "./data/shop.db";

let _db: Client | null = null;
let _ready: Promise<void> | null = null;

function client(): Client {
  if (_db) return _db;
  try {
    mkdirSync(dirname(DB_FILE), { recursive: true });
  } catch {
    /* dir ya existe */
  }
  _db = createClient({ url: `file:${DB_FILE}` });
  return _db;
}

async function init(): Promise<void> {
  const db = client();
  await db.execute(`
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      price REAL NOT NULL DEFAULT 0,
      category TEXT NOT NULL DEFAULT '',
      image TEXT NOT NULL DEFAULT '',
      variants TEXT NOT NULL DEFAULT '[]',
      available INTEGER NOT NULL DEFAULT 1,
      featured INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    )
  `);
  await db.execute(`
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL DEFAULT ''
    )
  `);

  // Seed de settings
  await db.execute({
    sql: `INSERT OR IGNORE INTO settings (key, value) VALUES ('wa_number', ?)`,
    args: [process.env.DEFAULT_WA || "5493515929043"],
  });
  await db.execute({
    sql: `INSERT OR IGNORE INTO settings (key, value) VALUES ('store_name', ?)`,
    args: ["Shop 360 Agropecuaria"],
  });

  // Seed de productos (solo si está vacío)
  const count = await db.execute(`SELECT COUNT(*) AS n FROM products`);
  if (Number(count.rows[0].n) === 0) {
    for (const p of SEED) {
      await db.execute({
        sql: `INSERT INTO products (name, description, price, category, image, variants, available, featured)
              VALUES (?, ?, ?, ?, ?, ?, 1, ?)`,
        args: [
          p.name,
          p.description,
          p.price,
          p.category,
          p.image,
          JSON.stringify(p.variants),
          p.featured ? 1 : 0,
        ],
      });
    }
  }
}

export async function ready(): Promise<Client> {
  if (!_ready) _ready = init();
  await _ready;
  return client();
}

type Row = Record<string, unknown>;

export function rowToProduct(r: Row): Product {
  let variants: string[] = [];
  try {
    variants = JSON.parse(String(r.variants ?? "[]"));
  } catch {
    variants = [];
  }
  return {
    id: Number(r.id),
    name: String(r.name),
    description: String(r.description ?? ""),
    price: Number(r.price),
    category: String(r.category ?? ""),
    image: String(r.image ?? ""),
    variants,
    available: Number(r.available) === 1,
    featured: Number(r.featured) === 1,
    created_at: String(r.created_at ?? ""),
  };
}

export async function getProducts(): Promise<Product[]> {
  const db = await ready();
  const res = await db.execute(
    `SELECT * FROM products ORDER BY featured DESC, id DESC`
  );
  return res.rows.map((r) => rowToProduct(r as Row));
}

export async function getProduct(id: number): Promise<Product | null> {
  const db = await ready();
  const res = await db.execute({
    sql: `SELECT * FROM products WHERE id = ?`,
    args: [id],
  });
  return res.rows.length ? rowToProduct(res.rows[0] as Row) : null;
}

export interface ProductInput {
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  variants: string[];
  available: boolean;
  featured: boolean;
}

export async function createProduct(p: ProductInput): Promise<Product> {
  const db = await ready();
  const res = await db.execute({
    sql: `INSERT INTO products (name, description, price, category, image, variants, available, featured)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?) RETURNING *`,
    args: [
      p.name,
      p.description,
      p.price,
      p.category,
      p.image,
      JSON.stringify(p.variants),
      p.available ? 1 : 0,
      p.featured ? 1 : 0,
    ],
  });
  return rowToProduct(res.rows[0] as Row);
}

export async function updateProduct(
  id: number,
  p: ProductInput
): Promise<Product | null> {
  const db = await ready();
  const res = await db.execute({
    sql: `UPDATE products SET name=?, description=?, price=?, category=?, image=?, variants=?, available=?, featured=?
          WHERE id=? RETURNING *`,
    args: [
      p.name,
      p.description,
      p.price,
      p.category,
      p.image,
      JSON.stringify(p.variants),
      p.available ? 1 : 0,
      p.featured ? 1 : 0,
      id,
    ],
  });
  return res.rows.length ? rowToProduct(res.rows[0] as Row) : null;
}

export async function deleteProduct(id: number): Promise<boolean> {
  const db = await ready();
  const res = await db.execute({
    sql: `DELETE FROM products WHERE id = ?`,
    args: [id],
  });
  return res.rowsAffected > 0;
}

export async function getSetting(key: string): Promise<string | null> {
  const db = await ready();
  const res = await db.execute({
    sql: `SELECT value FROM settings WHERE key = ?`,
    args: [key],
  });
  return res.rows.length ? String(res.rows[0].value) : null;
}

export async function setSetting(key: string, value: string): Promise<void> {
  const db = await ready();
  await db.execute({
    sql: `INSERT INTO settings (key, value) VALUES (?, ?)
          ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
    args: [key, value],
  });
}

// ---------------------------------------------------------------------------
//  Seed inicial — insumos agropecuarios de ejemplo
// ---------------------------------------------------------------------------
const SEED: Array<Omit<ProductInput, "available">> = [
  {
    name: "Semilla de Soja RR — Bolsa 40kg",
    description:
      "Semilla de soja tolerante a glifosato, alto poder germinativo y pureza certificada. Ideal para siembra de primera.",
    price: 95000,
    category: "Semillas",
    image: "/products/p1.jpg",
    variants: ["Bolsa 40kg", "Big bag 1000kg"],
    featured: true,
  },
  {
    name: "Semilla de Maíz Híbrido — Bolsa 80.000 semillas",
    description:
      "Híbrido de maíz de alto rendimiento y buena sanidad de planta. Excelente estabilidad en distintos ambientes.",
    price: 210000,
    category: "Semillas",
    image: "/products/p2.jpg",
    variants: ["80.000 semillas"],
    featured: true,
  },
  {
    name: "Fertilizante Urea Granulada 46%",
    description:
      "Fuente nitrogenada de alta concentración (46% N) para fertilización de cultivos extensivos. Grano uniforme.",
    price: 68000,
    category: "Fertilizantes",
    image: "/products/p3.jpg",
    variants: ["Bolsa 25kg", "Bolsa 50kg", "Big bag 500kg"],
    featured: false,
  },
  {
    name: "Fosfato Diamónico (DAP)",
    description:
      "Fertilizante fosfatado y nitrogenado para arranque de cultivos. Mejora el desarrollo radicular inicial.",
    price: 82000,
    category: "Fertilizantes",
    image: "/products/p4.jpg",
    variants: ["Bolsa 50kg", "Big bag 500kg"],
    featured: false,
  },
  {
    name: "Herbicida Glifosato 48%",
    description:
      "Herbicida sistémico no selectivo para control total de malezas en barbecho. Formulación concentrada.",
    price: 45000,
    category: "Agroquímicos",
    image: "/products/p5.jpg",
    variants: ["Bidón 5L", "Bidón 20L"],
    featured: true,
  },
  {
    name: "Alambre de Púas — Rollo 500m",
    description:
      "Alambre de púas galvanizado para alambrados perimetrales. Alta resistencia y durabilidad a la intemperie.",
    price: 58000,
    category: "Ganadería",
    image: "/products/p6.jpg",
    variants: ["Rollo 500m"],
    featured: false,
  },
  {
    name: "Bebedero Australiano Galvanizado",
    description:
      "Bebedero australiano de chapa galvanizada para hacienda. Gran capacidad y llenado por flotante.",
    price: 320000,
    category: "Ganadería",
    image: "/products/p7.jpg",
    variants: ['Ø 3m', 'Ø 5m'],
    featured: false,
  },
  {
    name: "Pala de Punta Reforzada",
    description:
      "Pala de punta con hoja de acero templado y cabo de madera dura. Herramienta esencial para el trabajo diario.",
    price: 24000,
    category: "Herramientas",
    image: "/products/p8.jpg",
    variants: ["Cabo largo", "Cabo corto"],
    featured: false,
  },
  {
    name: "Guantes de Trabajo de Cuero (par)",
    description:
      "Guantes de cuero vacuno con refuerzo en palma. Protección y confort para tareas rurales.",
    price: 9000,
    category: "Herramientas",
    image: "/products/p9.jpg",
    variants: ["Talle M", "Talle L", "Talle XL"],
    featured: false,
  },
  {
    name: "Cinta de Riego por Goteo — Rollo 1000m",
    description:
      "Cinta de riego por goteo para cultivos intensivos y huerta. Goteros integrados, distribución uniforme del agua.",
    price: 76000,
    category: "Riego",
    image: "/products/p10.jpg",
    variants: ["Gotero 10cm", "Gotero 20cm", "Gotero 30cm"],
    featured: true,
  },
  {
    name: "Sal Mineral para Ganado — Bolsa 25kg",
    description:
      "Suplemento mineral para bovinos. Aporta calcio, fósforo y oligoelementos para una hacienda sana.",
    price: 18000,
    category: "Ganadería",
    image: "/products/p11.jpg",
    variants: ["Bolsa 25kg"],
    featured: false,
  },
  {
    name: "Mochila Pulverizadora 20L",
    description:
      "Mochila pulverizadora manual de 20 litros con lanza y correas acolchadas. Ideal para aplicaciones puntuales.",
    price: 42000,
    category: "Herramientas",
    image: "/products/p12.jpg",
    variants: ["20L manual"],
    featured: false,
  },
];
