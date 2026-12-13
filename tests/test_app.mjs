import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import path from 'node:path';
import http from 'node:http';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const PUBLIC = path.join(ROOT, 'public');

const STRIPE_COFFEE_URL = 'https://buy.stripe.com/3cIfZg27PdKo2D64Ocfw40X';
const SOLANA_TIP_ADDR = 'GG2eQbVh8ut1BK6j1A2tz7pSySdLpD38BgyEhGcxdXoK';

function readText(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), 'utf8');
}

function startStaticServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const reqPath = (req.url || '/').split('?')[0];
      const rel = reqPath === '/' ? 'index.html' : reqPath.replace(/^\/+/, '');
      const filePath = path.join(PUBLIC, rel);
      if (!filePath.startsWith(PUBLIC) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        res.writeHead(404, { 'content-type': 'text/plain' });
        res.end('Not Found');
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      const mime = {
        '.html': 'text/html; charset=utf-8',
        '.txt': 'text/plain; charset=utf-8',
        '.xml': 'application/xml; charset=utf-8',
        '.js': 'application/javascript; charset=utf-8',
        '.json': 'application/json; charset=utf-8',
        '.png': 'image/png',
      }[ext] || 'application/octet-stream';
      res.writeHead(200, { 'content-type': mime });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${port}` });
    });
  });
}

test('inline script syntax in public/index.html parses cleanly', () => {
  const html = readText('public/index.html');
  const scriptMatches = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)];
  const jsBlocks = scriptMatches.filter((m) => !/type=["']application\/ld\+json["']/i.test(m[0]));
  assert.ok(jsBlocks.length > 0, 'Expected at least one inline JS <script> block');
  for (const [, code] of jsBlocks) {
    assert.doesNotThrow(() => new Function(code), 'Inline <script> must be syntactically valid JS');
  }
});

test('ephemeral loopback HTTP serves /, /robots.txt, and /sitemap.xml', async () => {
  const { server, baseUrl } = await startStaticServer();
  try {
    const rootRes = await fetch(`${baseUrl}/`);
    assert.equal(rootRes.status, 200);
    const body = await rootRes.text();
    assert.match(body, /ZOTHNET/i);

    const robotsRes = await fetch(`${baseUrl}/robots.txt`);
    assert.equal(robotsRes.status, 200);
    assert.match(await robotsRes.text(), /Sitemap:/i);

    const sitemapRes = await fetch(`${baseUrl}/sitemap.xml`);
    assert.equal(sitemapRes.status, 200);
    assert.match(await sitemapRes.text(), /<urlset/);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test('guardrail: netlify.toml defines publish, security headers, and SPA catch-all redirect', () => {
  const toml = readText('netlify.toml');
  assert.match(toml, /publish\s*=\s*"public"/);
  assert.match(toml, /X-Frame-Options\s*=\s*"SAMEORIGIN"/);
  assert.match(toml, /X-Content-Type-Options\s*=\s*"nosniff"/);
  assert.match(toml, /Referrer-Policy\s*=\s*"strict-origin-when-cross-origin"/);
  assert.match(toml, /Content-Security-Policy\s*=\s*"frame-ancestors 'self/);
  assert.match(toml, /from\s*=\s*"\/\*"/);
  assert.match(toml, /to\s*=\s*"\/index\.html"/);
  assert.match(toml, /status\s*=\s*200/);
});

test('guardrail: zero inline handlers — data-action delegation on public/index.html', () => {
  const html = readText('public/index.html');
  assert.doesNotMatch(html, /onclick\s*=/, 'inline handlers must use data-action delegation');
  for (const action of ['dltab', 'copy-hash', 'copy-cmd', 'copy-sol']) {
    assert.ok(html.includes(`data-action="${action}"`), `missing data-action ${action}`);
  }
  assert.ok(html.includes('addEventListener(\'click\''));
  assert.ok(html.includes('function escHtml'), 'user-input sink needs escHtml');
});

test('guardrail: public/robots.txt allows frontier crawlers with 0 crawl delay and sitemap', () => {
  const robots = readText('public/robots.txt');
  for (const bot of ['*', 'Googlebot', 'GPTBot', 'ClaudeBot', 'PerplexityBot', 'Applebot']) {
    assert.ok(robots.includes(`User-agent: ${bot}`), `robots.txt must declare User-agent: ${bot}`);
  }
  assert.match(robots, /Crawl-delay:\s*0/);
  assert.match(robots, /Sitemap:\s*https:\/\/zothnet\.nullai\.tech\/sitemap\.xml/);
});

test('guardrail: public/sitemap.xml has canonical <loc> and <lastmod>', () => {
  const xml = readText('public/sitemap.xml');
  assert.match(xml, /<\?xml version="1\.0" encoding="UTF-8"\?>/);
  assert.match(xml, /<urlset\s+xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/);
  assert.match(xml, /<loc>https:\/\/zothnet\.nullai\.tech\/<\/loc>/);
  assert.match(xml, /<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/);
});

test('guardrail: public/index.html has valid JSON-LD @graph (WebApplication + FAQPage)', () => {
  const html = readText('public/index.html');
  const match = html.match(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/i);
  assert.ok(match, 'JSON-LD script block must exist');
  const data = JSON.parse(match[1]);
  assert.equal(data['@context'], 'https://schema.org');
  assert.ok(Array.isArray(data['@graph']), 'JSON-LD must contain @graph array');

  const appNode = data['@graph'].find((n) => {
    const types = Array.isArray(n['@type']) ? n['@type'] : [n['@type']];
    return types.includes('WebApplication') || types.includes('SoftwareApplication');
  });
  assert.ok(appNode, '@graph must include WebApplication/SoftwareApplication');
  assert.ok(appNode.name && appNode.url && appNode.applicationCategory && appNode.operatingSystem);
  assert.equal(appNode.offers?.price, '0');
  assert.equal(appNode.offers?.priceCurrency, 'USD');
  assert.ok(appNode.creator?.name, 'creator.name must be present');

  const faqNode = data['@graph'].find((n) => n['@type'] === 'FAQPage');
  assert.ok(faqNode, '@graph must include FAQPage');
  assert.ok(Array.isArray(faqNode.mainEntity) && faqNode.mainEntity.length >= 2, 'FAQPage must have at least 2 Q&As');
});

test('guardrail: OpenGraph, Twitter Card, viewport, and support links (zero paywalls/DePay)', () => {
  const html = readText('public/index.html');
  assert.match(html, /<meta\s+name="viewport"\s+content="[^"]*width=device-width/i);

  for (const prop of ['og:title', 'og:description', 'og:url', 'og:type', 'og:image']) {
    assert.match(html, new RegExp(`<meta\\s+property="${prop}"\\s+content="[^"]+"`, 'i'), `Missing ${prop}`);
  }
  for (const name of ['twitter:card', 'twitter:site', 'twitter:creator', 'twitter:image']) {
    assert.match(html, new RegExp(`<meta\\s+name="${name}"\\s+content="[^"]+"`, 'i'), `Missing ${name}`);
  }

  assert.ok(html.includes(STRIPE_COFFEE_URL), 'Stripe Buy Us a Coffee URL must be present');
  assert.ok(html.includes(SOLANA_TIP_ADDR), 'Solana tip address must be present');

  for (const forbidden of [/depay/i, /free citizen tier/i, /founding lifetime/i]) {
    assert.doesNotMatch(html, forbidden, `Forbidden paywall/DePay pattern found: ${forbidden}`);
  }
  // backdrop-filter: blur() is legitimate glassmorphism, not a paywall blur lock.
  assert.ok(html.includes('backdrop-filter'), 'expected glassmorphism backdrop-filter');
});

