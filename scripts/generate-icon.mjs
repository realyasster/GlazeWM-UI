import sharp from 'sharp';
import pngToIco from 'png-to-ico';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const svgPath = path.join(root, 'resources', 'icon.svg');

const sizes = [256, 128, 96, 64, 48, 32, 16];
const pngs = [];

for (const size of sizes) {
  const buf = await sharp(svgPath, { density: 300 })
    .resize(size, size)
    .png()
    .toBuffer();
  pngs.push(buf);
  if (size === 256) {
    fs.writeFileSync(path.join(root, 'resources', 'icon.png'), buf);
  }
}

const ico = await pngToIco(pngs);
fs.writeFileSync(path.join(root, 'resources', 'icon.ico'), ico);

console.log('icon.ico and icon.png generated (sizes: ' + sizes.join(', ') + ')');
