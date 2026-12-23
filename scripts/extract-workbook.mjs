import fs from 'node:fs';
import path from 'node:path';
import { HTML_PATCHES, EXTRA_CHAPTER_REFS, MISSING_MASTER_RFCS } from './patches.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const SOURCE_HTML = path.join(ROOT, 'AI_Networks_and_Security_Workbook_v4.html');
const OUT_DIR = path.join(ROOT, 'public', 'data');
const CH_DIR = path.join(OUT_DIR, 'chapters');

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

let html = fs.readFileSync(SOURCE_HTML, 'utf8');

// ---------------------------------------------------------------------------
// 1. Apply verified factual, technical, CLI, citation & URL patches
// ---------------------------------------------------------------------------
const patchResults = [];
for (const p of HTML_PATCHES) {
  let count = 0;
  if (p.regex) {
    const matches = html.match(p.regex);
    count = matches ? matches.length : 0;
    if (count > 0) html = html.replace(p.regex, p.replace);
  } else if (p.global) {
    const parts = html.split(p.find);
    count = parts.length - 1;
    if (count > 0) html = parts.join(p.replace);
  } else {
    if (html.includes(p.find)) {
      html = html.replace(p.find, p.replace);
      count = 1;
    }
  }
  patchResults.push({
    id: p.id,
    severity: p.severity,
    chapter: p.chapter,
    summary: p.summary,
    appliedCount: count,
  });
  if (count === 0) {
    console.warn(`[WARN] Patch did not match: ${p.id} (${p.chapter})`);
  }
}

const appliedTotal = patchResults.filter((r) => r.appliedCount > 0).length;
console.log(`Applied ${appliedTotal}/${HTML_PATCHES.length} factual/citation patches.`);

// ---------------------------------------------------------------------------
// 2. Extract Hero diagram & Skills Map
// ---------------------------------------------------------------------------
const heroSvgMatch = html.match(/<header class="hero">[\s\S]*?(<svg class="dg"[\s\S]*?<\/svg>)[\s\S]*?<\/header>/);
const heroSvg = heroSvgMatch ? heroSvgMatch[1] : '';

const mapStart = html.indexOf('<div class="part" id="map">');
const firstPartStart = html.indexOf('<div class="part" id="part-');
const mapHtml = html.slice(mapStart, firstPartStart);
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
// 3. Extract Parts & Chapters (preserving exact order)
// ---------------------------------------------------------------------------
const mainStart = html.indexOf('<main>');
const quizStart = html.indexOf('<section id="quiz">');
const mainBody = html.slice(mainStart, quizStart);

// Tokenise into parts and chapters in document order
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
    // Part heading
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
    const lead = leadM ? stripTags(leadM[1]) : '';

    // Strip header elements (kick, h2, lead) and chapter footer (.chend)
    body = body
      .replace(/<p class="kick">[\s\S]*?<\/p>/, '')
      .replace(/<h2>[\s\S]*?<\/h2>/, '')
      .replace(/<p class="lead">[\s\S]*?<\/p>/, '')
      .replace(/<div class="chend">[\s\S]*?<\/div>\s*$/, '');

    // Extract .refs block
    const refs = [];
    const refsM = body.match(/<div class="refs">([\s\S]*?)<\/div>/);
    if (refsM) {
      let rIdx = 0;
      for (const li of refsM[1].matchAll(/<li[^>]*>([\s\S]*?)<\/li>/g)) {
        rIdx++;
        const urlM = li[1].match(/href="(https?:\/\/[^"]+)"/);
        const label = stripTags(li[1]);
        // Filter out known duplicate/off-topic orphan refs discovered in audit
        const url = urlM ? urlM[1] : '';
        if (slug === 'ch-sec-threat' && url.includes('SP.800-207')) continue;
        if (slug === 'ch-uec' && url.includes('arxiv.org/html/2508.08906')) continue;
        refs.push({
          num: refs.length + 1,
          label,
          url,
          addedByAudit: false,
        });
      }
      body = body.replace(refsM[0], '');
    }

    // Append verified extra references from audit (avoiding URL duplicates)
    const existingUrls = new Set(refs.map((r) => r.url));
    const extras = EXTRA_CHAPTER_REFS[`ch-${slug}`] || [];
    for (const ex of extras) {
      if (!existingUrls.has(ex.url)) {
        refs.push({
          num: refs.length + 1,
          label: ex.label,
          url: ex.url,
          addedByAudit: true,
        });
        existingUrls.add(ex.url);
      }
    }

    // Extract figures / SVG diagrams and replace them with clean markers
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
        caption: capM ? stripTags(capM[1]) : '',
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

    // Align extracted prose references from "this workbook" to website wording
    body = body
      .replace(/in the rest of this workbook/g, 'across the rest of this website')
      .replace(/in this workbook/g, 'on this website')
      .replace(/this workbook's/g, "this website's")
      .replace(/this workbook&#x27;s/g, 'this website&#x27;s')
      .replace(/the workbook's/g, "this website's")
      .replace(/the workbook&#x27;s/g, 'this website&#x27;s');
    const cleanLead = lead
      .replace(/in the rest of this workbook/g, 'across the rest of this website')
      .replace(/in this workbook/g, 'on this website');
    // Rewrite internal chapter links (#ch-xxx -> /chapter/xxx)
    body = body.replace(/href="#ch-([a-z0-9-]+)"/g, 'href="/chapter/$1"');

    // Extract H3 headings for "On this page" mini-TOC
    const headings = [];
    for (const h of body.matchAll(/<h3[^>]*id="([^"]+)"[^>]*>([\s\S]*?)<\/h3>/g)) {
      headings.push({
        id: h[1],
        text: stripTags(h[2]),
      });
    }

    // Word count & reading time
    const plain = stripTags(body);
    const words = (lead + ' ' + plain).split(/\s+/).filter(Boolean).length;
    const readMinutes = Math.max(2, Math.round(words / 210));

    const chapterPatches = patchResults.filter(
      (p) => p.appliedCount > 0 && p.chapter === `ch-${slug}`,
    );

    const meta = {
      slug,
      index: chaptersMeta.length + 1,
      numberLabel,
      kick,
      title,
      lead: cleanLead,
      partId: currentPart?.id || '',
      partTitle: currentPart?.title || '',
      readMinutes,
      wordCount: words,
      diagramCount: chapterDiagrams.length,
      refCount: refs.length,
      quizCount: quizCountBySlug.get(slug) || 0,
      patchCount: chapterPatches.length,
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
        patchCount: meta.patchCount,
      });
    }

    // Write individual chapter JSON for fast lazy loading
    fs.writeFileSync(
      path.join(CH_DIR, `${slug}.json`),
      JSON.stringify({
        ...meta,
        bodyHtml: body.trim(),
        diagrams: chapterDiagrams,
        references: refs,
        patches: chapterPatches,
      }),
    );

    // Add to lightweight search index
    searchIndex.push({
      type: 'chapter',
      id: slug,
      title: `${numberLabel}: ${title}`,
      part: currentPart?.title || '',
      snippet: cleanLead.slice(0, 220),
      keywords: [
        title,
        cleanLead,
        headings.map((h) => h.text).join(' '),
        plain.slice(0, 1200),
      ]
        .join(' ')
        .toLowerCase(),
    });
  }
}

