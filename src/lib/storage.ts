import "server-only";
import fs from "node:fs/promises";
import path from "node:path";
import { get, put } from "@vercel/blob";

/*
 * File storage for uploaded images.
 * - Online (Vercel): Vercel Blob, when BLOB_READ_WRITE_TOKEN is set. Files are stored
 *   as private blobs and always served through our own routes, so receipts stay private.
 *   If your Blob store was created as "public", set BLOB_ACCESS=public.
 * - Locally: ./data/uploads/<kind>/ (or UPLOADS_PATH).
 */
export type StorageKind = "receipts" | "media";

const blobEnabled = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN);
const access = () => (process.env.BLOB_ACCESS === "public" ? "public" : "private") as "public" | "private";
const localDir = (kind: StorageKind) =>
  path.join(process.env.UPLOADS_PATH || path.join(process.cwd(), "data", "uploads"), kind);

export async function saveFile(kind: StorageKind, name: string, bytes: Uint8Array, contentType: string) {
  if (blobEnabled()) {
    await put(`${kind}/${name}`, Buffer.from(bytes), {
      access: access(),
      contentType,
      addRandomSuffix: false,
      allowOverwrite: false,
    });
    return;
  }
  await fs.mkdir(localDir(kind), { recursive: true });
  await fs.writeFile(path.join(localDir(kind), name), bytes, { flag: "wx" });
}

export async function readFile(kind: StorageKind, name: string): Promise<Uint8Array | null> {
  if (blobEnabled()) {
    try {
      const res = await get(`${kind}/${name}`, { access: access() });
      if (!res || res.statusCode !== 200) return null;
      return new Uint8Array(await new Response(res.stream).arrayBuffer());
    } catch {
      return null;
    }
  }
  try {
    return new Uint8Array(await fs.readFile(path.join(localDir(kind), name)));
  } catch {
    return null;
  }
}
