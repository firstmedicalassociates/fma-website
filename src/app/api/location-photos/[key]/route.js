import { get } from "@vercel/blob";
import { NextResponse } from "next/server";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { getLocationPhotoBlobUrl } from "../../../lib/location-photos";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request, { params }) {
  const { key } = await params;
  const blobUrl = getLocationPhotoBlobUrl(key);

  if (!blobUrl) {
    return NextResponse.json({ error: "Location photo not found." }, { status: 404 });
  }

  const token = process.env.BLOB_READ_WRITE_TOKEN?.trim();
  if (!token && process.env.NODE_ENV === "development") {
    const directory = path.join(process.cwd(), "fma-new-photos");
    const names = await readdir(directory).catch(() => []);
    const filename = names.find((name) => {
      const { name: stem, ext } = path.parse(name);
      return /\.(webp|png|jpe?g)$/i.test(ext) &&
        stem.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/-$/, "") === key;
    });
    if (filename) {
      const bytes = await readFile(path.join(directory, filename));
      const type = path.extname(filename).slice(1).toLowerCase().replace(/^jpg$/, "jpeg");
      return new Response(bytes, { headers: { "content-type": `image/${type}` } });
    }
  }
  if (!token) {
    return NextResponse.json({ error: "Blob image access is not configured." }, { status: 500 });
  }

  const blob = await get(blobUrl, {
    access: "private",
    token,
    ifNoneMatch: request.headers.get("if-none-match") || undefined,
  });

  if (!blob) {
    return NextResponse.json({ error: "Location photo not found." }, { status: 404 });
  }

  if (blob.statusCode === 304) {
    return new Response(null, {
      status: 304,
      headers: {
        etag: blob.blob.etag,
      },
    });
  }

  return new Response(blob.stream, {
    status: 200,
    headers: {
      "content-type": blob.blob.contentType || "image/webp",
      "content-length": String(blob.blob.size || ""),
      "cache-control": "public, max-age=86400, stale-while-revalidate=604800",
      etag: blob.blob.etag,
    },
  });
}
