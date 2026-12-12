import "server-only";
import fs from "node:fs";
import path from "node:path";
import { createClient, type Client, type InValue } from "@libsql/client";

/*
 * Database: libSQL (SQLite-compatible).
 * - Online (Vercel): Turso, via TURSO_DATABASE_URL + TURSO_AUTH_TOKEN.
 * - Locally: a plain SQLite file at ./data/mahally.db (or DATABASE_PATH).
 */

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

const SCHEMA = `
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
`;

const globalForDb = globalThis as unknown as { mahallyClient?: Client; mahallyReady?: Promise<void> };

function makeClient(): Client {
  const remote = process.env.TURSO_DATABASE_URL;
  if (remote) return createClient({ url: remote, authToken: process.env.TURSO_AUTH_TOKEN });
  const file = process.env.DATABASE_PATH || path.join(process.cwd(), "data", "mahally.db");
  fs.mkdirSync(path.dirname(file), { recursive: true });
  return createClient({ url: `file:${file.replace(/\\/g, "/")}` });
}

async function ensureSchema(client: Client) {
  await client.executeMultiple(SCHEMA);
  // migration for databases created before plans existed
  const cols = await client.execute("SELECT name FROM pragma_table_info('users')");
  if (!cols.rows.some((r) => r.name === "plan_id")) {
    await client.execute("ALTER TABLE users ADD COLUMN plan_id TEXT");
  }
}

async function client(): Promise<Client> {
  if (!globalForDb.mahallyClient) globalForDb.mahallyClient = makeClient();
  if (!globalForDb.mahallyReady) {
    globalForDb.mahallyReady = ensureSchema(globalForDb.mahallyClient).catch((err) => {
      globalForDb.mahallyReady = undefined; // retry on next request
      throw err;
    });
  }
  await globalForDb.mahallyReady;
  return globalForDb.mahallyClient;
}

type Row = Record<string, unknown>;

async function all<T>(sql: string, args: InValue[] = []): Promise<T[]> {
  const rs = await (await client()).execute({ sql, args });
  return rs.rows.map((row) => {
    const obj: Row = {};
    rs.columns.forEach((c, i) => {
      const v = row[i];
      obj[c] = typeof v === "bigint" ? Number(v) : v;
    });
    return obj as T;
  });
}

async function one<T>(sql: string, args: InValue[] = []): Promise<T | undefined> {
  return (await all<T>(sql, args))[0];
}

async function run(sql: string, args: InValue[] = []): Promise<number> {
  const rs = await (await client()).execute({ sql, args });
  return Number(rs.lastInsertRowid ?? 0);
}

/* ---------------- users ---------------- */

const SELECT_USER = `SELECT id, name, email, business_name AS businessName, plan_id AS planId,
  password_hash AS passwordHash, created_at AS createdAt FROM users`;

export function findUserByEmail(email: string) {
  return one<UserRecord>(`${SELECT_USER} WHERE email = ?`, [email]);
}

export async function findUserById(id: number): Promise<PublicUser | undefined> {
  const user = await one<UserRecord>(`${SELECT_USER} WHERE id = ?`, [id]);
  if (!user) return undefined;
  // never hand the hash to callers that only need a profile
  const { passwordHash: _omit, ...publicUser } = user;
  void _omit;
  return publicUser;
}

export function createUser(input: { name: string; email: string; businessName: string; passwordHash: string }) {
  return run("INSERT INTO users (name, email, business_name, password_hash) VALUES (?, ?, ?, ?)", [
    input.name,
    input.email,
    input.businessName,
    input.passwordHash,
  ]);
}

export async function getPasswordHash(id: number): Promise<string | undefined> {
  return (await one<{ h: string }>("SELECT password_hash AS h FROM users WHERE id = ?", [id]))?.h;
}

export async function updateUserProfile(id: number, name: string, businessName: string) {
  await run("UPDATE users SET name = ?, business_name = ? WHERE id = ?", [name, businessName, id]);
}

export async function updateUserPassword(id: number, passwordHash: string) {
  await run("UPDATE users SET password_hash = ? WHERE id = ?", [passwordHash, id]);
}

export async function updateUserPlan(id: number, planId: string | null) {
  await run("UPDATE users SET plan_id = ? WHERE id = ?", [planId, id]);
}

/* ---------------- sites ---------------- */

const SELECT_SITE = `SELECT user_id AS userId, slug, data, published, updated_at AS updatedAt FROM sites`;

export function getSiteByUser(userId: number) {
  return one<SiteRecord>(`${SELECT_SITE} WHERE user_id = ?`, [userId]);
}

export function getSiteBySlug(slug: string) {
  return one<SiteRecord>(`${SELECT_SITE} WHERE slug = ?`, [slug]);
}

