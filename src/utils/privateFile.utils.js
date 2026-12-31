import { baseUrl } from "../../config";
import { getFromLocalstorage } from "./localstorage.utils";
import { UPLOAD_LIMIT_BYTES, shrinkImage } from "./shrinkImage.utils";

/** NID papers and payment slips have no public address: they are read with the login of the person who looks. */
export async function readPrivateFile(path) {
  const res = await fetch(`${baseUrl}/api${path}`, { headers: { Authorization: `Bearer ${getFromLocalstorage("token")}` } });
  if (!res.ok) throw new Error("not readable");
  return res.blob();
}

export const FILE_TYPES = "image/jpeg,image/png,image/webp,application/pdf";

/** A photo made small enough for the server. null: still too large (a PDF can not be made smaller here). */
export async function readyToUpload(file, { imageBytes = 1.1 * 1024 * 1024, limit = UPLOAD_LIMIT_BYTES } = {}) {
  const ready = await shrinkImage(file, { targetBytes: imageBytes });
  return ready.size > limit ? null : ready;
}
