// Genera las versiones web del logo ZDM a partir del archivo original (negro sobre blanco).
import sharp from "sharp";
const src = process.argv[2];
const trimmed = await sharp(src).trim({ threshold: 20 }).toBuffer();
const meta = await sharp(trimmed).metadata();
const W = 640, H = Math.round((meta.height / meta.width) * W);
// alfa = inverso de la luminancia: el negro del logo queda opaco, el blanco transparente
const alpha = await sharp(trimmed).resize(W, H).greyscale().negate().linear(1.3, -36).raw().toBuffer();
for (const [name, v] of [["black", 8], ["white", 255]]) {
  const rgb = Buffer.alloc(W * H * 3, v);
  const base = sharp(rgb, { raw: { width: W, height: H, channels: 3 } }).joinChannel(alpha, { raw: { width: W, height: H, channels: 1 } });
  await base.clone().png({ compressionLevel: 9, palette: true }).toFile(`public/brand/zdm-logo-${name}.png`);
  await base.clone().webp({ quality: 90, alphaQuality: 95 }).toFile(`public/brand/zdm-logo-${name}.webp`);
}
// icono cuadrado para favicon / app icon
const small = await sharp("public/brand/zdm-logo-black.png").resize(440).toBuffer();
await sharp({ create: { width: 512, height: 512, channels: 3, background: "#ffffff" } })
  .composite([{ input: small, gravity: "center" }]).png().toFile("src/app/icon.png");
console.log(W, H);
