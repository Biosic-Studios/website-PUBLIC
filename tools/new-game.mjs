#!/usr/bin/env node
// Adds a new game to the site in one step. No dependencies.
//
//   node tools/new-game.mjs <slug> "<Name>" "<one-line pitch>" [--status dev|play|classic|soon] [--accent ember|sun|leaf|water|sky-hi]
//   node tools/new-game.mjs star-farm "Star Farm" "A cozy farming game on a drifting space station." --status dev --accent water
//
// It creates site/<slug>/index.html from tools/game-page.template.html, then adds a
// row to the home page's "Keep playing" game list, a table row and a band on the All
// games page (/games/), a link to every footer, and an entry to sitemap.xml. Anything it can't know (cover art, features, links) is left as a
// {{PLACEHOLDER}} that tools/check-site.mjs flags until you fill it in.
import fs from 'node:fs';
import path from 'node:path';

const REPO = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const SITE = path.join(REPO, 'site');
const TEMPLATE = path.join(REPO, 'tools', 'game-page.template.html');

// --status: what the game's status line says on the home list and /games/.
const STATUS_LINE = { dev: 'In development.', play: 'Free to play.', classic: 'A classic.', soon: 'Coming soon.' };
const ACCENTS = ['ember', 'sun', 'leaf', 'water', 'sky-hi'];

function fail(msg) {
  console.error(`✗ ${msg}\n\nUsage: node tools/new-game.mjs <slug> "<Name>" "<one-line pitch>" [--status ${Object.keys(STATUS_LINE).join('|')}] [--accent ${ACCENTS.join('|')}]`);
  process.exit(1);
}

// ---- Arguments
const args = process.argv.slice(2);
const opts = { status: 'dev', accent: 'ember' };
const positional = [];
for (let i = 0; i < args.length; i++) {
  if (args[i].startsWith('--')) opts[args[i].slice(2)] = args[++i];
  else positional.push(args[i]);
}
const [slug, name, pitch] = positional;
if (!slug || !name || !pitch) fail('Need a slug, a name and a one-line pitch.');
if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) fail(`Slug "${slug}" must be lowercase letters/numbers with dashes, e.g. star-farm.`);
if (!STATUS_LINE[opts.status]) fail(`Unknown --status "${opts.status}".`);
if (!ACCENTS.includes(opts.accent)) fail(`Unknown --accent "${opts.accent}".`);
if (fs.existsSync(path.join(SITE, slug))) fail(`site/${slug}/ already exists.`);
if (pitch.length < 20) fail('Make the pitch at least 20 characters; it doubles as the Google description.');

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const NAME = esc(name);
const CAPS = esc(name.toUpperCase());
const PITCH = esc(pitch);
const accent = `var(--${opts.accent})`;
const cover = `/${slug}/img/cover.png`;

// Insert `block` on its own line just above the line containing `marker`.
function insertAbove(file, marker, block) {
  const text = fs.readFileSync(file, 'utf8');
  const at = text.indexOf(marker);
  if (at === -1) fail(`Marker "${marker}" not found in ${path.relative(REPO, file)}.`);
  const lineStart = text.lastIndexOf('\n', at) + 1;
  const indent = text.slice(lineStart, at).match(/^\s*/)[0];
  const lines = block.split('\n').map((l) => (l ? indent + l : l)).join('\n');
  fs.writeFileSync(file, text.slice(0, lineStart) + lines + '\n' + text.slice(lineStart));
}

// ---- 1. The page
let page = fs.readFileSync(TEMPLATE, 'utf8')
  .replace(/<!--\s*NEW GAME PAGE TEMPLATE[\s\S]*?-->\n/, '')
  .replaceAll('{{SLUG}}', slug)
  .replaceAll('{{GAME_NAME_IN_CAPS}}', CAPS)
  .replaceAll('{{GAME_NAME}}', NAME)
  .replaceAll('{{SHORT_PITCH}}', PITCH.length > 60 ? PITCH.slice(0, 57).trimEnd() + '…' : PITCH)
  .replaceAll('{{ONE_OR_TWO_SENTENCES_FOR_GOOGLE}}', `${NAME}: ${PITCH}`)
  .replaceAll('{{SHARE_CARD_TEXT}}', PITCH)
  .replaceAll('{{ONE_LINE_HOOK}}', PITCH)
  .replaceAll('{{COVER_FILE}}', 'cover.png')
  .replaceAll('{{ACCENT}}', accent);
