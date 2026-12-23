import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Calculator, Copy, Network, Cpu, Activity, Gauge, BookOpen } from 'lucide-react';
import { useWorkbook } from '../context/WorkbookContext';

type CalcTab = 'clos' | 'collectives' | 'llm' | 'roce';

export function CalculatorsPage() {
  const { showToast } = useWorkbook();
  const [tab, setTab] = useState<CalcTab>('clos');

  // --- 1. Clos Fabric Sizer ---
  const [gpus, setGpus] = useState(4096);
  const [radix, setRadix] = useState(64);
  const [nicGbps, setNicGbps] = useState(800);
  const [oversub, setOversub] = useState(1);
  const [dacDownlinks, setDacDownlinks] = useState(true);
  const [opticWatts, setOpticWatts] = useState(16);

  // Compute Clos sizing (single-plane / per-rail equivalent for N endpoints)
  const downlinksPerLeaf = Math.floor((radix * oversub) / (oversub + 1));
  const uplinksPerLeaf = radix - downlinksPerLeaf;
  const maxTwoTierEndpoints = downlinksPerLeaf * radix;
  const isTwoTier = gpus <= maxTwoTierEndpoints;

  const leaves = Math.ceil(gpus / downlinksPerLeaf);
  const totalLeafUplinks = leaves * uplinksPerLeaf;
  const spines = isTwoTier
    ? Math.max(1, Math.ceil(totalLeafUplinks / radix))
    : Math.ceil(leaves / (radix / 2)) * (radix / 2);
  const superSpines = isTwoTier ? 0 : Math.ceil((spines * (radix / 2)) / radix);
  const totalSwitches = leaves + spines + superSpines;
  const totalLinks = gpus + totalLeafUplinks + (isTwoTier ? 0 : spines * (radix / 2));
  const opticalLinks = dacDownlinks ? totalLinks - gpus : totalLinks;
  const transceivers = opticalLinks * 2;
  const dacSavingsPct = totalLinks > 0 ? Math.round((gpus / totalLinks) * 100) : 0;
  const opticsKw = (transceivers * opticWatts) / 1000;

  // --- 2. Collectives & Ring AllReduce ---
  const [collGpus, setCollGpus] = useState(64);
  const [gpusPerNode, setGpusPerNode] = useState(8);
  const [tensorGB, setTensorGB] = useState(14);
  const [collNicGbps, setCollNicGbps] = useState(400);
  const [algbw, setAlgbw] = useState(190);

  const ringFactor = collGpus > 1 ? (2 * (collGpus - 1)) / collGpus : 1;
  const busbw = algbw * ringFactor;
  const nodeScaleOutGBs = (gpusPerNode * collNicGbps) / 8;
  const efficiencyPct = nodeScaleOutGBs > 0 ? Math.min(100, (busbw / nodeScaleOutGBs) * 100) : 0;
  const bytesPerGpuMoved = tensorGB * ringFactor;
  const idealTimeMs = nodeScaleOutGBs > 0 ? (bytesPerGpuMoved / nodeScaleOutGBs) * 1000 : 0;
  const ringSteps = Math.max(0, 2 * (collGpus - 1));
  const treeSteps = collGpus > 1 ? Math.ceil(2 * Math.log2(collGpus)) : 0;

  // --- 3. LLM Memory, KV Cache & Decode ---
  const [paramsB, setParamsB] = useState(70);
  const [layers, setLayers] = useState(80);
  const [kvHeads, setKvHeads] = useState(8);
  const [headDim, setHeadDim] = useState(128);
  const [seqLen, setSeqLen] = useState(8192);
  const [batchSize, setBatchSize] = useState(1);
  const [dtypeBytes, setDtypeBytes] = useState(2); // BF16 = 2, FP8 = 1
  const [gpuProfile, setGpuProfile] = useState<'h100' | 'h200' | 'b200' | 'mi300x'>('h100');
  const [tpGpus, setTpGpus] = useState(2); // Primer 3: 70B BF16 on 2× H100 80 GB

  const GPU_SPECS = {
    h100: { label: 'NVIDIA H100 SXM (80 GB · 3.35 TB/s)', vramGB: 80, hbmTBps: 3.35 },
    h200: { label: 'NVIDIA H200 SXM (141 GB · 4.8 TB/s)', vramGB: 141, hbmTBps: 4.8 },
    b200: { label: 'NVIDIA B200 (192 GB · 8.0 TB/s)', vramGB: 192, hbmTBps: 8.0 },
    mi300x: { label: 'AMD MI300X (192 GB · 5.3 TB/s)', vramGB: 192, hbmTBps: 5.3 },
  }[gpuProfile];

  const trainWeightsGB = paramsB * 2; // BF16 weights
  const trainGradsGB = paramsB * 2; // BF16 grads
  const trainOptGB = paramsB * 12; // FP32 master + m + v
  const trainTotalGB = trainWeightsGB + trainGradsGB + trainOptGB; // 16 B/param
  const kvBytesPerTok = 2 * layers * kvHeads * headDim * dtypeBytes;
  const kvKiBPerTok = kvBytesPerTok / 1024;
  const kvTotalBytes = kvBytesPerTok * seqLen * batchSize;
  const kvGiB = kvTotalBytes / 1024 ** 3;
  const kvGB = kvTotalBytes / 1e9;
  const inferWeightsGB = paramsB * dtypeBytes;
  const totalVramGB = tpGpus * GPU_SPECS.vramGB;
  const memPerGpuGB = (inferWeightsGB + kvGB) / tpGpus;
  const fitsInVram = memPerGpuGB <= GPU_SPECS.vramGB;
  const minGpusNeeded = Math.max(1, Math.ceil((inferWeightsGB + kvGB) / GPU_SPECS.vramGB));
  const kvHeadroomTotalGB = Math.max(0, totalVramGB - inferWeightsGB);
  const aggregateHbmGBs = tpGpus * GPU_SPECS.hbmTBps * 1000;
  const bytesReadPerDecodeStepGB = inferWeightsGB + kvGB;
  const maxDecodeTokPerSecPerUser =
    fitsInVram && bytesReadPerDecodeStepGB > 0 ? aggregateHbmGBs / bytesReadPerDecodeStepGB : 0;

  // --- 4. RoCEv2 PFC Headroom, BDP & NCCL_IB_TC ---
  const [linkGbps, setLinkGbps] = useState(800);
  const [rttUs, setRttUs] = useState(2); // Single-link RTT: 100 m fibre (~1 µs wire + ~1 µs PHY/FEC/reaction)
  const [mtu, setMtu] = useState(4200);
  const [dscp, setDscp] = useState(26);
  const [ectBit, setEctBit] = useState<0 | 2>(2); // ECT(0)=2, none=0

  const bdpBytes = ((linkGbps * 1e9) / 8) * (rttUs * 1e-6);
  const headroomBytes = bdpBytes + 2 * mtu + 8192; // single-link wire in-flight + 2×MTU reaction + switch pipeline margin
  const counterWrapMs = (2 ** 32 / ((linkGbps * 1e9) / 8)) * 1000;
  const ncclIbTc = (dscp << 2) | ectBit;
  const ncclSnippet = `export NCCL_IB_TC=${ncclIbTc}  # DSCP ${dscp} (<<2 = ${dscp << 2})${ectBit ? ' + ECT(0)' : ''}`;

  const copyText = (text: string) => {
    navigator.clipboard
      ?.writeText(text)
      .then(() => showToast('Copied to clipboard'))
      .catch(() => showToast('Copy failed'));
  };

  return (
    <div className="page-wrap">
      <div className="page-header">
        <p className="page-kicker">Interactive Engineering Tools</p>
        <h1 className="page-title">AI Network &amp; Fabric Calculators</h1>
        <p className="page-sub">
          Sanity-check Clos switch counts, optical power budgets, collective <code>busbw</code>, LLM KV-cache memory,
          WAN/DC bandwidth-delay products, PFC headroom, and <code>NCCL_IB_TC</code> DSCP mappings using the exact
          formulas covered on this website.
        </p>
      </div>

      <div className="filter-bar" role="tablist" aria-label="Calculator selector">
        {(
          [
            ['clos', 'Clos Fabric Sizer', Network],
            ['collectives', 'Collectives & Ring AllReduce', Activity],
            ['llm', 'LLM Memory & KV Cache', Cpu],
            ['roce', 'BDP, PFC & NCCL_IB_TC', Gauge],
          ] as [CalcTab, string, typeof Network][]
        ).map(([id, label, Icon]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            className={`btn${tab === id ? ' btn-primary' : ''}`}
            onClick={() => setTab(id)}
          >
            <Icon size={15} />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* ================================================================ */}
      {/* TAB 1: CLOS FABRIC SIZER                                         */}
      {/* ================================================================ */}
      {tab === 'clos' && (
        <section className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 18 }}>
            <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800, display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <Calculator size={18} color="var(--brand)" /> Clos AI Fabric Sizer
            </h2>
            <div style={{ display: 'flex', gap: 8 }}>
              <Link to="/chapter/topo" className="btn btn-sm">
                <BookOpen size={13} /> Ch 3: Topologies
              </Link>
              <Link to="/chapter/rack-power" className="btn btn-sm">
                <BookOpen size={13} /> Ch 70: Optics Power
              </Link>
            </div>
          </div>

          <div className="calc-grid">
            <label className="calc-field">
              <span>GPU / NIC Endpoints: <strong>{gpus.toLocaleString()}</strong></span>
              <input type="range" min={128} max={32768} step={128} value={gpus} onChange={(e) => setGpus(Number(e.target.value))} />
            </label>

            <label className="calc-field">
              <span>Switch Radix (ports)</span>
              <select className="input-control" value={radix} onChange={(e) => setRadix(Number(e.target.value))}>
                <option value={64}>64 ports (e.g. 51.2T 64×800G / 102.4T 64×1.6T)</option>
                <option value={128}>128 ports (e.g. 51.2T 128×400G / 102.4T 128×800G)</option>
                <option value={256}>256 ports (e.g. 102.4T 256×400G)</option>
                <option value={512}>512 ports (e.g. 51.2T 512×100G / 102.4T 512×200G)</option>
              </select>
            </label>

            <label className="calc-field">
              <span>Port Speed</span>
              <select className="input-control" value={nicGbps} onChange={(e) => setNicGbps(Number(e.target.value))}>
                <option value={400}>400 Gb/s (50 GB/s)</option>
                <option value={800}>800 Gb/s (100 GB/s)</option>
                <option value={1600}>1.6 Tb/s (200 GB/s)</option>
              </select>
            </label>

            <label className="calc-field">
              <span>Oversubscription Ratio</span>
              <select className="input-control" value={oversub} onChange={(e) => setOversub(Number(e.target.value))}>
                <option value={1}>1:1 Non-blocking (AI back-end standard)</option>
                <option value={2}>2:1 Oversubscribed</option>
                <option value={3}>3:1 Oversubscribed (front-end typical)</option>
              </select>
            </label>

            <label className="calc-field">
              <span>Optic Module Power: <strong>{opticWatts} W</strong></span>
              <input type="range" min={6} max={30} step={1} value={opticWatts} onChange={(e) => setOpticWatts(Number(e.target.value))} />
            </label>

            <label className="calc-field" style={{ justifyContent: 'center' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                <input type="checkbox" checked={dacDownlinks} onChange={(e) => setDacDownlinks(e.target.checked)} />
                <span>
                  Use passive copper DACs on server–leaf downlinks (saves ~{dacSavingsPct}% of optics in this{' '}
                  {isTwoTier ? '2-tier' : '3-tier'} design)
                </span>
              </span>
            </label>
          </div>

          <div className="stats-strip" style={{ marginTop: 22, marginBottom: 0 }}>
            <div className="stat-card">
              <div className="stat-value" style={{ color: 'var(--brand)' }}>{isTwoTier ? '2-Tier' : '3-Tier'}</div>
              <div className="stat-label">Fabric depth (2-tier max: {maxTwoTierEndpoints.toLocaleString()})</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{totalSwitches.toLocaleString()}</div>
              <div className="stat-label">
                Switches ({leaves} leaf + {spines} spine{superSpines ? ` + ${superSpines} super` : ''})
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{totalLinks.toLocaleString()}</div>
              <div className="stat-label">Total cables/links ({((gpus * nicGbps) / 1000).toLocaleString()} Tb/s edge)</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{transceivers.toLocaleString()}</div>
              <div className="stat-label">Optical transceivers</div>
            </div>
            <div className="stat-card">
              <div className="stat-value" style={{ color: 'var(--acc)' }}>
                {opticsKw >= 1000 ? `${(opticsKw / 1000).toFixed(2)} MW` : `${opticsKw.toFixed(1)} kW`}
              </div>
              <div className="stat-label">Continuous optics power alone</div>
            </div>
          </div>
        </section>
      )}

      {/* ================================================================ */}
      {/* TAB 2: COLLECTIVES & RING ALLREDUCE                              */}
      {/* ================================================================ */}
      {tab === 'collectives' && (
        <section className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 18 }}>
            <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800 }}>Collectives &amp; Ring AllReduce (algbw ↔ busbw)</h2>
            <Link to="/chapter/collectives" className="btn btn-sm">
              <BookOpen size={13} /> Ch 2: Collectives
            </Link>
          </div>

          <div className="calc-grid">
            <label className="calc-field">
              <span>GPUs in Collective (N): <strong>{collGpus}</strong></span>
              <input type="range" min={2} max={1024} step={2} value={collGpus} onChange={(e) => setCollGpus(Number(e.target.value))} />
            </label>
            <label className="calc-field">
              <span>GPUs per Server Node</span>
              <select className="input-control" value={gpusPerNode} onChange={(e) => setGpusPerNode(Number(e.target.value))}>
                <option value={1}>1 GPU/node (single-rail test)</option>
                <option value={4}>4 GPUs/node</option>
                <option value={8}>8 GPUs/node (DGX / HGX standard)</option>
              </select>
            </label>
            <label className="calc-field">
              <span>Per-GPU Scale-Out NIC Rate</span>
              <select className="input-control" value={collNicGbps} onChange={(e) => setCollNicGbps(Number(e.target.value))}>
                <option value={200}>200 Gb/s (25 GB/s)</option>
                <option value={400}>400 Gb/s (50 GB/s)</option>
                <option value={800}>800 Gb/s (100 GB/s)</option>
              </select>
            </label>
            <label className="calc-field">
              <span>Observed nccl-tests algbw: <strong>{algbw} GB/s</strong></span>
              <input type="range" min={10} max={800} step={5} value={algbw} onChange={(e) => setAlgbw(Number(e.target.value))} />
            </label>
            <label className="calc-field">
              <span>Gradient Tensor Size (M): <strong>{tensorGB} GB</strong></span>
              <input type="range" min={0.5} max={140} step={0.5} value={tensorGB} onChange={(e) => setTensorGB(Number(e.target.value))} />
            </label>
          </div>

          <div className="stats-strip" style={{ marginTop: 22, marginBottom: 0 }}>
            <div className="stat-card">
              <div className="stat-value" style={{ color: 'var(--brand)' }}>{busbw.toFixed(1)} GB/s</div>
              <div className="stat-label">busbw = algbw × 2(N−1)/N</div>
            </div>
            <div className="stat-card">
              <div className="stat-value" style={{ color: efficiencyPct > 85 ? 'var(--good)' : 'var(--warn)' }}>
                {efficiencyPct.toFixed(1)}%
              </div>
              <div className="stat-label">of {nodeScaleOutGBs} GB/s node scale-out ceiling</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{bytesPerGpuMoved.toFixed(1)} GB</div>
              <div className="stat-label">Total bytes moved per GPU (AllReduce)</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{idealTimeMs.toFixed(1)} ms</div>
              <div className="stat-label">Ideal transfer time at full node line rate</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{ringSteps} vs {treeSteps}</div>
              <div className="stat-label">Latency steps: Ring vs. Double Tree</div>
            </div>
          </div>
        </section>
      )}

      {/* ================================================================ */}
      {/* TAB 3: LLM MEMORY, KV CACHE & DECODE                             */}
      {/* ================================================================ */}
      {tab === 'llm' && (
        <section className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 18 }}>
            <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800 }}>LLM Training Memory, KV Cache &amp; Decode Speed</h2>
            <div style={{ display: 'flex', gap: 8 }}>
              <Link to="/chapter/dl-math" className="btn btn-sm">
                <BookOpen size={13} /> Primer 3: Math
              </Link>
              <Link to="/chapter/ver-infer" className="btn btn-sm">
                <BookOpen size={13} /> Ch 52: Inference
              </Link>
            </div>
          </div>

          <div className="calc-grid">
            <label className="calc-field">
              <span>Model Parameters: <strong>{paramsB}B</strong></span>
              <input type="range" min={7} max={405} step={1} value={paramsB} onChange={(e) => setParamsB(Number(e.target.value))} />
            </label>
            <label className="calc-field">
              <span>Transformer Layers: <strong>{layers}</strong></span>
              <input type="range" min={24} max={128} step={2} value={layers} onChange={(e) => setLayers(Number(e.target.value))} />
            </label>
            <label className="calc-field">
              <span>KV Heads (GQA): <strong>{kvHeads}</strong></span>
              <input type="range" min={2} max={64} step={2} value={kvHeads} onChange={(e) => setKvHeads(Number(e.target.value))} />
            </label>
            <label className="calc-field">
              <span>Head Dimension</span>
              <select className="input-control" value={headDim} onChange={(e) => setHeadDim(Number(e.target.value))}>
                <option value={64}>64</option>
                <option value={128}>128 (standard Llama/GPT)</option>
                <option value={256}>256</option>
              </select>
            </label>
            <label className="calc-field">
              <span>Sequence Length: <strong>{seqLen.toLocaleString()} tokens</strong></span>
              <input type="range" min={1024} max={131072} step={1024} value={seqLen} onChange={(e) => setSeqLen(Number(e.target.value))} />
            </label>
            <label className="calc-field">
              <span>Concurrent Sequences (Batch): <strong>{batchSize}</strong></span>
              <input type="range" min={1} max={128} step={1} value={batchSize} onChange={(e) => setBatchSize(Number(e.target.value))} />
            </label>
            <label className="calc-field">
              <span>Inference / KV Precision</span>
              <select className="input-control" value={dtypeBytes} onChange={(e) => setDtypeBytes(Number(e.target.value))}>
                <option value={2}>BF16 / FP16 (2 bytes)</option>
                <option value={1}>FP8 (1 byte)</option>
              </select>
            </label>
            <label className="calc-field">
              <span>GPU Model (VRAM &amp; HBM Bandwidth)</span>
              <select
                className="input-control"
                value={gpuProfile}
                onChange={(e) => setGpuProfile(e.target.value as 'h100' | 'h200' | 'b200' | 'mi300x')}
              >
                <option value="h100">NVIDIA H100 SXM (80 GB · 3.35 TB/s)</option>
                <option value="h200">NVIDIA H200 SXM (141 GB · 4.8 TB/s)</option>
                <option value="b200">NVIDIA B200 (192 GB · 8.0 TB/s)</option>
                <option value="mi300x">AMD MI300X (192 GB · 5.3 TB/s)</option>
              </select>
            </label>
            <label className="calc-field">
              <span>Tensor-Parallel GPUs (Inference): <strong>{tpGpus} × GPU ({totalVramGB} GB total VRAM)</strong></span>
              <select className="input-control" value={tpGpus} onChange={(e) => setTpGpus(Number(e.target.value))}>
                <option value={1}>1 GPU (single GPU)</option>
                <option value={2}>2 GPUs (TP=2)</option>
                <option value={4}>4 GPUs (TP=4)</option>
                <option value={8}>8 GPUs (TP=8, full NVLink node)</option>
                <option value={16}>16 GPUs (TP=16 / NVL rack)</option>
              </select>
            </label>
          </div>

          <div className="stats-strip" style={{ marginTop: 22, marginBottom: 0 }}>
            <div className="stat-card">
              <div className="stat-value">{trainTotalGB.toLocaleString()} GB</div>
              <div className="stat-label">Adam mixed-precision training state (16 B/param)</div>
            </div>
            <div className="stat-card">
              <div className="stat-value" style={{ color: 'var(--brand)' }}>{kvKiBPerTok.toFixed(0)} KiB</div>
              <div className="stat-label">KV cache / token ({(kvBytesPerTok / 1000).toFixed(1)} KB decimal)</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{kvGiB.toFixed(2)} GiB</div>
              <div className="stat-label">Active KV cache ({kvGB.toFixed(2)} GB decimal)</div>
            </div>
            <div className="stat-card">
              <div className="stat-value" style={{ color: fitsInVram ? 'var(--ink)' : 'var(--bad)' }}>
                {memPerGpuGB.toFixed(1)} / {GPU_SPECS.vramGB} GB
              </div>
              <div className="stat-label">
                {fitsInVram
                  ? `Weights + KV / GPU (${kvHeadroomTotalGB.toFixed(0)} GB total KV room)`
                  : `Exceeds VRAM — needs ≥ ${minGpusNeeded} GPUs (or FP8)`}
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-value" style={{ color: fitsInVram ? 'var(--good)' : 'var(--bad)' }}>
                {fitsInVram ? `${maxDecodeTokPerSecPerUser.toFixed(1)} tok/s` : 'OOM'}
              </div>
              <div className="stat-label">
                {fitsInVram
                  ? `HBM-ceiling decode on ${tpGpus} GPU${tpGpus > 1 ? 's' : ''} (before TP sync overhead)`
                  : `${(inferWeightsGB + kvGB).toFixed(0)} GB does not fit in ${totalVramGB} GB VRAM`}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ================================================================ */}
      {/* TAB 4: ROCEV2 BDP, PFC HEADROOM & NCCL_IB_TC                     */}
      {/* ================================================================ */}
      {tab === 'roce' && (
        <section className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 18 }}>
            <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800 }}>BDP, PFC Headroom &amp; NCCL_IB_TC Converter</h2>
            <div style={{ display: 'flex', gap: 8 }}>
              <Link to="/chapter/roce" className="btn btn-sm">
                <BookOpen size={13} /> Ch 8: RoCEv2
              </Link>
              <Link to="/chapter/scale-across" className="btn btn-sm">
                <BookOpen size={13} /> Ch 72: Scale-Across
              </Link>
            </div>
          </div>

          <div className="calc-grid">
            <label className="calc-field">
              <span>Link Speed</span>
              <select className="input-control" value={linkGbps} onChange={(e) => setLinkGbps(Number(e.target.value))}>
                <option value={100}>100 Gb/s</option>
                <option value={200}>200 Gb/s</option>
                <option value={400}>400 Gb/s</option>
                <option value={800}>800 Gb/s</option>
                <option value={1600}>1.6 Tb/s</option>
              </select>
            </label>
            <label className="calc-field">
              <span>
                Single-Link Round-Trip Delay (one hop):{' '}
                <strong>{rttUs >= 1000 ? `${(rttUs / 1000).toFixed(1)} ms` : `${rttUs} µs`}</strong>
              </span>
              <input
                type="range"
                min={0.5}
                max={2000}
                step={rttUs < 20 ? 0.5 : rttUs < 200 ? 2 : 20}
                value={rttUs}
                onChange={(e) => setRttUs(Number(e.target.value))}
              />
              <div style={{ display: 'flex', gap: 6, marginTop: 4, flexWrap: 'wrap' }}>
                <button type="button" className="chip" onClick={() => setRttUs(0.8)}>3 m DAC (0.8 µs)</button>
                <button type="button" className="chip" onClick={() => setRttUs(2)}>100 m fibre (2 µs)</button>
                <button type="button" className="chip" onClick={() => setRttUs(6.5)}>500 m fibre (6.5 µs)</button>
                <button type="button" className="chip" onClick={() => setRttUs(22)}>2 km campus (22 µs)</button>
                <button type="button" className="chip" onClick={() => setRttUs(1000)}>100 km metro (1 ms)</button>
              </div>
              <span style={{ fontSize: 12, color: 'var(--mut)' }}>
                PFC is hop-by-hop: headroom depends on one link&apos;s round-trip delay (wire + PHY/FEC/reaction), not whole-fabric RTT.
              </span>
            </label>
            <label className="calc-field">
              <span>MTU (bytes): <strong>{mtu}</strong></span>
              <input type="range" min={1500} max={9216} step={100} value={mtu} onChange={(e) => setMtu(Number(e.target.value))} />
            </label>
            <label className="calc-field">
              <span>6-bit DSCP Codepoint: <strong>{dscp}</strong></span>
              <input type="range" min={0} max={63} step={1} value={dscp} onChange={(e) => setDscp(Number(e.target.value))} />
              <div style={{ display: 'flex', gap: 6, marginTop: 4 }}>
                <button type="button" className="chip" onClick={() => setDscp(26)}>AF31 (26)</button>
                <button type="button" className="chip" onClick={() => setDscp(24)}>CS3 (24)</button>
                <button type="button" className="chip" onClick={() => setDscp(46)}>EF (46)</button>
                <button type="button" className="chip" onClick={() => setDscp(48)}>CS6 (48)</button>
              </div>
            </label>
            <label className="calc-field">
              <span>ECN Bits in Traffic Class</span>
              <select className="input-control" value={ectBit} onChange={(e) => setEctBit(Number(e.target.value) as 0 | 2)}>
                <option value={2}>ECT(0) = 10₂ (+2) — standard for RoCEv2 ECN</option>
                <option value={0}>Not-ECT = 00₂ (+0)</option>
              </select>
            </label>
          </div>

          <div className="stats-strip" style={{ marginTop: 22 }}>
            <div className="stat-card">
              <div className="stat-value" style={{ color: 'var(--brand)' }}>
                {bdpBytes >= 1e6 ? `${(bdpBytes / 1e6).toFixed(2)} MB` : `${(bdpBytes / 1000).toFixed(1)} KB`}
              </div>
              <div className="stat-label">Wire bandwidth-delay product (BDP)</div>
            </div>
            <div className="stat-card">
              <div className="stat-value" style={{ color: headroomBytes > 5e6 ? 'var(--warn)' : 'var(--good)' }}>
                {headroomBytes >= 1e6 ? `${(headroomBytes / 1e6).toFixed(2)} MB` : `${(headroomBytes / 1000).toFixed(1)} KB`}
              </div>
              <div className="stat-label">
                Min. per-link PFC headroom{' '}
                {headroomBytes > 5e6 ? '(needs deep-buffer VOQ switch or PFC-free CC)' : '(fits shallow-buffer DC port)'}
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{counterWrapMs.toFixed(1)} ms</div>
              <div className="stat-label">32-bit byte counter wrap time at {linkGbps}G</div>
            </div>
            <div className="stat-card">
              <div className="stat-value" style={{ color: 'var(--acc)' }}>{ncclIbTc}</div>
              <div className="stat-label">NCCL_IB_TC (8-bit ToS = {dscp}×4+{ectBit})</div>
            </div>
          </div>

          <div className="card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', padding: '12px 16px', background: 'var(--panel)' }}>
            <code style={{ border: 0, background: 'transparent', fontSize: 13.5 }}>{ncclSnippet}</code>
            <button type="button" className="btn btn-sm" onClick={() => copyText(ncclSnippet)}>
              <Copy size={13} /> Copy
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
