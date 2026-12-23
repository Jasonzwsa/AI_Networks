import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const SOURCE_HTML = path.join(ROOT, 'AI_Networks_and_Security_Workbook_v7.html');
const OUT_DIR = path.join(ROOT, 'public', 'data');
const CH_DIR = path.join(OUT_DIR, 'chapters');

if (!fs.existsSync(SOURCE_HTML)) {
  if (fs.existsSync(path.join(OUT_DIR, 'manifest.json'))) {
    console.log('Source HTML not present; using committed public/data/ JSON bundles.');
    process.exit(0);
  }
  console.error('Error: Neither source HTML nor public/data/manifest.json found.');
  process.exit(1);
}

fs.mkdirSync(CH_DIR, { recursive: true });

function decodeEntities(str) {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&#39;/g, "'")
    .replace(/&#8201;/g, ' ')
    .replace(/&nbsp;/g, ' ');
}

function stripTags(str) {
  return decodeEntities(
    str
      .replace(/<svg[\s\S]*?<\/svg>/g, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim(),
  );
}

function alignWebsiteWording(str) {
  return str
    .replace(/in the rest of this workbook/gi, 'across the rest of this website')
    .replace(/in this workbook/gi, 'on this website')
    .replace(/this workbook's/gi, "this website's")
    .replace(/this workbook&#x27;s/gi, 'this website&#x27;s')
    .replace(/the workbook's/gi, "this website's")
    .replace(/the workbook&#x27;s/gi, 'this website&#x27;s')
    .replace(/for this workbook/gi, 'for this website')
    .replace(/This workbook was written/g, 'This website was written');
}

let html = fs.readFileSync(SOURCE_HTML, 'utf8');

// Standardise RFC links onto datatracker.ietf.org for consistency
html = html.replace(
  /https:\/\/www\.rfc-editor\.org\/rfc\/rfc(\d+)\.html/g,
  'https://datatracker.ietf.org/doc/html/rfc$1',
);

// ---------------------------------------------------------------------------
// 1. Extract Hero diagram & Skills Map
// ---------------------------------------------------------------------------
const heroSvgMatch = html.match(/<header class="hero">[\s\S]*?(<svg class="dg"[\s\S]*?<\/svg>)[\s\S]*?<\/header>/);
const heroSvg = heroSvgMatch ? heroSvgMatch[1] : '';

const mapStart = html.indexOf('<div class="part" id="map">');
const firstPartStart = html.indexOf('<div class="part" id="part-');
const mapHtml = html.slice(mapStart, firstPartStart);
const checkingClaimM = mapHtml.match(/<p><strong>Checking a claim\.<\/strong>[\s\S]*?<\/p>/);
const checkingClaimHtml = checkingClaimM ? alignWebsiteWording(checkingClaimM[0]) : '';
const skillsMap = [];
for (const row of mapHtml.matchAll(/<tr><td>([\s\S]*?)<\/td><td>([\s\S]*?)<\/td><\/tr>/g)) {
  const area = stripTags(row[1]);
  const links = [...row[2].matchAll(/<a href="#ch-([^"]+)">([\s\S]*?)<\/a>/g)].map((m) => ({
    slug: m[1],
    label: stripTags(m[2]),
  }));
  skillsMap.push({ area, chapters: links });
}

// ---------------------------------------------------------------------------
// 2. Extract Parts & Chapters (preserving exact order)
// ---------------------------------------------------------------------------
const mainStart = html.indexOf('<main>');
const quizStart = html.indexOf('<section id="quiz">');
const mainBody = html.slice(mainStart, quizStart);

const tokenRe =
  /<div class="part" id="(part-[^"]+)">[\s\S]*?<h2>([\s\S]*?)<\/h2><\/div>|<section class="ch" id="ch-([^"]+)">([\s\S]*?)<\/section>/g;

const parts = [];
const chaptersMeta = [];
const allDiagrams = [];
const searchIndex = [];

if (heroSvg) {
  const vbM = heroSvg.match(/viewBox="([^"]+)"/);
  const labelM = heroSvg.match(/aria-label="([^"]+)"/);
  allDiagrams.push({
    id: 'diag-hero-fournet',
    title: labelM ? decodeEntities(labelM[1]) : 'The four networks of a GPU cluster',
    caption: 'Overview of the four physically and operationally distinct networks in a modern GPU cluster.',
    viewBox: vbM ? vbM[1] : '0 0 760 420',
    svg: heroSvg,
    chapterSlug: 'why',
    chapterTitle: 'What makes AI networks different',
    partId: 'part-foundations',
    partTitle: 'Foundations',
    isHero: true,
    nodeCount: (heroSvg.match(/<rect|<circle/g) || []).length,
    edgeCount: (heroSvg.match(/<line|<path/g) || []).length,
  });
}

let currentPart = null;
let diagCounter = 0;

// Pre-extract quiz counts per chapter
const quizEnd = html.indexOf('</section>', quizStart);
const quizHtml = html.slice(quizStart, quizEnd);
const quizRawParts = quizHtml.split('<div class="qc"').slice(1);
const quizCountBySlug = new Map();
for (const chunk of quizRawParts) {
  const chM = chunk.slice(0, chunk.indexOf('>')).match(/data-ch="([^"]+)"/);
  if (chM) quizCountBySlug.set(chM[1], (quizCountBySlug.get(chM[1]) || 0) + 1);
}