fs.mkdirSync(path.join(SITE, slug, 'img'), { recursive: true });
fs.writeFileSync(path.join(SITE, slug, 'index.html'), page);

// ---- 2. Home: a row in the "Keep playing" game list
const home = path.join(SITE, 'index.html');
insertAbove(home, '<!-- games:cards:end', `<article class="game-card" data-game="${slug}" style="--accent: ${accent}">
  <div class="frame">
    <span class="fallback">${CAPS}</span>
    <img src="${cover}" loading="lazy" decoding="async" alt="">
  </div>
  <div class="body">
    <h3><a href="/${slug}/">${NAME}</a></h3>
    <p><span class="status">${STATUS_LINE[opts.status]}</span> ${PITCH}</p>
  </div>
  <div class="links"><a href="/${slug}/">See ${NAME}</a></div>
</article>
`);

// ---- 2b. The All games page: a row in the table, and a band with the basics
const catalog = path.join(SITE, 'games', 'index.html');
insertAbove(catalog, '<!-- games:table:end', `<tr style="--accent: ${accent}"><th scope="row"><a href="#${slug}">${NAME}</a></th><td>${PITCH}</td><td data-label="Play">{{WHERE_TO_PLAY e.g. Browser on itch.io}}</td><td data-label="Price">{{PRICE e.g. Free}}</td></tr>`);
insertAbove(catalog, '<!-- games:list:end', `<section class="world" id="${slug}" data-game="${slug}" aria-labelledby="${slug}-h" style="--accent: ${accent}">
  <div class="wrap world-grid">
    <a class="world-art frame" href="/${slug}/" tabindex="-1" aria-hidden="true">
      <span class="fallback">${CAPS}</span>
      <img src="${cover}" loading="lazy" decoding="async" alt="">
    </a>
    <div class="world-copy">
      <h2 id="${slug}-h">${NAME}</h2>
      <p class="status">${STATUS_LINE[opts.status]}</p>
      <p>${PITCH}</p>
      <div class="btns"><a class="btn primary" href="/${slug}/">See ${NAME}</a></div>
    </div>
  </div>
</section>
`);

// ---- 3. Footers (every page + the template)
const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
  e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]);
const footerFiles = [...walk(SITE).filter((f) => f.endsWith('.html')), TEMPLATE]
  .filter((f) => fs.readFileSync(f, 'utf8').includes('<!-- footer:games:end -->'));
for (const f of footerFiles) insertAbove(f, '<!-- footer:games:end -->', `<li><a href="/${slug}/">${NAME}</a></li>`);

// ---- 4. Sitemap
const sitemap = path.join(SITE, 'sitemap.xml');
fs.writeFileSync(sitemap, fs.readFileSync(sitemap, 'utf8')
  .replace('</urlset>', `  <url><loc>https://biosicstudios.com/${slug}/</loc></url>\n</urlset>`));

// ---- 5. What's left
const left = [...new Set(page.match(/\{\{[^}]+\}\}/g) || [])];
console.log(`✓ Added ${name}:
  • site/${slug}/index.html (new page)
  • a row in the home page's game list (Keep playing), and a table row and band on /games/
  • footer link on ${footerFiles.length} files, sitemap entry

Next:
  1. Put the cover image at site/${slug}/img/cover.png (16:9, ~1280×720).
  2. Fill in the ${left.length} remaining placeholders in site/${slug}/index.html (and 2 in the /games/ table row):
     ${left.join(', ')}
     (delete the trailer section if there's no video yet)
  3. Point the home row's links at a store or play link if it has one.
  4. node tools/check-site.mjs, then preview: python3 -m http.server 8000 -d site`);
