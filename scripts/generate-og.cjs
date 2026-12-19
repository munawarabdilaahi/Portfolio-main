const sharp = require('sharp');
const fs = require('fs');

async function createOgImage() {
  const width = 1200;
  const height = 630;

  let portrait;
  try {
    portrait = await sharp('src/assets/munawar.webp')
      .resize(300, 300, { fit: 'cover' })
      .composite([{
        input: Buffer.from('<svg><rect width="300" height="300" rx="150" ry="150" fill="#fff"/></svg>'),
        blend: 'dest-in'
      }])
      .png()
      .toBuffer();
  } catch (e) {
    console.warn('Could not process portrait for OG:', e.message);
  }

  const svg = `
  <svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#0b0e14" />
        <stop offset="50%" stop-color="#0f141d" />
        <stop offset="100%" stop-color="#070a0f" />
      </linearGradient>
      <linearGradient id="emeraldGrad" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#10B981" />
        <stop offset="100%" stop-color="#00E5A0" />
      </linearGradient>
      <linearGradient id="borderGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#10B981" stop-opacity="0.55" />
        <stop offset="100%" stop-color="#059669" stop-opacity="0.2" />
      </linearGradient>
    </defs>

    <!-- Background -->
    <rect width="${width}" height="${height}" fill="url(#bg)" />

    <!-- Outer card border -->
    <rect x="30" y="30" width="1140" height="570" rx="24" fill="#10151f" fill-opacity="0.72" stroke="url(#borderGrad)" stroke-width="2" />

    <!-- Brand Mark: </> Munawar -->
    <g transform="translate(80, 72)">
      <path d="M12 10L4 18L12 26" stroke="#10B981" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none" />
      <path d="M21 7L15 29" stroke="#00E5A0" stroke-width="3" stroke-linecap="round" fill="none" />
      <path d="M24 10L32 18L24 26" stroke="#10B981" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none" />
      <text x="44" y="26" font-family="sans-serif" font-size="24" font-weight="800" fill="#10B981">Munawar</text>
    </g>

    <!-- Top Status Badge -->
    <g transform="translate(80, 126)">
      <rect width="270" height="34" rx="17" fill="#10B981" fill-opacity="0.12" stroke="#10B981" stroke-opacity="0.35" stroke-width="1.5" />
      <circle cx="20" cy="17" r="5" fill="#10B981" />
      <text x="36" y="22" font-family="sans-serif" font-size="13" font-weight="600" fill="#34D399">AVAILABLE FOR ROLES</text>
    </g>

    <!-- Name and Title -->
    <text x="80" y="228" font-family="sans-serif" font-size="54" font-weight="800" fill="#ffffff">Munawar <tspan fill="url(#emeraldGrad)">Abdullahi</tspan></text>
    <text x="80" y="284" font-family="sans-serif" font-size="30" font-weight="700" fill="#34D399">Full-Stack Developer</text>

    <!-- Value Proposition -->
    <text x="80" y="344" font-family="sans-serif" font-size="20" font-weight="400" fill="#94a3b8">Building modern, scalable, and user-focused web applications</text>
    <text x="80" y="376" font-family="sans-serif" font-size="20" font-weight="400" fill="#94a3b8">across React, TypeScript, PHP, Laravel, and MySQL.</text>

    <!-- Tech Stack Pills -->
    <g transform="translate(80, 428)">
      <rect x="0" y="0" width="105" height="40" rx="10" fill="#161d29" stroke="#263144" />
      <text x="52" y="25" font-family="sans-serif" font-size="15" font-weight="600" fill="#34D399" text-anchor="middle">Laravel</text>

      <rect x="117" y="0" width="75" height="40" rx="10" fill="#161d29" stroke="#263144" />
      <text x="154" y="25" font-family="sans-serif" font-size="15" font-weight="600" fill="#34D399" text-anchor="middle">PHP</text>

      <rect x="204" y="0" width="85" height="40" rx="10" fill="#161d29" stroke="#263144" />
      <text x="246" y="25" font-family="sans-serif" font-size="15" font-weight="600" fill="#34D399" text-anchor="middle">React</text>

      <rect x="301" y="0" width="130" height="40" rx="10" fill="#161d29" stroke="#263144" />
      <text x="366" y="25" font-family="sans-serif" font-size="15" font-weight="600" fill="#34D399" text-anchor="middle">TypeScript</text>

      <rect x="443" y="0" width="95" height="40" rx="10" fill="#161d29" stroke="#263144" />
      <text x="490" y="25" font-family="sans-serif" font-size="15" font-weight="600" fill="#34D399" text-anchor="middle">MySQL</text>

      <rect x="550" y="0" width="140" height="40" rx="10" fill="#161d29" stroke="#263144" />
      <text x="620" y="25" font-family="sans-serif" font-size="15" font-weight="600" fill="#34D399" text-anchor="middle">Tailwind CSS</text>
    </g>

    <!-- Portrait Emerald Ring -->
    <circle cx="930" cy="310" r="156" fill="none" stroke="#10B981" stroke-opacity="0.55" stroke-width="4" />

    <!-- Footer URL -->
    <text x="80" y="542" font-family="sans-serif" font-size="18" font-weight="600" fill="#34D399">injo.so</text>
  </svg>
  `;

  const composites = [];
  if (portrait) {
    composites.push({
      input: portrait,
      top: 160,
      left: 780
    });
  }

  await sharp(Buffer.from(svg))
    .composite(composites)
    .png()
    .toFile('public/og-image.png');

  // Generate PNG favicon fallbacks from public/favicon.svg
  const faviconSvg = fs.readFileSync('public/favicon.svg');
  await sharp(faviconSvg).resize(32, 32).png().toFile('public/favicon-32x32.png');
  await sharp(faviconSvg).resize(180, 180).png().toFile('public/apple-touch-icon.png');

  console.log('Successfully created public/og-image.png, size:', fs.statSync('public/og-image.png').size, 'bytes');
  console.log('Successfully created public/favicon-32x32.png and public/apple-touch-icon.png');
}

createOgImage().catch(console.error);
