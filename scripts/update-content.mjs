// Applies all verified primary-source factual/citation fixes from the deep review,
// merges vendors2 into Part 4 (Vendors and platforms), adds the 4 new referenced chapters
// (rack-power, sec-multitenant, scale-across, k8s-ai), and rebuilds manifest/diagrams/quiz/glossary/sources/search-index.

import fs from 'node:fs';
import path from 'node:path';
import { NEW_CHAPTERS } from './new-chapters.mjs';

const DATA_DIR = path.resolve(import.meta.dirname, '..', 'public', 'data');
const CH_DIR = path.join(DATA_DIR, 'chapters');

function readJson(rel) {
  return JSON.parse(fs.readFileSync(path.join(DATA_DIR, rel), 'utf8'));
}
function writeJson(rel, obj) {
  fs.writeFileSync(path.join(DATA_DIR, rel), JSON.stringify(obj));
}
function stripTags(s) {
  return (s || '')
    .replace(/<svg[\s\S]*?<\/svg>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function patchChapter(slug, fn) {
  const ch = readJson(`chapters/${slug}.json`);
  fn(ch);
  const plain = stripTags(ch.bodyHtml);
  ch.wordCount = (ch.lead + ' ' + plain).split(/\s+/).filter(Boolean).length;
  ch.readMinutes = Math.max(2, Math.round(ch.wordCount / 210));
  ch.refCount = (ch.references || []).length;
  ch.diagramCount = (ch.diagrams || []).length;
  writeJson(`chapters/${slug}.json`, ch);
  return ch;
}

function replaceOrWarn(str, find, repl, label) {
  if (!str.includes(find)) {
    console.warn(`[WARN] Missing target in ${label}: ${find.slice(0, 80)}`);
    return str;
  }
  return str.replace(find, repl);
}

// ============================================================================
// 1. Apply verified factual, technical & citation fixes to existing chapters
// ============================================================================

// 1a. dl-arch: fix Megatron-LM scatter/gather vs NCCL PXN conflation + minor precision notes
patchChapter('dl-arch', (ch) => {
  ch.bodyHtml = replaceOrWarn(
    ch.bodyHtml,
    'All eight rails carry the transfer at once: the same idea as NCCL&#x27;s PXN in <a href="/chapter/collectives">chapter 2</a>.',
    'All eight rails carry the transfer at once without duplicating the replicated tensor (unlike NCCL&#x27;s PXN in <a href="/chapter/collectives">chapter 2</a>, which routes a single GPU&#x27;s send across local NVLink to a peer GPU&#x27;s NIC to stay on the destination rail).',
    'dl-arch PXN',
  );
  ch.bodyHtml = replaceOrWarn(
    ch.bodyHtml,
    'For 128K-token sequences it ran 8 × 16 × 16 × 8 = 16,384 GPUs',
    'For 128K-token sequences Llama 3 405B ran 8 × 16 × 16 × 8 = 16,384 GPUs',
    'dl-arch Llama 405B',
  );
  ch.bodyHtml = replaceOrWarn(
    ch.bodyHtml,
    '128 times more partitions made AllToAll only about nine times larger',
    '128 times more partitions on TPU v3&#x27;s 2D torus made AllToAll only about nine times larger',
    'dl-arch GShard 2D torus',
  );
});

// 1b. dl-math: clarify H100 SXM
patchChapter('dl-math', (ch) => {
  ch.bodyHtml = replaceOrWarn(
    ch.bodyHtml,
    'An NVIDIA H100 claims 1,979 TFLOP/s',
    'An NVIDIA H100 SXM claims 1,979 TFLOP/s',
    'dl-math H100 SXM',
  );
});

// 1c. cases: fix MRC 50k-GPU T0 switch transceiver flap vs NIC transceiver SPOF + Fire-Flyer 2
patchChapter('cases', (ch) => {
  ch.bodyHtml = replaceOrWarn(
    ch.bodyHtml,
    'The weak point is the NIC&#x27;s own transceiver, which every plane shares. One burst of flaps cut a 50,000-GPU job&#x27;s throughput by about 25% for a minute; a transceiver that stays down breaks its connections.',
    'In one production incident, a T0 (leaf) switch optical transceiver rapidly flapped all four of its connected links and cut a 50,000-GPU job&#x27;s throughput by about 25% for roughly a minute—yet MRC rode out the event without crashing the job or evicting nodes. The remaining single point of failure across all planes is the NIC&#x27;s own optical transceiver: a hard failure there breaks that NIC&#x27;s connections across every plane.',
    'cases MRC T0 flap',
  );
  ch.bodyHtml = replaceOrWarn(
    ch.bodyHtml,
    'Fire-Flyer is a cluster of 10,000 PCIe A100 GPUs.',
    'Fire-Flyer 2 is a cluster of 10,000 PCIe A100 GPUs.',
    'cases Fire-Flyer 2',
  );
  ch.bodyHtml = replaceOrWarn(
    ch.bodyHtml,
    'about 80% of a DGX-A100&#x27;s performance',
    'about 83% of a DGX-A100&#x27;s performance',
    'cases Fire-Flyer 83%',
  );
  ch.bodyHtml = replaceOrWarn(
    ch.bodyHtml,
    'and runs without DCQCN.',
    'and disables InfiniBand congestion control (which the paper refers to as DCQCN).',
    'cases Fire-Flyer DCQCN',
  );
});

// 1d. dp-meta: fix CCLX -> NCCLX (with AMD RCCLX) & first author Si et al. + canonical arXiv:2510.20171
patchChapter('dp-meta', (ch) => {
  ch.bodyHtml = replaceOrWarn(
    ch.bodyHtml,
    'Its library, CCLX (with NVIDIA and AMD versions)',
    'Its library, NCCLX (with an AMD counterpart, RCCLX, and custom CTran transport)',
    'dp-meta NCCLX',
  );
  ch.bodyHtml = ch.bodyHtml.replaceAll(
    'https://minlanyu.seas.harvard.edu/writeup/sigcomm26.pdf',
    'https://arxiv.org/abs/2510.20171',
  );
  ch.bodyHtml = ch.bodyHtml.replaceAll('Zeng et al. (Meta):', 'Si et al. (Meta):');
  for (const r of ch.references) {
    if (r.url.includes('minlanyu.seas.harvard.edu')) {
      r.url = 'https://arxiv.org/abs/2510.20171';
      r.label = 'Si et al. (Meta): Collective Communication for 100k+ GPUs (arXiv:2510.20171 / SIGCOMM 2026)';
    }
  }
});

// 1e. uec: MRC supports RDMA Write and Write-with-Immediate
patchChapter('uec', (ch) => {
  ch.bodyHtml = replaceOrWarn(
    ch.bodyHtml,
    'Unordered arrival, direct placement; RDMA writes only',
    'Unordered arrival, direct placement; RDMA Write and Write-with-Immediate only',
    'uec MRC write-with-imm',
  );
});

// 1f. nvidia: Technion Spectrum-X 378 Gb/s on a 400G four-plane cluster
patchChapter('nvidia', (ch) => {
  ch.bodyHtml = replaceOrWarn(
    ch.bodyHtml,
    'On a four-plane cluster the slowest 1% of flows still reached 377 Gb/s, 98% of line rate',
    'On a 400G four-plane cluster the slowest 1% of flows still reached 378 Gb/s (377.8 Gbps, ~98% of effective 400G line rate)',
    'nvidia 378 Gbps 400G',
  );
});

// 1g. drain: fix wrong-topic Juniper multipath URL to Junos routing policy actions doc
patchChapter('drain', (ch) => {
  const badUrl = 'https://www.juniper.net/documentation/us/en/software/junos/bgp/topics/topic-map/load-balancing-bgp-session.html';
  const goodUrl = 'https://www.juniper.net/documentation/us/en/software/junos/routing-policy/topics/concept/policy-routing-policies-actions-overview.html';
  ch.bodyHtml = ch.bodyHtml.replaceAll(badUrl, goodUrl);
  for (const r of ch.references) {
    if (r.url === badUrl) {
      r.url = goodUrl;
      r.label = 'HPE Juniper Junos: Routing Policy Actions (AS-path prepend, local preference and BGP draining)';
    }
  }
});

// 1h. topo: update UALink ref to primary UALink 2.0 PR
patchChapter('topo', (ch) => {
  const oldUrl = 'https://www.tomshardware.com/tech-industry/ualink-has-nvidias-nvlink-in-the-crosshairs-final-specs-support-up-to-1-024-gpus-with-200-gt-s-bandwidth';
  const newUrl = 'https://ualinkconsortium.org/wp-content/uploads/2026/04/UALink-2.0-Specification-PR_FINAL.pdf';
  ch.bodyHtml = ch.bodyHtml.replaceAll(oldUrl, newUrl);
  ch.bodyHtml = ch.bodyHtml.replaceAll('UALink 1.0 specification overview', 'UALink Consortium: UALink 2.0 specification (April 2026)');
  for (const r of ch.references) {
    if (r.url === oldUrl) {
      r.url = newUrl;
      r.label = 'UALink Consortium: UALink 2.0 specification (April 2026)';
    }
  }
});

// 1i. vendors2: fix truncated Celestica NASDAQ URL, refine Cisco/Juniper/DriveNets/Helios, move to Part 4
const CELESTICA_OLD = 'https://www.nasdaq.com/press-release/celestica-introduces-new-family-16tbe-data-center-switches-power-ai-ml-clusters-2025';
const CELESTICA_NEW = 'https://www.globenewswire.com/news-release/2025/10/10/2961730/0/en/Celestica-Introduces-New-Family-of-1-6TbE-Data-Center-Switches-to-Power-AI-ML-Clusters.html';

patchChapter('vendors2', (ch) => {
  ch.partId = 'part-vendors-and-platforms';
  ch.partTitle = 'Vendors and platforms';
  ch.kick = `${ch.numberLabel} · Vendors and platforms`;

  ch.bodyHtml = ch.bodyHtml.replaceAll(CELESTICA_OLD, CELESTICA_NEW);
  ch.bodyHtml = replaceOrWarn(
    ch.bodyHtml,
    'Silicon One G300 (102.4 Tb/s, announced February 2026) in new N9000 and 8000 systems',
    'Silicon One G200/G202 (51.2 Tb/s) and G300 (102.4 Tb/s, announced February 2026) in N9000 and 8000 systems',
    'vendors2 G200/G202',
  );
  ch.bodyHtml = replaceOrWarn(
    ch.bodyHtml,
    '<strong>Approximate Fair Drop (AFD)</strong>: a Cisco feature that finds the high-bandwidth flows and marks only those, leaving small flows alone.',
    '<strong>Approximate Fair Drop (AFD)</strong>: a Cisco AQM feature (using Elephant Trap) that identifies high-bandwidth elephant flows and probabilistically drops—or, on ECN-enabled no-drop RoCEv2 queues, ECN-marks—only those flows, leaving small flows alone.',
    'vendors2 AFD',
  );
  ch.bodyHtml = replaceOrWarn(
    ch.bodyHtml,
    'QFX5250: 102.4 Tb/s on Tomahawk 6, liquid-cooled, described as Ultra Ethernet Transport ready',
    'QFX5250: 102.4 Tb/s on Tomahawk 6 (available in both liquid-cooled ORv3 and air-cooled models), described as Ultra Ethernet Transport ready',
    'vendors2 QFX5250 cooling',
  );
  ch.bodyHtml = replaceOrWarn(
    ch.bodyHtml,
    '<td>Junos, on Broadcom Tomahawk and Trident silicon in the QFX range',
    '<td>Junos OS Evolved (on Tomahawk/Trident QFX switches such as QFX5240/QFX5250) and HPE Juniper SONiC on QFX5252',
    'vendors2 Junos OS Evolved',
  );
  ch.bodyHtml = replaceOrWarn(
    ch.bodyHtml,
    'joined by UALink over Ethernet, with up to 260 TB/s in total',
    'joined by UALink over Ethernet, with up to 260 TB/s aggregate scale-up bandwidth',
    'vendors2 Helios 260 TB/s',
  );
  ch.bodyHtml = replaceOrWarn(
    ch.bodyHtml,
    'on Broadcom Jericho white boxes.',
    'on Broadcom Jericho (leaf/NCP) and Ramon (fabric/NCF) white boxes (Network Cloud-AI).',
    'vendors2 DriveNets',
  );

  // Fix Ref [16] Celestica URL & remove uncited orphan Ref [19] (MRC already cited via [10])
  ch.references = ch.references
    .filter((r) => !(r.num === 19 && r.url.includes('2605.04333')))
    .map((r, i) => ({
      ...r,
      num: i + 1,
      url: r.url === CELESTICA_OLD ? CELESTICA_NEW : r.url,
    }));
});

// ============================================================================
// 2. Write the 4 brand-new chapters & update manifest, diagrams, quiz, glossary, sources, search-index
// ============================================================================
const manifest = readJson('manifest.json');
const diagrams = readJson('diagrams.json');
const quiz = readJson('quiz.json');
const glossary = readJson('glossary.json');
const sources = readJson('sources.json');
const searchIndex = readJson('search-index.json');

// 2a. Move vendors2 from Part 17 into Part 4 (right before compare)
const part17Idx = manifest.parts.findIndex((p) => p.id === 'part-more-vendors');
const part4 = manifest.parts.find((p) => p.id === 'part-vendors-and-platforms');
if (part17Idx !== -1 && part4) {
  const v2Nav = manifest.parts[part17Idx].chapters.find((c) => c.slug === 'vendors2');
  if (v2Nav && !part4.chapters.some((c) => c.slug === 'vendors2')) {
    const compareIdx = part4.chapters.findIndex((c) => c.slug === 'compare');
    if (compareIdx !== -1) part4.chapters.splice(compareIdx, 0, v2Nav);
    else part4.chapters.push(v2Nav);
  }
  manifest.parts.splice(part17Idx, 1);
  manifest.parts.forEach((p, idx) => (p.index = idx + 1));
}
// Update vendors2 meta in manifest.chapters
const v2Meta = manifest.chapters.find((c) => c.slug === 'vendors2');
if (v2Meta) {
  v2Meta.partId = 'part-vendors-and-platforms';
  v2Meta.partTitle = 'Vendors and platforms';
  v2Meta.kick = `${v2Meta.numberLabel} · Vendors and platforms`;
}

// 2b. Fix quiz q473 & q483 + update vendors2 quiz partId/partTitle
for (const q of quiz) {
  if (q.id === 'q473') {
    q.explanation = 'The library is called NCCLX (with an AMD counterpart, RCCLX, and custom CTran transport); 265 seconds was NCCL\'s time.';
  }
  if (q.id === 'q483' && !q.question.includes('same port speed')) {
    q.question = 'A 64-port leaf (all ports at the same speed) serves 32 GPUs and has 4 links to each of 8 spines. Is it non-blocking?';
  }
  if (q.chapterSlug === 'vendors2') {
    q.partId = 'part-vendors-and-platforms';
    q.partTitle = 'Vendors and platforms';
  }
}

// 2c. Update sources.json: fix Celestica, Juniper, Meta SIGCOMM 2026 URLs + classify trade press as 'press'
function classifySource(url, label) {
  if (/datatracker\.ietf\.org\/doc\/(html\/)?draft-/i.test(url)) return 'spec';
  if (/datatracker\.ietf\.org|rfc-editor\.org|\bRFC\s+\d+/i.test(url + ' ' + label)) return 'rfc';
  if (/arxiv\.org|doi\.org|usenix\.org|sigcomm|cs\.fsu\.edu|pmc\.ncbi\.nlm\.nih\.gov|paperieee|csail\.mit\.edu|deeplearningbook|rand\.org|cset|ox\.ac\.uk|iaps\.ai|batteringram/i.test(url + ' ' + label))
    return 'paper';
  if (/opencompute\.org|ultraethernet\.org|mpi-forum\.org|ualinkconsortium|infinibandta|oiforum|nist\.gov|ashrae\.org|trustedcomputinggroup|dmtf\.org|ieee|chipsalliance|mlcommons|infragraph|cisa\.gov|pmi\.org|kubernetes\.io|kueue\.sigs\.k8s\.io|slurm\.schedmd\.com/i.test(url))
    return 'spec';
  if (/tomshardware\.com|convergedigest\.com|nand-research\.com|datacenterdynamics\.com|servethehome\.com|techblog\.comsoc\.org|globenewswire\.com|nasdaq\.com/i.test(url))
    return 'press';
  return 'vendor';
}

const srcMap = new Map();
for (const s of sources) {
  let url = s.url;
  let label = s.label;
  if (url === CELESTICA_OLD) url = CELESTICA_NEW;
  if (url.includes('load-balancing-bgp-session.html')) {
    url = 'https://www.juniper.net/documentation/us/en/software/junos/routing-policy/topics/concept/policy-routing-policies-actions-overview.html';
    label = 'HPE Juniper Junos: Routing Policy Actions (AS-path prepend, local preference and BGP draining)';
  }
  if (url.includes('minlanyu.seas.harvard.edu')) {
    url = 'https://arxiv.org/abs/2510.20171';
    label = 'Si et al. (Meta): Collective Communication for 100k+ GPUs (arXiv:2510.20171 / SIGCOMM 2026)';
  }
  const key = url.replace(/\/$/, '').toLowerCase();
  if (!srcMap.has(key)) {
    srcMap.set(key, {
      id: `src-${srcMap.size + 1}`,
      label,
      url,
      category: classifySource(url, label),
    });
  }
}

// 2d. Add the 4 new chapters (idempotently — skip if already present)
const existingSlugs = new Set(manifest.chapters.map((c) => c.slug));
const existingDiagIds = new Set(diagrams.map((d) => d.id));
const existingQuizIds = new Set(quiz.map((q) => q.id));
const existingGlossaryTerms = new Set(glossary.map((g) => g.term.toLowerCase()));

for (const nc of NEW_CHAPTERS) {
  const plain = stripTags(nc.bodyHtml);
  const wordCount = (nc.lead + ' ' + plain).split(/\s+/).filter(Boolean).length;
  const readMinutes = Math.max(3, Math.round(wordCount / 210));

  const diagramObj = {
    ...nc.diagram,
    index: diagrams.length + 1,
    chapterSlug: nc.slug,
    chapterTitle: nc.title,
    partId: nc.partId,
    partTitle: nc.partTitle,
    isHero: false,
  };

  const chapterMeta = {
    slug: nc.slug,
    index: manifest.chapters.length + 1,
    numberLabel: nc.numberLabel,
    kick: nc.kick,
    title: nc.title,
    lead: nc.lead,
    leadHtml: nc.leadHtml,
    partId: nc.partId,
    partTitle: nc.partTitle,
    readMinutes,
    wordCount,
    diagramCount: 1,
    refCount: nc.references.length,
    quizCount: nc.quiz.length,
    headings: nc.headings,
  };

  // Write individual chapter JSON
  writeJson(`chapters/${nc.slug}.json`, {
    ...chapterMeta,
    bodyHtml: nc.bodyHtml,
    diagrams: [diagramObj],
    references: nc.references,
  });

  // Insert into manifest.parts & manifest.chapters
  if (!existingSlugs.has(nc.slug)) {
    const part = manifest.parts.find((p) => p.id === nc.partId);
    if (part) {
      const navEntry = {
        slug: nc.slug,
        numberLabel: nc.numberLabel,
        title: nc.title,
        readMinutes,
        diagramCount: 1,
        quizCount: nc.quiz.length,
      };
      const afterIdx = part.chapters.findIndex((c) => c.slug === nc.insertAfterSlug);
      if (afterIdx !== -1) part.chapters.splice(afterIdx + 1, 0, navEntry);
      else part.chapters.push(navEntry);
    }
    manifest.chapters.push(chapterMeta);
    existingSlugs.add(nc.slug);

    // Add to Skills Map
    const smRow = manifest.skillsMap.find((r) => r.area === nc.skillsArea);
    if (smRow && !smRow.chapters.some((c) => c.slug === nc.slug)) {
      smRow.chapters.push({
        slug: nc.slug,
        label: `${nc.numberLabel.replace('Chapter ', '')}. ${nc.title}`,
      });
    }

    // Add to Search Index
    searchIndex.push({
      type: 'chapter',
      id: nc.slug,
      title: `${nc.numberLabel}: ${nc.title}`,
      part: nc.partTitle,
      snippet: nc.lead.slice(0, 220),
      keywords: [nc.title, nc.lead, nc.headings.map((h) => h.text).join(' '), plain.slice(0, 1200)]
        .join(' ')
        .toLowerCase(),
    });
  }

  // Add Diagram
  if (!existingDiagIds.has(diagramObj.id)) {
    diagrams.push(diagramObj);
    existingDiagIds.add(diagramObj.id);
    searchIndex.push({
      type: 'diagram',
      id: diagramObj.id,
      chapterSlug: nc.slug,
      title: diagramObj.title,
      part: nc.partTitle,
      snippet: diagramObj.caption,
      keywords: `${diagramObj.title} ${diagramObj.caption} ${nc.title}`.toLowerCase(),
    });
  }

  // Add Quiz questions
  for (const q of nc.quiz) {
    if (!existingQuizIds.has(q.id)) {
      quiz.push({
        id: q.id,
        num: quiz.length + 1,
        chapterSlug: nc.slug,
        chapterTitle: nc.title,
        chapterNumber: nc.numberLabel,
        partId: nc.partId,
        partTitle: nc.partTitle,
        question: q.question,
        options: q.options,
        answerIndex: q.answerIndex,
        explanation: q.explanation,
      });
      existingQuizIds.add(q.id);
    }
  }

  // Add Glossary terms
  for (const g of nc.glossary) {
    if (!existingGlossaryTerms.has(g.term.toLowerCase())) {
      const id = `g-${glossary.length + 1}`;
      glossary.push({
        id,
        term: g.term,
        letter: g.term[0].toUpperCase().match(/[A-Z]/) ? g.term[0].toUpperCase() : '#',
        definition: g.definition,
        chapterSlug: nc.slug,
        chapterRef: nc.numberLabel,
        partTitle: nc.partTitle,
      });
      existingGlossaryTerms.add(g.term.toLowerCase());
      searchIndex.push({
        type: 'glossary',
        id,
        title: g.term,
        part: nc.numberLabel,
        snippet: g.definition,
        keywords: `${g.term} ${g.definition}`.toLowerCase(),
      });
    }
  }

  // Add Sources
  for (const ref of nc.references) {
    const key = ref.url.replace(/\/$/, '').toLowerCase();
    if (!srcMap.has(key)) {
      srcMap.set(key, {
        id: `src-${srcMap.size + 1}`,
        label: ref.label,
        url: ref.url,
        category: classifySource(ref.url, ref.label),
      });
    }
  }
}

// Re-order manifest.chapters in Part order so Prev/Next navigation follows the sidebar cleanly!
const metaBySlug = new Map(manifest.chapters.map((c) => [c.slug, c]));
const orderedChapters = [];
for (const part of manifest.parts) {
  for (const chNav of part.chapters) {
    const full = metaBySlug.get(chNav.slug);
    if (full) {
      full.index = orderedChapters.length + 1;
      orderedChapters.push(full);
    }
  }
}
manifest.chapters = orderedChapters;

// Sort glossary & sources cleanly
glossary.sort((a, b) => a.term.localeCompare(b.term));
const sortedSources = [...srcMap.values()].sort((a, b) => a.label.localeCompare(b.label));

// Update manifest stats
manifest.stats = {
  chapters: manifest.chapters.length,
  parts: manifest.parts.length,
  diagrams: diagrams.length,
  quizQuestions: quiz.length,
  glossaryTerms: glossary.length,
  sources: sortedSources.length,
};

writeJson('manifest.json', manifest);
writeJson('diagrams.json', diagrams);
writeJson('quiz.json', quiz);
writeJson('glossary.json', glossary);
writeJson('sources.json', sortedSources);
writeJson('search-index.json', searchIndex);

console.log('Content update complete:');
console.log(JSON.stringify(manifest.stats, null, 2));
