// Refresh BAUS patient leaflet list and PDF URLs.
// Run: node scripts/scrapeBausLeaflets.js
// This updates:
//   - data/bausLeaflets.json
//   - data/bausLeaflets.ts (used by the app)

const fs = require('fs');
const path = require('path');

const categories = [
  { id: 3, slug: 'bladder_procedures', name: 'Bladder' },
  { id: 5, slug: 'kidney_adrenal_procedures', name: 'Kidney & Adrenal' },
  { id: 8, slug: 'prostate_procedures', name: 'Prostate' },
  { id: 10, slug: 'stone_procedures', name: 'Stones' },
  { id: 13, slug: 'ureter_procedures', name: 'Ureter' },
  { id: 14, slug: 'urethra_procedures', name: 'Urethra' },
  { id: 7, slug: 'penis_procedures', name: 'Penis' },
  { id: 11, slug: 'testis_scrotal_procedures', name: 'Testis & Scrotum' },
  { id: 4, slug: 'fertility_infertility_procedures', name: 'Fertility & Infertility' },
  { id: 12, slug: 'transplantation_dialysis_procedures', name: 'Transplant & Dialysis' },
  { id: 9, slug: 'retroperitoneum_procedures', name: 'Retroperitoneum' },
  { id: 6, slug: 'miscellaneous_procedures', name: 'Miscellaneous' },
];

const BASE = 'https://www.baus.org.uk';

function decodeEntities(s) {
  return s
    .replace(/&amp;/g, '&')
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&ndash;/g, '–')
    .replace(/&nbsp;/g, ' ')
    .trim();
}

async function scrapeCategory(cat) {
  const url = `${BASE}/patients/information_leaflets/category/${cat.id}/${cat.slug}`;
  const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
  if (!res.ok) {
    throw new Error(`Failed to fetch ${cat.name}: ${res.status} ${res.statusText}`);
  }
  const html = await res.text();

  const leaflets = [];
  // Each leaflet block: title anchor then PDF anchor
  // Title: <a href="/patients/information_leaflets/{id}/{slug}">Title text</a>
  // PDF:   <a href="../../../../_userfiles/...pdf" ...>PDF</a>
  const blockRe =
    /<a class="leaflet_category_link"[^>]*href="\/patients\/information_leaflets\/\d+\/[^"]+"><strong>([^<]+)<\/strong><\/a>[\s\S]*?<a class="pdf" href="((?:\.\.\/)+_userfiles[^"]+\.pdf)"/gi;

  let m;
  while ((m = blockRe.exec(html)) !== null) {
    const title = decodeEntities(m[1]);
    if (!title || title === 'Webpage' || title === 'PDF') continue;
    const pdfPath = m[2].replace(/^(\.\.\/)+/, '/');
    leaflets.push({
      title,
      category: cat.name,
      pdfUrl: BASE + pdfPath,
    });
  }
  return leaflets;
}

function writeLeafletFiles(leaflets) {
  const dataDir = path.join(__dirname, '..', 'data');

  const jsonPath = path.join(dataDir, 'bausLeaflets.json');
  fs.writeFileSync(jsonPath, JSON.stringify(leaflets, null, 2) + '\n');
  console.error(`Wrote ${jsonPath}`);

  const categoryNames = categories.map((c) => `'${c.name}'`).join(',\n  ');

  const tsContent = `export type Leaflet = {
  title: string;
  category: string;
  pdfUrl: string;
};

export const categories = [
  ${categoryNames}
];

export const leaflets: Leaflet[] = ${JSON.stringify(leaflets, null, 2)};
`;

  const tsPath = path.join(dataDir, 'bausLeaflets.ts');
  fs.writeFileSync(tsPath, tsContent);
  console.error(`Wrote ${tsPath}`);
}

(async () => {
  const all = [];
  for (const cat of categories) {
    const items = await scrapeCategory(cat);
    console.error(`${cat.name}: ${items.length} leaflets`);
    all.push(...items);
  }

  const seen = new Set();
  const deduped = all.filter((l) => {
    const k = l.category + '|' + l.title;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });

  console.error(`TOTAL: ${deduped.length} leaflets`);
  writeLeafletFiles(deduped);
})();