test('guardrail: HTML tag balance and image alt accessibility', () => {
  const html = readText('public/index.html');
  assert.match(html, /<!doctype html>/i);
  for (const tag of ['html', 'head', 'body', 'style', 'script']) {
    const opens = (html.match(new RegExp(`<${tag}(?:\\s[^>]*)?>`, 'gi')) || []).length;
    const closes = (html.match(new RegExp(`</${tag}>`, 'gi')) || []).length;
    assert.equal(opens, closes, `Unbalanced <${tag}> tags: ${opens} open vs ${closes} close`);
    assert.ok(opens >= 1, `Expected at least one <${tag}> tag`);
  }

  const imgs = [...html.matchAll(/<img\b[^>]*>/gi)];
  for (const [imgTag] of imgs) {
    assert.match(imgTag, /\balt="[^"]+"/i, `<img> missing non-empty alt attribute: ${imgTag}`);
  }
});

test('guardrail: v1.3.0 SHA256SUMS.txt matches on-disk binaries and public/index.html with zero drift', () => {
  const html = readText('public/index.html');
  const sumsRaw = readText('public/downloads/SHA256SUMS.txt').trim();
  const lines = sumsRaw.split(/\r?\n/).filter(Boolean);
  assert.ok(lines.length >= 8, `Expected at least 8 entries in SHA256SUMS.txt, got ${lines.length}`);

  for (const line of lines) {
    const m = line.match(/^([0-9a-f]{64})\s+(\S+)$/);
    assert.ok(m, `Invalid SHA256SUMS.txt line: ${line}`);
    const [, expectedHash, filename] = m;
    const binPath = path.join(PUBLIC, 'downloads', filename);
    assert.ok(fs.existsSync(binPath), `Missing download binary: ${filename}`);
    const actualHash = crypto.createHash('sha256').update(fs.readFileSync(binPath)).digest('hex');
    assert.equal(actualHash, expectedHash, `On-disk SHA-256 mismatch for ${filename}`);
    assert.ok(html.includes(`data-hash="${expectedHash}"`), `public/index.html missing exact data-hash for ${filename}`);
    assert.ok(html.includes(`/downloads/${filename}`), `public/index.html missing download link for ${filename}`);
  }

  assert.ok(html.includes('"softwareVersion": "1.3.0"'), 'JSON-LD softwareVersion must be 1.3.0');
  assert.ok(html.includes('https://github.com/1nc0gn30/zothnet'), 'GitHub CTA must point to 1nc0gn30/zothnet');
  assert.ok(!html.includes('1.2.2'), 'public/index.html must not contain stale 1.2.2 version strings');
  execFileSync('bash', ['-n', path.join(PUBLIC, 'install.sh')]);
});
