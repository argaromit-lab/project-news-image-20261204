import fs from 'node:fs';
import path from 'node:path';

const root = import.meta.dirname;
const folder = 'G:/kits/news-image-20261204-samples/evidence';
fs.mkdirSync(folder, { recursive: true });
const selected = process.argv.slice(2).map(Number);
const stories = JSON.parse(fs.readFileSync(path.join(root, 'stories.json'), 'utf8')).filter(s => !selected.length || selected.includes(s.id));
const clean = s => s.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
  .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '')
  .replace(/<[^>]*>/g, ' ').replace(/&nbsp;|&#160;/g, ' ').replace(/&amp;/g, '&')
  .replace(/&quot;|&#34;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/\s+/g, ' ').trim();
const results = [];
for (let start = 0; start < stories.length; start += 6) {
  const batch = await Promise.allSettled(stories.slice(start, start + 6).map(async s => {
    const response = await fetch(s.url, { headers: { 'User-Agent': 'Mozilla/5.0 (editorial source verification)' }, signal: AbortSignal.timeout(35000) });
    const html = await response.text();
    fs.writeFileSync(path.join(folder, `${s.id}.html`), html);
    const title = clean(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] || '');
    const date = html.match(/(?:datePublished|article:published_time)["']?\s*(?:content=["']|["']?\s*:\s*["'])([^"'<]+)/i)?.[1] || null;
    const article = html.match(/<article\b[^>]*>([\s\S]*?)<\/article>/i)?.[1];
    const text = clean(article || html);
    fs.writeFileSync(path.join(folder, `${s.id}.txt`), text);
    return { id: s.id, http: response.status, title, published: date, accessedUtc: new Date().toISOString(), url: response.url, excerpt: text.slice(0, 22000) };
  }));
  for (let j = 0; j < batch.length; j++) {
    const r = batch[j];
    results.push(r.status === 'fulfilled' ? r.value : { id: stories[start + j].id, error: String(r.reason) });
  }
}
const old = selected.length ? JSON.parse(fs.readFileSync(path.join(folder, 'research.json'), 'utf8')) : [];
const merged = [...old.filter(s => !selected.includes(s.id)), ...results].sort((a, b) => a.id - b.id);
fs.writeFileSync(path.join(folder, 'research.json'), JSON.stringify(merged, null, 2));
console.log(JSON.stringify(results.map(({ id, http, title, published, error }) => ({ id, http, title, published, error })), null, 2));