// ---------------------------------------------------------------------------
// 4. Extract Quiz (448 questions)
// ---------------------------------------------------------------------------
const chMetaBySlug = new Map(chaptersMeta.map((c) => [c.slug, c]));
const seenQuestions = new Map();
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
  let explanation = fbM ? stripTags(fbM[1]) : '';

  // Apply verified factual & precision fixes on quiz questions/explanations
  if (id === 'q166' && options[0]?.includes('254 or 255')) {
    options[0] = 'That BGP packets arrive with TTL 255 (single-hop RFC 5082; or 254–255 with 1-hop tolerance)';
    explanation =
      'RFC 5082 (GTSM) sends with TTL 255 and accepts TTL 255 on strictly directly connected single-hop peers (or ≥ 255 − hops, e.g. 254–255 for 1-hop tolerance), blocking remote spoofing.';
  }
  if (id === 'q214' && options[3]?.includes('encrypts the whole payload')) {
    options[3] = 'TACACS+ uses TCP 49, separates AAA, and authorises per command (legacy body is MD5-obfuscated; use TLS 1.3 per RFC 9887)';
    explanation =
      'TACACS+ runs on TCP 49 and separates authentication, authorisation and accounting with per-command authorisation. Per RFC 8907 §10.1, legacy TACACS+ only MD5-obfuscates the body (no integrity protection), so modern deployments wrap it in TLS 1.3 (RFC 9887, TCP 300) or IPsec.';
  }
  if (id === 'q229' && explanation.includes('rnr_nak_retry_err')) {
    explanation =
      "The receiver returns an RNR NAK and the sender retries (recoverable RNR NAKs received are counted in rnr_nak_retry_err); if the RNR retry limit runs out, the sender's QP fails to Error state with completion status IBV_WC_RNR_RETRY_EXC_ERR.";
  }
  if (id === 'q405' && options[0]?.includes('over RDMA')) {
    options[0] = 'Moves data directly between storage and GPU memory (local NVMe PCIe DMA or remote RDMA), bypassing the CPU';
    explanation =
      'GPUDirect Storage enables direct DMA between GPU memory and local NVMe drives or remote RDMA / NVMe-oF storage, bypassing host CPU bounce buffers.';
  }
  if (id === 'q401' && explanation.includes('L2/L3')) {
    explanation =
      'ESUN defines Ethernet link/L2 switching and lossless foundations for scale-up networking (dropping the IP header in ESUN 1.0).';
  }

  const normQ = question.toLowerCase().trim();
  const duplicateOf = seenQuestions.has(normQ) ? seenQuestions.get(normQ) : null;
  if (!duplicateOf) seenQuestions.set(normQ, id);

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
    duplicateOf,
  };
});

