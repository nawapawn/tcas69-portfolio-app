const maximumImageEdge = 1600;
const webpQuality = 0.82;

export const acceptedImageTypes = ["image/jpeg", "image/png", "image/gif", "image/webp"];

function readDataUrl(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

export async function preparePortfolioImage(file: File): Promise<string> {
  if (!acceptedImageTypes.includes(file.type)) {
    throw new Error("Unsupported image format");
  }

  const bitmap = await createImageBitmap(file);
  try {
    // Preserve formats that can contain animation.
    if (file.type === "image/gif" || file.type === "image/webp") {
      return await readDataUrl(file);
    }

    const scale = Math.min(1, maximumImageEdge / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext("2d");
    if (!context) return await readDataUrl(file);

    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const webp = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(resolve, "image/webp", webpQuality);
    });

    return await readDataUrl(webp?.type === "image/webp" && webp.size < file.size ? webp : file);
  } finally {
    bitmap.close();
  }
}
