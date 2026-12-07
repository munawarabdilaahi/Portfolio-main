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
        <stop offset="0%" stop-color="#0b0f19" />
        <stop offset="50%" stop-color="#0e1424" />
        <stop offset="100%" stop-color="#070a10" />
      </linearGradient>
      <linearGradient id="purpleGrad" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#8b5cf6" />
        <stop offset="100%" stop-color="#a78bfa" />
      </linearGradient>
      <linearGradient id="borderGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#8b5cf6" stop-opacity="0.6" />
        <stop offset="100%" stop-color="#3b82f6" stop-opacity="0.2" />
      </linearGradient>
    </defs>

    <!-- Background -->
    <rect width="${width}" height="${height}" fill="url(#bg)" />

    <!-- Outer card border -->
    <rect x="30" y="30" width="1140" height="570" rx="24" fill="#111726" fill-opacity="0.6" stroke="url(#borderGrad)" stroke-width="2" />

    <!-- Top Status Badge -->
    <g transform="translate(80, 85)">
      <rect width="280" height="36" rx="18" fill="#10b981" fill-opacity="0.12" stroke="#10b981" stroke-opacity="0.3" stroke-width="1.5" />
      <circle cx="22" cy="18" r="5" fill="#10b981" />
      <text x="38" y="23" font-family="sans-serif" font-size="13" font-weight="600" fill="#34d399">AVAILABLE FOR ROLES</text>
    </g>

    <!-- Name and Title -->
    <text x="80" y="195" font-family="sans-serif" font-size="54" font-weight="800" fill="#ffffff">Munawar <tspan fill="url(#purpleGrad)">Abdullahi</tspan></text>
    <text x="80" y="255" font-family="sans-serif" font-size="32" font-weight="700" fill="#8b5cf6">Full-Stack Developer</text>

    <!-- Value Proposition -->
    <text x="80" y="318" font-family="sans-serif" font-size="20" font-weight="400" fill="#94a3b8">Building modern, scalable, and user-focused web applications</text>
    <text x="80" y="350" font-family="sans-serif" font-size="20" font-weight="400" fill="#94a3b8">across React, TypeScript, PHP, Laravel, and MySQL.</text>

    <!-- Tech Stack Pills -->
    <g transform="translate(80, 410)">
      <!-- Laravel -->
      <rect x="0" y="0" width="105" height="40" rx="10" fill="#1e293b" stroke="#334155" />
      <text x="52" y="25" font-family="sans-serif" font-size="15" font-weight="600" fill="#f87171" text-anchor="middle">Laravel</text>

      <!-- PHP -->
      <rect x="117" y="0" width="75" height="40" rx="10" fill="#1e293b" stroke="#334155" />
      <text x="154" y="25" font-family="sans-serif" font-size="15" font-weight="600" fill="#a5b4fc" text-anchor="middle">PHP</text>

      <!-- React -->
      <rect x="204" y="0" width="85" height="40" rx="10" fill="#1e293b" stroke="#334155" />
      <text x="246" y="25" font-family="sans-serif" font-size="15" font-weight="600" fill="#67e8f9" text-anchor="middle">React</text>

      <!-- TypeScript -->
      <rect x="301" y="0" width="130" height="40" rx="10" fill="#1e293b" stroke="#334155" />
      <text x="366" y="25" font-family="sans-serif" font-size="15" font-weight="600" fill="#60a5fa" text-anchor="middle">TypeScript</text>

      <!-- MySQL -->
      <rect x="443" y="0" width="95" height="40" rx="10" fill="#1e293b" stroke="#334155" />
      <text x="490" y="25" font-family="sans-serif" font-size="15" font-weight="600" fill="#fbbf24" text-anchor="middle">MySQL</text>

      <!-- Tailwind CSS -->
      <rect x="550" y="0" width="140" height="40" rx="10" fill="#1e293b" stroke="#334155" />
      <text x="620" y="25" font-family="sans-serif" font-size="15" font-weight="600" fill="#38bdf8" text-anchor="middle">Tailwind CSS</text>
    </g>

    <!-- Footer URL -->
    <text x="80" y="530" font-family="sans-serif" font-size="18" font-weight="600" fill="#64748b">munawar.dev</text>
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

  console.log('Successfully created public/og-image.png, size:', fs.statSync('public/og-image.png').size, 'bytes');
}

createOgImage().catch(console.error);
