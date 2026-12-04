import fs from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";

export async function GET() {
  const imagesDir = path.join(process.cwd(), "public", "images");
  const assesmenExists = fs.existsSync(
    path.join(imagesDir, "contoh-asesmen.png")
  );
  const formulirExists = fs.existsSync(
    path.join(imagesDir, "contoh-formulir-pendaftaran.png")
  );

  return NextResponse.json({
    assesmen: assesmenExists ? "/images/contoh-asesmen.png" : null,
    formulir: formulirExists
      ? "/images/contoh-formulir-pendaftaran.png"
      : null,
  });
}
