import "server-only";
import fs from "node:fs";
import path from "node:path";

/**
 * Minimal typing for Node's built-in SQLite (node:sqlite, Node 22.5+).
 * Loaded through process.getBuiltinModule so the bundler leaves it alone.
 */
interface Statement {
  get(...params: unknown[]): unknown;
  all(...params: unknown[]): unknown[];
  run(...params: unknown[]): { changes: number | bigint; lastInsertRowid: number | bigint };
}
interface Database {
  exec(sql: string): void;
  prepare(sql: string): Statement;
}
interface SqliteModule {
  DatabaseSync: new (file: string) => Database;
}

export interface UserRecord {
  id: number;
  name: string;
  email: string;
  businessName: string;
  planId: string | null;
  passwordHash: string;
  createdAt: string;
}

export interface SiteRecord {
  userId: number;
  slug: string;
  data: string; // JSON of SiteData
  published: number;
  updatedAt: string;
}

export type PublicUser = Omit<UserRecord, "passwordHash">;

const SCHEMA_VERSION = 4;
const globalForDb = globalThis as unknown as { mahallyDb?: Database; mahallySchema?: number };

function openDatabase(): Database {
  const getBuiltin = (process as unknown as {
    getBuiltinModule?: (id: string) => unknown;
  }).getBuiltinModule;
  if (!getBuiltin) {
    throw new Error("محلّي يحتاج Node.js 22.5 أو أحدث لتشغيل قاعدة البيانات.");
  }
  const { DatabaseSync } = getBuiltin("node:sqlite") as SqliteModule;

  const file = process.env.DATABASE_PATH || path.join(process.cwd(), "data", "mahally.db");
  fs.mkdirSync(path.dirname(file), { recursive: true });

  return new DatabaseSync(file);
}

