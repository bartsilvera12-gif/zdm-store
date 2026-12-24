import "server-only";
import fs from "fs";
import os from "os";
import path from "path";
import { seed } from "./seed";
import type { Db } from "./types";

/**
 * Persistencia local en archivo JSON (data/db.json).
 * Es la capa de datos para desarrollo; toda la app accede a los datos
 * solo a través de readDb / mutate, para poder reemplazarla por
 * Supabase/PostgreSQL sin tocar páginas ni componentes.
 */
// En Vercel el disco del proyecto es de solo lectura: se usa el directorio temporal.
// Ahí los datos NO persisten entre despliegues ni instancias; para producción hay que conectar una base real.
export const DATA_DIR = process.env.VERCEL ? path.join(os.tmpdir(), "zdm-data") : path.join(process.cwd(), "data");
const FILE = path.join(DATA_DIR, "db.json");

export function readDb(): Db {
  if (!fs.existsSync(FILE)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(FILE, JSON.stringify(seed(), null, 2));
  }
  return JSON.parse(fs.readFileSync(FILE, "utf8")) as Db;
}

function writeDb(db: Db) {
  const tmp = FILE + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2));
  fs.renameSync(tmp, FILE);
}

/** Lee, aplica el cambio y guarda de forma atómica (proceso único). */
export function mutate<T>(fn: (db: Db) => T): T {
  const db = readDb();
  const result = fn(db);
  writeDb(db);
  return result;
}