export function listPublishedSlugs() {
  return all<{ slug: string; updatedAt: string }>("SELECT slug, updated_at AS updatedAt FROM sites WHERE published = 1");
}

export async function upsertSite(userId: number, slug: string, data: string, published: boolean) {
  await run(
    `INSERT INTO sites (user_id, slug, data, published, updated_at) VALUES (?, ?, ?, ?, datetime('now'))
     ON CONFLICT(user_id) DO UPDATE SET slug = excluded.slug, data = excluded.data,
       published = excluded.published, updated_at = excluded.updated_at`,
    [userId, slug, data, published ? 1 : 0],
  );
}

export async function setSitePublished(userId: number, published: boolean) {
  await run("UPDATE sites SET published = ?, updated_at = datetime('now') WHERE user_id = ?", [published ? 1 : 0, userId]);
}

/* ---------------- payments ---------------- */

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

const PAYMENT_COLUMNS = `p.id, p.user_id AS userId, p.plan_id AS planId, p.amount, p.file_name AS fileName,
  p.mime, p.note, p.status, p.admin_note AS adminNote, p.created_at AS createdAt, p.reviewed_at AS reviewedAt`;

export function createPayment(input: { userId: number; planId: string; amount: number; fileName: string; mime: string; note: string }) {
  return run("INSERT INTO payments (user_id, plan_id, amount, file_name, mime, note) VALUES (?, ?, ?, ?, ?, ?)", [
    input.userId,
    input.planId,
    input.amount,
    input.fileName,
    input.mime,
    input.note,
  ]);
}

export function listPaymentsForUser(userId: number) {
  return all<PaymentRecord>(`SELECT ${PAYMENT_COLUMNS} FROM payments p WHERE p.user_id = ? ORDER BY p.id DESC`, [userId]);
}

export async function countPendingForUser(userId: number): Promise<number> {
  return (await one<{ n: number }>("SELECT count(*) AS n FROM payments WHERE user_id = ? AND status = 'pending'", [userId]))?.n ?? 0;
}

export function getPayment(id: number) {
  return one<PaymentRecord>(`SELECT ${PAYMENT_COLUMNS} FROM payments p WHERE p.id = ?`, [id]);
}

export function listAllPayments(status?: PaymentStatus) {
  const where = status ? "WHERE p.status = ?" : "";
  return all<PaymentWithUser>(
    `SELECT ${PAYMENT_COLUMNS}, u.name AS userName, u.email AS userEmail, u.business_name AS businessName
       FROM payments p JOIN users u ON u.id = p.user_id ${where}
      ORDER BY CASE p.status WHEN 'pending' THEN 0 ELSE 1 END, p.id DESC LIMIT 200`,
    status ? [status] : [],
  );
}

export async function countPendingPayments(): Promise<number> {
  return (await one<{ n: number }>("SELECT count(*) AS n FROM payments WHERE status = 'pending'"))?.n ?? 0;
}

export async function reviewPaymentRecord(id: number, status: Exclude<PaymentStatus, "pending">, adminNote: string) {
  await run("UPDATE payments SET status = ?, admin_note = ?, reviewed_at = datetime('now') WHERE id = ?", [status, adminNote, id]);
}

/* ---------------- media ---------------- */

export async function addMedia(userId: number, fileName: string) {
  await run("INSERT INTO media (user_id, file_name) VALUES (?, ?)", [userId, fileName]);
}

export async function countMediaForUser(userId: number): Promise<number> {
  return (await one<{ n: number }>("SELECT count(*) AS n FROM media WHERE user_id = ?", [userId]))?.n ?? 0;
}

/* ---------------- admin ---------------- */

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
export function listCustomers() {
  return all<CustomerRow>(
    `SELECT u.id, u.name, u.email, u.business_name AS businessName, u.plan_id AS planId, u.created_at AS createdAt,
            s.slug, s.published,
            (SELECT p.status FROM payments p WHERE p.user_id = u.id ORDER BY p.id DESC LIMIT 1) AS paymentStatus
       FROM users u LEFT JOIN sites s ON s.user_id = u.id
      ORDER BY u.id DESC LIMIT 500`,
  );
}

export async function adminStats() {
  return (
    (await one<{ users: number; published: number; pending: number; approvedTotal: number }>(
      `SELECT (SELECT count(*) FROM users) AS users,
              (SELECT count(*) FROM sites WHERE published = 1) AS published,
              (SELECT count(*) FROM payments WHERE status = 'pending') AS pending,
              (SELECT coalesce(sum(amount), 0) FROM payments WHERE status = 'approved') AS approvedTotal`,
    )) ?? { users: 0, published: 0, pending: 0, approvedTotal: 0 }
  );
}
