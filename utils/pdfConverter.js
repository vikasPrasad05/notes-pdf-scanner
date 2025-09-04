import fs from "node:fs";
import path from "node:path";
import { PDFDocument } from "pdf-lib";

export async function createPdfFromImages(imagePaths, outPath) {
  const pdfDoc = await PDFDocument.create();

  for (const imgPath of imagePaths) {
    const bytes = fs.readFileSync(imgPath);
    const ext = path.extname(imgPath).toLowerCase();
    let embedded, width, height;

    if (ext === ".jpg" || ext === ".jpeg") {
      embedded = await pdfDoc.embedJpg(bytes);
      width = embedded.width;
      height = embedded.height;
    } else if (ext === ".png") {
      embedded = await pdfDoc.embedPng(bytes);
      width = embedded.width;
      height = embedded.height;
    } else {
      throw new Error(`Unsupported image type: ${ext}`);
    }

    const page = pdfDoc.addPage([width, height]);
    page.drawImage(embedded, { x: 0, y: 0, width, height });
  }

  const pdfBytes = await pdfDoc.save();
  fs.writeFileSync(outPath, pdfBytes);
  return outPath;
}
