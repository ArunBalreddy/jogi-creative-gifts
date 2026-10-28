// Where the admin's data lives: Cloudinary in production; local .data/ files during development
// (so the admin can be tried without a Cloudinary account). Production without Cloudinary is read-only.
import { promises as fs } from "node:fs";
import path from "node:path";
import { cloudinaryConfig, readPrivateJson, readPublicJson, writePrivateJson, writePublicJson } from "./cloudinary";

export type StorageMode = "cloudinary" | "dev" | "none";

export function storageMode(): StorageMode {
  if (cloudinaryConfig()) return "cloudinary";
  return process.env.NODE_ENV === "production" ? "none" : "dev";
}

const DEV_DIR = path.join(process.cwd(), ".data");
const NOT_CONNECTED = "Storage isn't connected yet — add CLOUDINARY_URL in Vercel to enable saving.";

type Doc = "catalog" | "admin";
// catalog (products, categories, shop settings) is shown on the public site; admin (the password hash) is private.
const DOC_ID: Record<Doc, string> = {
  catalog: "jogi-gifts/catalog.json",
  admin: "jogi-gifts/admin.json",
};

export async function readDoc(doc: Doc, fresh = true): Promise<unknown | null> {
  const cfg = cloudinaryConfig();
  if (cfg) return doc === "admin" ? readPrivateJson(cfg, DOC_ID.admin) : readPublicJson(cfg, DOC_ID[doc], fresh);
  if (storageMode() === "dev") {
    try {
      return JSON.parse(await fs.readFile(path.join(DEV_DIR, `${doc}.json`), "utf8"));
    } catch {
      return null;
    }
  }
  return null;
}

export async function writeDoc(doc: Doc, data: unknown) {
  const json = JSON.stringify(data);
  const cfg = cloudinaryConfig();
  if (cfg) return doc === "admin" ? writePrivateJson(cfg, DOC_ID.admin, json) : writePublicJson(cfg, DOC_ID[doc], json);
  if (storageMode() === "dev") {
    await fs.mkdir(DEV_DIR, { recursive: true });
    return fs.writeFile(path.join(DEV_DIR, `${doc}.json`), json);
  }
  throw new Error(NOT_CONNECTED);
}
