import assert from "node:assert/strict";
import { test } from "node:test";
import fs from "node:fs/promises";
import path from "node:path";
import { tmpdir } from "node:os";
import sharp from "sharp";
import { prepareBlogWebp } from "../scripts/prepare-blog-webp.mjs";

test("WebP derivatives preserve JPEG bytes and omit invalid/non-JPEG sources", async () => {
  const root = await fs.mkdtemp(path.join(tmpdir(), "blog-webp-"));
  try {
    const sourceDir = path.join(root, "public", "blog", "sample");
    await fs.mkdir(sourceDir, { recursive: true });
    await fs.mkdir(path.join(root, "lib"), { recursive: true });
    // A realistic smooth synthetic image, generated without any external data.
    const width = 480, height = 360;
    const rgb = Buffer.alloc(width * height * 3);
    for (let i = 0; i < height; i++) for (let j = 0; j < width; j++) {
      const k = (i * width + j) * 3;
      rgb[k] = Math.round(255 * j / (width - 1));
      rgb[k + 1] = Math.round(255 * i / (height - 1));
      rgb[k + 2] = 130;
    }
    const jpeg = await sharp(rgb, { raw: { width, height, channels: 3 } }).jpeg({ quality: 98 }).toBuffer();
    const original = path.join(sourceDir, "photo.jpg");
    await fs.writeFile(original, jpeg);
    await fs.writeFile(path.join(sourceDir, "invalid.jpg"), "not an image");
    await fs.writeFile(path.join(sourceDir, "unrelated.txt"), "unchanged");
    const result = await prepareBlogWebp(root);
    assert.equal(result.length, 1);
    assert(result[0].psnr >= 36);
    assert(result[0].webp <= jpeg.length * 0.95);
    assert.deepEqual(await fs.readFile(original), jpeg);
    const selected = JSON.parse(await fs.readFile(path.join(root, "lib", "blog-webp.generated.json"), "utf8"));
    assert.deepEqual(selected, { "/blog/sample/photo.jpg": "/blog-webp/sample/photo.webp" });
    const meta = await sharp(path.join(root, "public", "blog-webp", "sample", "photo.webp")).metadata();
    assert.equal(meta.format, "webp");
    assert.equal(meta.width, width);
    assert.equal(meta.height, height);
  } finally {
    await fs.rm(root, { recursive: true, force: true });
  }
});