for (const m of mainBody.matchAll(tokenRe)) {
  if (m[1]) {
    currentPart = {
      id: m[1],
      index: parts.length + 1,
      title: stripTags(m[2]),
      chapters: [],
    };
    parts.push(currentPart);
  } else if (m[3]) {
    const slug = m[3];
    let body = m[4];

    const kickM = body.match(/<p class="kick">([\s\S]*?)<\/p>/);
    const titleM = body.match(/<h2>([\s\S]*?)<\/h2>/);
    const leadM = body.match(/<p class="lead">([\s\S]*?)<\/p>/);

    const kick = kickM ? stripTags(kickM[1]) : '';
    const numberLabel = kick.split('·')[0].trim();
    const title = titleM ? stripTags(titleM[1]) : slug;
    const leadHtml = leadM
      ? alignWebsiteWording(leadM[1]).replace(/href="#ch-([a-z0-9-]+)"/g, 'href="/chapter/$1"').trim()
      : '';
    const lead = alignWebsiteWording(leadM ? stripTags(leadM[1]) : '');

    // Strip header elements and chapter footer
    body = body
      .replace(/<p class="kick">[\s\S]*?<\/p>/, '')
      .replace(/<h2>[\s\S]*?<\/h2>/, '')
      .replace(/<p class="lead">[\s\S]*?<\/p>/, '')
      .replace(/<div class="chend">[\s\S]*?<\/div>\s*$/, '');

    // Extract .refs block
    const refs = [];
    const refsM = body.match(/<div class="refs">([\s\S]*?)<\/div>/);
    if (refsM) {
      for (const li of refsM[1].matchAll(/<li[^>]*>([\s\S]*?)<\/li>/g)) {
        const urlM = li[1].match(/href="(https?:\/\/[^"]+)"/);
        const label = stripTags(li[1]);
        const url = urlM ? urlM[1] : '';
        refs.push({
          num: refs.length + 1,
          label,
          url,
        });
      }
      body = body.replace(refsM[0], '');
    }

    // Extract figures / SVG diagrams and replace with React mount markers
    const chapterDiagrams = [];
    body = body.replace(/<figure class="fig">([\s\S]*?)<\/figure>/g, (full, inner) => {
      const svgM = inner.match(/<svg class="dg"[\s\S]*?<\/svg>/);
      if (!svgM) return full;
      diagCounter++;
      const diagId = `diag-${slug}-${chapterDiagrams.length + 1}`;
      const svg = svgM[0];
      const vbM = svg.match(/viewBox="([^"]+)"/);
      const labelM = svg.match(/aria-label="([^"]+)"/);
      const capM = inner.match(/<figcaption>([\s\S]*?)<\/figcaption>/);
      const diagram = {
        id: diagId,
        index: diagCounter,
        title: labelM ? decodeEntities(labelM[1]) : `${title} diagram ${chapterDiagrams.length + 1}`,
        caption: capM ? alignWebsiteWording(stripTags(capM[1])) : '',
        captionHtml: capM
          ? alignWebsiteWording(capM[1]).replace(/href="#ch-([a-z0-9-]+)"/g, 'href="/chapter/$1"').trim()
          : '',
        viewBox: vbM ? vbM[1] : '0 0 800 320',
        svg,
        chapterSlug: slug,
        chapterTitle: title,
        partId: currentPart?.id || '',
        partTitle: currentPart?.title || '',
        isHero: false,
        nodeCount: (svg.match(/<rect|<circle/g) || []).length,
        edgeCount: (svg.match(/<line|<path/g) || []).length,
      };
      chapterDiagrams.push(diagram);
      allDiagrams.push(diagram);
      return `<div data-diagram-id="${diagId}"></div>`;
    });

    // Align wording and rewrite internal chapter links (#ch-xxx -> /chapter/xxx)
    body = alignWebsiteWording(body);
    body = body.replace(/href="#ch-([a-z0-9-]+)"/g, 'href="/chapter/$1"');

    // Extract H3 headings for "On This Page" mini-TOC
    const headings = [];
    for (const h of body.matchAll(/<h3[^>]*id="([^"]+)"[^>]*>([\s\S]*?)<\/h3>/g)) {
      headings.push({
        id: h[1],
        text: stripTags(h[2]),
      });
    }

    const plain = stripTags(body);
    const words = (lead + ' ' + plain).split(/\s+/).filter(Boolean).length;
    const readMinutes = Math.max(2, Math.round(words / 210));

    const meta = {
      slug,
      index: chaptersMeta.length + 1,
      numberLabel,
      kick,
      title,
      lead,
      leadHtml,
      partId: currentPart?.id || '',
      partTitle: currentPart?.title || '',
      readMinutes,
      wordCount: words,
      diagramCount: chapterDiagrams.length,
      refCount: refs.length,
      quizCount: quizCountBySlug.get(slug) || 0,
      headings,
    };

    chaptersMeta.push(meta);
    if (currentPart) {
      currentPart.chapters.push({
        slug,
        numberLabel,
        title,
        readMinutes,
        diagramCount: chapterDiagrams.length,
        quizCount: meta.quizCount,
      });
    }

    fs.writeFileSync(
      path.join(CH_DIR, `${slug}.json`),
      JSON.stringify({
        ...meta,
        bodyHtml: body.trim(),
        diagrams: chapterDiagrams,
        references: refs,
      }),
    );

    searchIndex.push({
      type: 'chapter',
      id: slug,
      title: `${numberLabel}: ${title}`,
      part: currentPart?.title || '',
      snippet: lead.slice(0, 220),
      keywords: [
        title,
        lead,
        headings.map((h) => h.text).join(' '),
        plain.slice(0, 1200),
      ]
        .join(' ')
        .toLowerCase(),
    });
  }
}

