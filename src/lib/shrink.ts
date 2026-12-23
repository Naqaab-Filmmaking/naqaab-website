/** Makes a photo small enough to keep, in the browser, before it is sent. */
export async function shrink(file: File, maxSide: number, maxBytes: number): Promise<Blob> {
  const photo = await createImageBitmap(file);
  let scale = Math.min(1, maxSide / Math.max(photo.width, photo.height));
  for (let quality = 0.86; ; quality > 0.5 ? (quality -= 0.12) : (scale *= 0.8)) {
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(photo.width * scale));
    canvas.height = Math.max(1, Math.round(photo.height * scale));
    canvas.getContext("2d")!.drawImage(photo, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", quality));
    if (blob && blob.size <= maxBytes) return blob;
  }
}
