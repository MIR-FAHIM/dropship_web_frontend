/**
 * Makes a photo small enough to upload before it leaves the browser.
 *
 * The API server accepts files up to 2 MB (PHP upload_max_filesize), but phone photos are
 * often 3-8 MB. Images are resized (longest side 1600 px) and re-saved as JPEG, or WEBP for
 * PNGs so logo transparency is kept, until they fit under the target size.
 *
 * Returns the original file when it is already small enough or can't be decoded by the
 * browser; the caller still checks the final size.
 */

export const UPLOAD_LIMIT_BYTES = 2 * 1024 * 1024; // the server's upload limit
const TARGET_BYTES = 1.5 * 1024 * 1024; // stay safely under it
const MAX_SIDE = 1600;

function loadImage(file) {
  if (typeof createImageBitmap === "function") {
    return createImageBitmap(file, { imageOrientation: "from-image" }).catch(() => loadWithElement(file));
  }
  return loadWithElement(file);
}

function loadWithElement(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("decode failed")); };
    img.src = url;
  });
}

function toBlob(canvas, type, quality) {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
}

export async function shrinkImage(file, { targetBytes = TARGET_BYTES, maxSide = MAX_SIDE } = {}) {
  if (!file || !file.type?.startsWith("image/")) return file;
  if (file.size <= targetBytes) return file;

  let image;
  try {
    image = await loadImage(file);
  } catch {
    return file; // the browser can't read it (e.g. HEIC on some browsers): let the size check decide
  }

  const keepTransparency = file.type === "image/png" || file.type === "image/webp";
  const type = keepTransparency ? "image/webp" : "image/jpeg";
  const ext = keepTransparency ? "webp" : "jpg";
  let side = maxSide;
  let best = null;

  // Lower the quality first, then the size, until it fits.
  for (let attempt = 0; attempt < 6; attempt += 1) {
    const scale = Math.min(1, side / Math.max(image.width, image.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    const ctx = canvas.getContext("2d");
    if (!keepTransparency) {
      ctx.fillStyle = "#ffffff"; // JPEG has no transparency
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);

    for (const quality of [0.85, 0.75, 0.65]) {
      const blob = await toBlob(canvas, type, quality);
      if (!blob) continue;
      if (!best || blob.size < best.size) best = blob;
      if (blob.size <= targetBytes) {
        image.close?.();
        return new File([blob], file.name.replace(/\.[^.]+$/, "") + `.${ext}`, { type, lastModified: Date.now() });
      }
    }
    side = Math.round(side * 0.75);
  }

  image.close?.();
  return best && best.size < file.size
    ? new File([best], file.name.replace(/\.[^.]+$/, "") + `.${ext}`, { type, lastModified: Date.now() })
    : file;
}