// ---------------------------------------------------------------------------
// 3. Extract Quiz
// ---------------------------------------------------------------------------
const chMetaBySlug = new Map(chaptersMeta.map((c) => [c.slug, c]));
const quiz = quizRawParts.map((chunk, idx) => {
  const tagEnd = chunk.indexOf('>');
  const attrs = chunk.slice(0, tagEnd);
  const body = chunk.slice(tagEnd + 1);
  const id = attrs.match(/id="([^"]+)"/)?.[1] || `q${String(idx + 1).padStart(3, '0')}`;
  const ch = attrs.match(/data-ch="([^"]+)"/)?.[1] || '';
  const answerIndex = Number(attrs.match(/data-a="(\d+)"/)?.[1] ?? -1);
  const question = stripTags(body.match(/<p class="qt">([\s\S]*?)<\/p>/)?.[1] || '');
  const options = [...body.matchAll(/<button[^>]*data-i="(\d+)"[^>]*><b>[^<]*<\/b><span>([\s\S]*?)<\/span><\/button>/g)].map(
    (o) => stripTags(o[2]),
  );
  const fbM = body.match(/<div class="fb"[^>]*><p class="verdict"><\/p><p>([\s\S]*?)<\/p>/);
  const explanation = fbM ? stripTags(fbM[1]) : '';

  const chInfo = chMetaBySlug.get(ch);
  return {
    id,
    num: idx + 1,
    chapterSlug: ch,
    chapterTitle: chInfo?.title || ch,
    chapterNumber: chInfo?.numberLabel || '',
    partId: chInfo?.partId || '',
    partTitle: chInfo?.partTitle || '',
    question,
    options,
    answerIndex,
    explanation,
  };
});

