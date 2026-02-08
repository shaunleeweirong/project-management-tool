#!/usr/bin/env node
/**
 * Generates a placeholder macOS app icon (build-resources/icon.icns)
 * using sharp for PNG generation, sips for resizing, and iconutil for .icns conversion.
 */

const sharp = require('sharp');
const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const ROOT = path.resolve(__dirname, '..');
const BUILD_RESOURCES = path.join(ROOT, 'build-resources');
const TMP_PNG = '/tmp/icon-1024.png';
const ICONSET_DIR = '/tmp/icon.iconset';

async function generateBasePng() {
  // Create a 1024x1024 icon with a gradient background and "PM" text using SVG
  const size = 1024;
  const svg = `
<svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#2383e2"/>
      <stop offset="100%" style="stop-color:#8b5cf6"/>
    </linearGradient>
  </defs>
  <rect x="0" y="0" width="${size}" height="${size}" rx="180" ry="180" fill="url(#bg)"/>
  <text x="50%" y="54%" text-anchor="middle" dominant-baseline="middle"
        font-family="Helvetica Neue, Arial, sans-serif" font-weight="700"
        font-size="420" fill="white" letter-spacing="-10">PM</text>
</svg>`;

  await sharp(Buffer.from(svg))
    .resize(size, size)
    .png()
    .toFile(TMP_PNG);

  console.log(`Generated ${TMP_PNG}`);
}

function buildIconset() {
  // Apple-required icon sizes: [pixels, suffix]
  const sizes = [
    [16,    'icon_16x16.png'],
    [32,    'icon_16x16@2x.png'],
    [32,    'icon_32x32.png'],
    [64,    'icon_32x32@2x.png'],
    [128,   'icon_128x128.png'],
    [256,   'icon_128x128@2x.png'],
    [256,   'icon_256x256.png'],
    [512,   'icon_256x256@2x.png'],
    [512,   'icon_512x512.png'],
    [1024,  'icon_512x512@2x.png'],
  ];

  if (fs.existsSync(ICONSET_DIR)) {
    fs.rmSync(ICONSET_DIR, { recursive: true });
  }
  fs.mkdirSync(ICONSET_DIR);

  for (const [px, name] of sizes) {
    const dest = path.join(ICONSET_DIR, name);
    execSync(`sips -z ${px} ${px} "${TMP_PNG}" --out "${dest}"`, { stdio: 'pipe' });
  }
  console.log(`Built iconset at ${ICONSET_DIR}`);
}

function convertToIcns() {
  const output = path.join(BUILD_RESOURCES, 'icon.icns');
  execSync(`iconutil -c icns "${ICONSET_DIR}" -o "${output}"`);
  console.log(`Created ${output}`);
}

function cleanup() {
  fs.rmSync(TMP_PNG, { force: true });
  fs.rmSync(ICONSET_DIR, { recursive: true, force: true });
  console.log('Cleaned up temporary files');
}

async function main() {
  await generateBasePng();
  buildIconset();
  convertToIcns();
  cleanup();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
