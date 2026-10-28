// Browser-side photo prep + upload for the admin. Photos are resized and re-encoded here, which also
// strips EXIF/GPS before anything leaves the phone.
import { uploadTicketAction, type UploadTicket } from "@/app/admin/actions";

const MAX_EDGE = 1600;

async function preparePhoto(file: File): Promise<Blob> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    const heic = /hei[cf]/i.test(file.type + file.name);
    throw new Error(heic ? "HEIC photos only open in Safari — use Safari or send the photo as JPEG." : "This browser can't read that image. Try JPEG or PNG.");
  }
  try {
    const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#ffffff"; // behind any transparency (PNG cut-outs)
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    return await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Couldn't process the photo."))), "image/jpeg", 0.86),
    );
  } finally {
    bitmap.close();
  }
}

function post(url: string, body: FormData, onProgress: (p: number) => void): Promise<Record<string, unknown>> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", url);
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(e.loaded / e.total);
    xhr.onload = () => {
      let data: Record<string, unknown> = {};
      try {
        data = JSON.parse(xhr.responseText);
      } catch {}
      if (xhr.status >= 200 && xhr.status < 300) return resolve(data);
      const err = data.error as { message?: string } | string | undefined;
      reject(new Error((typeof err === "string" ? err : err?.message) || `Upload failed (${xhr.status}).`));
    };
    xhr.onerror = () => reject(new Error("Network problem during upload — check the connection and try again."));
    xhr.send(body);
  });
}

/** Resizes and uploads one photo; returns its public URL. */
export async function uploadPhoto(file: File, onProgress: (p: number) => void = () => {}): Promise<string> {
  const ticket: UploadTicket = await uploadTicketAction();
  if (ticket.mode === "none") throw new Error(ticket.error);
  const blob = await preparePhoto(file);
  const body = new FormData();
  body.set("file", blob, "photo.jpg");
  if (ticket.mode === "cloudinary") {
    body.set("api_key", ticket.apiKey);
    body.set("timestamp", String(ticket.timestamp));
    body.set("folder", ticket.folder);
    body.set("signature", ticket.signature);
    const r = await post(`https://api.cloudinary.com/v1_1/${ticket.cloud}/image/upload`, body, onProgress);
    return String(r.secure_url);
  }
  body.set("folder", "products");
  const r = await post("/api/admin/dev-upload", body, onProgress);
  return String(r.secure_url);
}