// ---------------------------------------------------------------------------
// 4. Extract Glossary
// ---------------------------------------------------------------------------
const glossStart = html.indexOf('<section id="glossary">');
const glossEnd = html.indexOf('</section>', glossStart);
const glossHtml = html.slice(glossStart, glossEnd);
const glossary = [...glossHtml.matchAll(/<div class="gi"[^>]*><dt>([\s\S]*?)<\/dt><dd>([\s\S]*?)<\/dd><\/div>/g)].map(
  (m, idx) => {
    const term = stripTags(m[1]);
    const ddHtml = m[2];
    const linkM = ddHtml.match(/<a href="#ch-([^"]+)">([\s\S]*?)<\/a>/);
    const definition = stripTags(ddHtml.replace(/<a href="#ch-[^"]+">[\s\S]*?<\/a>/, '')).trim();
    const chapterSlug = linkM ? linkM[1] : '';
    const chapterRef = linkM ? stripTags(linkM[2]) : '';
    const chInfo = chMetaBySlug.get(chapterSlug);
    return {
      id: `g-${idx + 1}`,
      term,
      letter: term[0]?.toUpperCase().match(/[A-Z]/) ? term[0].toUpperCase() : '#',
      definition,
      chapterSlug,
      chapterRef,
      partTitle: chInfo?.partTitle || '',
    };
  },
);

// ---------------------------------------------------------------------------
// 5. Extract & Deduplicate Master Sources
// ---------------------------------------------------------------------------
const srcStart = html.indexOf('<section id="sources"');
const srcEnd = html.indexOf('</section>', srcStart);
const srcFullHtml = html.slice(srcStart, srcEnd);
const creditsIdx = srcFullHtml.indexOf('<h3 id="credits"');
const srcHtml = creditsIdx !== -1 ? srcFullHtml.slice(0, creditsIdx) : srcFullHtml;
const creditsListM = creditsIdx !== -1 ? srcFullHtml.slice(creditsIdx).match(/<ul>([\s\S]*?)<\/ul>/) : null;
const creditsHtml = creditsListM ? alignWebsiteWording(`<ul>${creditsListM[1]}</ul>`) : '';
const footerM = html.match(/<footer>([\s\S]*?)<\/footer>/);
const disclaimer = footerM
  ? stripTags(footerM[1].replace(/<a href="#credits">[\s\S]*?<\/a>\.?/g, '')).trim()
  : 'Configuration snippets are illustrative and vary by software release; validate them in a lab or digital twin. Product facts are as announced by each vendor. Sources are checked to December 2026.';

function classifySource(url, text) {
  // IETF Internet-Drafts are work in progress, not RFCs: keep them out of the RFC category
  if (/datatracker\.ietf\.org\/doc\/(html\/)?draft-/i.test(url)) return 'spec';
  if (/datatracker\.ietf\.org|rfc-editor\.org|\bRFC\s+\d+/i.test(url + ' ' + text)) return 'rfc';
  if (/arxiv\.org|doi\.org|usenix\.org|sigcomm|cs\.fsu\.edu|pmc\.ncbi\.nlm\.nih\.gov|paperieee|csail\.mit\.edu|deeplearningbook|rand\.org|cset|ox\.ac\.uk|iaps\.ai|batteringram/i.test(url + ' ' + text))
    return 'paper';
  if (/opencompute\.org|ultraethernet\.org|mpi-forum\.org|ualinkconsortium|infinibandta|oiforum|nist\.gov|trustedcomputinggroup|dmtf\.org|ieee|chipsalliance|mlcommons|infragraph|cisa\.gov|pmi\.org|ashrae\.org|kubernetes\.io|kueue\.sigs\.k8s\.io/i.test(url))
    return 'spec';
  if (/servethehome\.com|nextplatform\.com|semianalysis\.com|datacenterdynamics\.com|theregister\.com|sdxcentral\.com|networkworld\.com|globenewswire\.com|businesswire\.com|prnewswire\.com/i.test(url))
    return 'press';
  return 'vendor';
}