function ensureSchema(db: Database) {
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS users (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      name          TEXT    NOT NULL,
      email         TEXT    NOT NULL UNIQUE COLLATE NOCASE,
      business_name TEXT    NOT NULL DEFAULT '',
      password_hash TEXT    NOT NULL,
      created_at    TEXT    NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS sites (
      user_id    INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      slug       TEXT    NOT NULL UNIQUE COLLATE NOCASE,
      data       TEXT    NOT NULL,
      published  INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT    NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS payments (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      plan_id     TEXT    NOT NULL,
      amount      INTEGER NOT NULL,
      file_name   TEXT    NOT NULL,
      mime        TEXT    NOT NULL,
      note        TEXT    NOT NULL DEFAULT '',
      status      TEXT    NOT NULL DEFAULT 'pending',
      admin_note  TEXT    NOT NULL DEFAULT '',
      created_at  TEXT    NOT NULL DEFAULT (datetime('now')),
      reviewed_at TEXT
    );
    CREATE INDEX IF NOT EXISTS payments_user ON payments(user_id);
    CREATE INDEX IF NOT EXISTS payments_status ON payments(status);
    CREATE TABLE IF NOT EXISTS media (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      file_name  TEXT    NOT NULL UNIQUE,
      created_at TEXT    NOT NULL DEFAULT (datetime('now'))
    );
  `);
  // migrations for databases created by earlier versions
  const columns = db.prepare("SELECT group_concat(name) AS names FROM pragma_table_info('users')").get() as { names: string };
  if (!columns.names.split(",").includes("plan_id")) {
    db.exec("ALTER TABLE users ADD COLUMN plan_id TEXT");
  }
}

export function db(): Database {
  if (!globalForDb.mahallyDb) globalForDb.mahallyDb = openDatabase();
  if (globalForDb.mahallySchema !== SCHEMA_VERSION) {
    ensureSchema(globalForDb.mahallyDb);
    globalForDb.mahallySchema = SCHEMA_VERSION;
  }
  return globalForDb.mahallyDb;
}

const SELECT_USER = `SELECT id, name, email, business_name AS businessName, plan_id AS planId,
  password_hash AS passwordHash, created_at AS createdAt FROM users`;

export function findUserByEmail(email: string): UserRecord | undefined {
  return db().prepare(`${SELECT_USER} WHERE email = ?`).get(email) as UserRecord | undefined;
}

export function findUserById(id: number): PublicUser | undefined {
  const user = db().prepare(`${SELECT_USER} WHERE id = ?`).get(id) as UserRecord | undefined;
  if (!user) return undefined;
  // never hand the hash to callers that only need a profile
  const { passwordHash: _omit, ...publicUser } = user;
  void _omit;
  return publicUser;
}

export function createUser(input: {
  name: string;
  email: string;
  businessName: string;
  passwordHash: string;
}): number {
  const result = db()
    .prepare("INSERT INTO users (name, email, business_name, password_hash) VALUES (?, ?, ?, ?)")
    .run(input.name, input.email, input.businessName, input.passwordHash);
  return Number(result.lastInsertRowid);
}

export function getPasswordHash(id: number): string | undefined {
  const row = db().prepare("SELECT password_hash AS h FROM users WHERE id = ?").get(id) as { h: string } | undefined;
  return row?.h;
}

export function updateUserProfile(id: number, name: string, businessName: string) {
  db().prepare("UPDATE users SET name = ?, business_name = ? WHERE id = ?").run(name, businessName, id);
}

export function updateUserPassword(id: number, passwordHash: string) {
  db().prepare("UPDATE users SET password_hash = ? WHERE id = ?").run(passwordHash, id);
}

export function updateUserPlan(id: number, planId: string | null) {
  db().prepare("UPDATE users SET plan_id = ? WHERE id = ?").run(planId, id);
}

const SELECT_SITE = `SELECT user_id AS userId, slug, data, published, updated_at AS updatedAt FROM sites`;

export function getSiteByUser(userId: number): SiteRecord | undefined {
  return db().prepare(`${SELECT_SITE} WHERE user_id = ?`).get(userId) as SiteRecord | undefined;
}

export function getSiteBySlug(slug: string): SiteRecord | undefined {
  return db().prepare(`${SELECT_SITE} WHERE slug = ?`).get(slug) as SiteRecord | undefined;
}

export function listPublishedSlugs(): { slug: string; updatedAt: string }[] {
  return db().prepare("SELECT slug, updated_at AS updatedAt FROM sites WHERE published = 1").all() as { slug: string; updatedAt: string }[];
}

export function upsertSite(userId: number, slug: string, data: string, published: boolean) {
  db()
    .prepare(
      `INSERT INTO sites (user_id, slug, data, published, updated_at) VALUES (?, ?, ?, ?, datetime('now'))
       ON CONFLICT(user_id) DO UPDATE SET slug = excluded.slug, data = excluded.data,
         published = excluded.published, updated_at = excluded.updated_at`,
    )
    .run(userId, slug, data, published ? 1 : 0);
}

export function setSitePublished(userId: number, published: boolean) {
  db().prepare("UPDATE sites SET published = ?, updated_at = datetime('now') WHERE user_id = ?").run(published ? 1 : 0, userId);
}

export type PaymentStatus = "pending" | "approved" | "rejected";

export interface PaymentRecord {
  id: number;
  userId: number;
  planId: string;
  amount: number;
  fileName: string;
  mime: string;
  note: string;
  status: PaymentStatus;
  adminNote: string;
  createdAt: string;
  reviewedAt: string | null;
}

export interface PaymentWithUser extends PaymentRecord {
  userName: string;
  userEmail: string;
  businessName: string;
}

const SELECT_PAYMENT = `SELECT p.id, p.user_id AS userId, p.plan_id AS planId, p.amount, p.file_name AS fileName,
  p.mime, p.note, p.status, p.admin_note AS adminNote, p.created_at AS createdAt, p.reviewed_at AS reviewedAt
  FROM payments p`;

export function createPayment(input: { userId: number; planId: string; amount: number; fileName: string; mime: string; note: string }): number {
  const r = db()
    .prepare("INSERT INTO payments (user_id, plan_id, amount, file_name, mime, note) VALUES (?, ?, ?, ?, ?, ?)")
    .run(input.userId, input.planId, input.amount, input.fileName, input.mime, input.note);
  return Number(r.lastInsertRowid);
}

export function listPaymentsForUser(userId: number): PaymentRecord[] {
  return db().prepare(`${SELECT_PAYMENT} WHERE p.user_id = ? ORDER BY p.id DESC`).all(userId) as PaymentRecord[];
}

export function countPendingForUser(userId: number): number {
  const r = db().prepare("SELECT count(*) AS n FROM payments WHERE user_id = ? AND status = 'pending'").get(userId) as { n: number };
  return r.n;
}

export function getPayment(id: number): PaymentRecord | undefined {
  return db().prepare(`${SELECT_PAYMENT} WHERE p.id = ?`).get(id) as PaymentRecord | undefined;
}

export function listAllPayments(status?: PaymentStatus): PaymentWithUser[] {
  const where = status ? "WHERE p.status = ?" : "";
  const sql = `${SELECT_PAYMENT.replace("FROM payments p", ", u.name AS userName, u.email AS userEmail, u.business_name AS businessName FROM payments p JOIN users u ON u.id = p.user_id")} ${where} ORDER BY CASE p.status WHEN 'pending' THEN 0 ELSE 1 END, p.id DESC LIMIT 200`;
  const stmt = db().prepare(sql);
  return (status ? stmt.all(status) : stmt.all()) as PaymentWithUser[];
}

export function countPendingPayments(): number {
  const r = db().prepare("SELECT count(*) AS n FROM payments WHERE status = 'pending'").get() as { n: number };
  return r.n;
}

export function reviewPaymentRecord(id: number, status: Exclude<PaymentStatus, "pending">, adminNote: string) {
  db()
    .prepare("UPDATE payments SET status = ?, admin_note = ?, reviewed_at = datetime('now') WHERE id = ?")
    .run(status, adminNote, id);
}

export function addMedia(userId: number, fileName: string) {
  db().prepare("INSERT INTO media (user_id, file_name) VALUES (?, ?)").run(userId, fileName);
}

export function countMediaForUser(userId: number): number {
  const r = db().prepare("SELECT count(*) AS n FROM media WHERE user_id = ?").get(userId) as { n: number };
  return r.n;
}

export interface CustomerRow {
  id: number;
  name: string;
  email: string;
  businessName: string;
  planId: string | null;
  createdAt: string;
  slug: string | null;
  published: number | null;
  paymentStatus: PaymentStatus | null;
}

/** Every account with its site and newest payment, newest accounts first. */
export function listCustomers(): CustomerRow[] {
  return db()
    .prepare(
      `SELECT u.id, u.name, u.email, u.business_name AS businessName, u.plan_id AS planId, u.created_at AS createdAt,
              s.slug, s.published,
              (SELECT p.status FROM payments p WHERE p.user_id = u.id ORDER BY p.id DESC LIMIT 1) AS paymentStatus
         FROM users u LEFT JOIN sites s ON s.user_id = u.id
        ORDER BY u.id DESC LIMIT 500`,
    )
    .all() as CustomerRow[];
}

export function adminStats() {
  return db()
    .prepare(
      `SELECT (SELECT count(*) FROM users) AS users,
              (SELECT count(*) FROM sites WHERE published = 1) AS published,
              (SELECT count(*) FROM payments WHERE status = 'pending') AS pending,
              (SELECT coalesce(sum(amount), 0) FROM payments WHERE status = 'approved') AS approvedTotal`,
    )
    .get() as { users: number; published: number; pending: number; approvedTotal: number };
}