// ---------------------------------------------------------------------------
// 5. Extract Glossary (385 terms)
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
// 6. Extract & Deduplicate Master Sources + Add Missing Inline RFCs
// ---------------------------------------------------------------------------
const srcStart = html.indexOf('<section id="sources"');
const srcEnd = html.indexOf('</section>', srcStart);
const srcHtml = html.slice(srcStart, srcEnd);

function classifySource(url, text) {
  if (/datatracker\.ietf\.org|rfc-editor\.org|\bRFC\s+\d+/i.test(url + ' ' + text)) return 'rfc';
  if (/arxiv\.org|doi\.org|usenix\.org|sigcomm|csail\.mit\.edu|deeplearningbook|rand\.org|cset|ox\.ac\.uk|iaps\.ai|batteringram/i.test(url + ' ' + text))
    return 'paper';
  if (/opencompute\.org|ultraethernet\.org|ualinkconsortium|infinibandta|oiforum|nist\.gov|trustedcomputinggroup|dmtf\.org|ieee|chipsalliance|mlcommons|infragraph|cisa\.gov|pmi\.org/i.test(url))
    return 'spec';
  return 'vendor';
}

const sourceByKey = new Map();
function canonicalKey(url) {
  const norm = url
    .replace(/\/$/, '')
    .replace('https://arxiv.org/pdf/', 'https://arxiv.org/abs/')
    .replace('https://arxiv.org/html/', 'https://arxiv.org/abs/')
    .replace(/v\d+$/, '');
  // Deduplicate Llama 3 Meta page vs arXiv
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
      addedByAudit: false,
    });
  }
}

// Add missing inline RFCs & key audited papers to master sources
for (const [num, title] of MISSING_MASTER_RFCS) {
  const url = `https://datatracker.ietf.org/doc/html/rfc${num}`;
  const key = canonicalKey(url);
  if (!sourceByKey.has(key)) {
    sourceByKey.set(key, {
      id: `src-${sourceByKey.size + 1}`,
      label: `RFC ${num}: ${title}`,
      url,
      category: 'rfc',
      addedByAudit: true,
    });
  }
}

for (const refs of Object.values(EXTRA_CHAPTER_REFS)) {
  for (const r of refs) {
    const key = canonicalKey(r.url);
    if (!sourceByKey.has(key)) {
      sourceByKey.set(key, {
        id: `src-${sourceByKey.size + 1}`,
        label: r.label,
        url: r.url,
        category: classifySource(r.url, r.label),
        addedByAudit: true,
      });
    }
  }
}

const sources = [...sourceByKey.values()].sort((a, b) => a.label.localeCompare(b.label));

// ---------------------------------------------------------------------------
// 7. Write all JSON data bundles
// ---------------------------------------------------------------------------
const manifest = {
  title: 'AI Networks & Network Security',
  subtitle:
    'This website aims to cover as much information as possible to build a strong, vendor-neutral understanding of AI networks and network security — from how neural networks learn to GPU fabrics, RDMA, RoCEv2, InfiniBand, Ultra Ethernet 1.1, routing, Linux internals, adversarial security, hardware attestation, and cluster delivery.',
  stats: {
    chapters: chaptersMeta.length,
    parts: parts.length,
    diagrams: allDiagrams.length,
    quizQuestions: quiz.length,
    glossaryTerms: glossary.length,
    sources: sources.length,
    errorsFixed: patchResults.filter((p) => p.severity === 'error' && p.appliedCount > 0).length,
    imprecisionsFixed: patchResults.filter((p) => p.severity === 'imprecision' && p.appliedCount > 0).length,
    citationUpgrades: patchResults.filter((p) => p.severity === 'citation' && p.appliedCount > 0).length,
  },
  heroDiagram: allDiagrams[0],
  skillsMap,
  parts,
  chapters: chaptersMeta,
};

const auditData = {
  auditedDate: '2026-12-23',
  sourceFile: 'AI_Networks_and_Security_Workbook_v4.html',
  verdict:
    'High technical accuracy with zero fabricated RFCs, arXiv IDs, or vendor URLs, and 448/448 verified quiz answer keys. Following dual-review cross-verification against primary RFCs and vendor manuals, 9 confirmed factual/math errors (plus 2 matching quiz cards Q214 & Q229), 21 technical precision refinements, and citation/URL hygiene improvements have been applied.',
  stats: manifest.stats,
  patches: patchResults,
  extraChapterRefsCount: Object.values(EXTRA_CHAPTER_REFS).reduce((acc, a) => acc + a.length, 0),
  missingMasterRfcsAdded: MISSING_MASTER_RFCS.length,
};

// Also index glossary & diagrams in searchIndex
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
fs.writeFileSync(path.join(OUT_DIR, 'audit.json'), JSON.stringify(auditData, null, 2));

console.log('Extraction complete:');
console.log(`  Parts: ${parts.length}, Chapters: ${chaptersMeta.length}`);
console.log(`  Diagrams: ${allDiagrams.length}`);
console.log(`  Quiz questions: ${quiz.length}`);
console.log(`  Glossary terms: ${glossary.length}`);
console.log(`  Master sources (deduplicated + enriched): ${sources.length}`);
console.log(`  Search index entries: ${searchIndex.length}`);