const sourceByKey = new Map();
function canonicalKey(url) {
  const norm = url
    .replace(/\/$/, '')
    .replace('https://arxiv.org/pdf/', 'https://arxiv.org/abs/')
    .replace('https://arxiv.org/html/', 'https://arxiv.org/abs/')
    .replace(/v\d+$/, '');
  if (norm === 'https://arxiv.org/abs/2407.21783') return 'llama3-herd';
  if (norm === 'https://ai.meta.com/research/publications/the-llama-3-herd-of-models') return 'llama3-herd';
  return norm.toLowerCase();
}

for (const li of srcHtml.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/g)) {
  const urlM = li[1].match(/href="(https?:\/\/[^"]+)"/);
  if (!urlM) continue;
  let url = urlM[1];
  if (url.includes('arxiv.org/pdf/2508.08906') || url.includes('arxiv.org/html/2508.08906')) {
    url = 'https://arxiv.org/abs/2508.08906';
  }
  const label = stripTags(li[1]);
  const key = canonicalKey(url);
  if (!sourceByKey.has(key)) {
    sourceByKey.set(key, {
      id: `src-${sourceByKey.size + 1}`,
      label,
      url,
      category: classifySource(url, label),
    });
  }
}

const sources = [...sourceByKey.values()].sort((a, b) => a.label.localeCompare(b.label));

// ---------------------------------------------------------------------------
// 6. Write JSON data bundles
// ---------------------------------------------------------------------------
const manifest = {
  title: 'AI Networks & Network Security',
  subtitle:
    'This website aims to cover as much information as possible to build a strong, vendor-neutral understanding of AI networks and network security — from how neural networks learn to GPU fabrics, RDMA, RoCEv2, InfiniBand, Ultra Ethernet 1.1, routing, streaming telemetry, Linux internals, adversarial security, hardware attestation, and cluster delivery.',
  stats: {
    chapters: chaptersMeta.length,
    parts: parts.length,
    diagrams: allDiagrams.length,
    quizQuestions: quiz.length,
    glossaryTerms: glossary.length,
    sources: sources.length,
  },
  heroDiagram: allDiagrams[0],
  checkingClaimHtml,
  creditsHtml,
  disclaimer,
  skillsMap,
  parts,
  chapters: chaptersMeta,
};

for (const g of glossary) {
  searchIndex.push({
    type: 'glossary',
    id: g.id,
    title: g.term,
    part: g.chapterRef || 'Glossary',
    snippet: g.definition,
    keywords: `${g.term} ${g.definition}`.toLowerCase(),
  });
}
for (const d of allDiagrams) {
  searchIndex.push({
    type: 'diagram',
    id: d.id,
    chapterSlug: d.chapterSlug,
    title: d.title,
    part: d.partTitle,
    snippet: d.caption,
    keywords: `${d.title} ${d.caption} ${d.chapterTitle}`.toLowerCase(),
  });
}

fs.writeFileSync(path.join(OUT_DIR, 'manifest.json'), JSON.stringify(manifest));
fs.writeFileSync(path.join(OUT_DIR, 'diagrams.json'), JSON.stringify(allDiagrams));
fs.writeFileSync(path.join(OUT_DIR, 'quiz.json'), JSON.stringify(quiz));
fs.writeFileSync(path.join(OUT_DIR, 'glossary.json'), JSON.stringify(glossary));
fs.writeFileSync(path.join(OUT_DIR, 'sources.json'), JSON.stringify(sources));
fs.writeFileSync(path.join(OUT_DIR, 'search-index.json'), JSON.stringify(searchIndex));

console.log('Extraction complete (v7):');
console.log(`  Parts: ${parts.length}, Chapters: ${chaptersMeta.length}`);
console.log(`  Diagrams: ${allDiagrams.length}`);
console.log(`  Quiz questions: ${quiz.length}`);
console.log(`  Glossary terms: ${glossary.length}`);
console.log(`  Master sources: ${sources.length}`);
console.log(`  Search index entries: ${searchIndex.length}`);
