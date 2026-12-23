import { useEffect, useState } from 'react';
import { Play, Pause, SkipForward, RotateCcw, Zap } from 'lucide-react';

export interface SimulatorProps {
  animated: boolean;
  speed: number;
}

// ============================================================================
// 1. Four Networks of a GPU Cluster — Interactive Traffic Layer Explorer
// ============================================================================
function FourNetworksSimulator({ animated, speed }: SimulatorProps) {
  type Layer = 'all' | 'scaleup' | 'scaleout' | 'frontend' | 'oob';
  const [layer, setLayer] = useState<Layer>('all');
  const dur = (base: number) => `${(base / speed).toFixed(2)}s`;

  const showUp = layer === 'all' || layer === 'scaleup';
  const showOut = layer === 'all' || layer === 'scaleout';
  const showFront = layer === 'all' || layer === 'frontend';
  const showOob = layer === 'all' || layer === 'oob';

  return (
    <div className="sim-wrap">
      <div className="sim-controls-bar">
        <span style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--mut)' }}>Isolate traffic plane:</span>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {(
            [
              ['all', 'All 4 Networks'],
              ['scaleup', 'Scale-Up (NVLink)'],
              ['scaleout', 'Scale-Out (RDMA Rails)'],
              ['frontend', 'Front-End (TCP/IP)'],
              ['oob', 'Out-of-Band (Mgmt)'],
            ] as [Layer, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={`chip${layer === id ? ' active' : ''}`}
              onClick={() => setLayer(id)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <svg className="sim-svg" viewBox="0 0 780 410" role="img" aria-label="Interactive four networks of a GPU cluster">
        {/* Spines */}
        {[150, 300, 450, 600].map((x, i) => (
          <g key={i} opacity={showOut ? 1 : 0.22}>
            <rect x={x} y={24} width={110} height={34} rx={8} fill="var(--panel)" stroke="var(--brand)" strokeWidth={1.5} />
            <text x={x + 55} y={46} textAnchor="middle" fill="var(--ink)" fontSize={13} fontWeight={700}>
              Spine {i + 1}
            </text>
          </g>
        ))}

        {/* Rail Leaves */}
        {[60, 230, 400, 570].map((x, i) => (
          <g key={i} opacity={showOut ? 1 : 0.22}>
            <rect
              x={x}
              y={104}
              width={130}
              height={34}
              rx={8}
              fill={i === 0 ? 'var(--brand-soft)' : 'var(--panel)'}
              stroke={i === 0 ? 'var(--brand)' : 'var(--line-strong)'}
              strokeWidth={1.5}
            />
            <text x={x + 65} y={126} textAnchor="middle" fill="var(--ink)" fontSize={12.5} fontWeight={700}>
              Leaf · Rail {i}
            </text>
            {[205, 355, 505, 655].map((sx, si) => {
              const p = `M ${x + 65} 104 L ${sx} 58`;
              return (
                <g key={si}>
                  <path d={p} stroke="var(--line-strong)" strokeWidth={1.1} fill="none" />
                  {animated && showOut && (i + si) % 2 === 0 && (
                    <circle r={3.2} fill="var(--brand)">
                      <animateMotion dur={dur(1.6 + (si % 3) * 0.3)} repeatCount="indefinite" begin={`${(i * 0.25).toFixed(2)}s`} path={p} />
                    </circle>
                  )}
                </g>
              );
            })}
          </g>
        ))}

        {/* Server A and Server B */}
        {[
          { x: 40, name: 'GPU Server A', nvPath: 'M 75 276 L 325 276' },
          { x: 410, name: 'GPU Server B', nvPath: 'M 445 276 L 695 276' },
        ].map((srv, sIdx) => (
          <g key={srv.name}>
            <rect x={srv.x} y={190} width={330} height={116} rx={12} fill="var(--bg)" stroke="var(--line-strong)" strokeWidth={1.4} />
            {[0, 1, 2, 3].map((g) => {
              const gx = srv.x + 18 + g * 76;
              const leafX = [125, 295, 465, 635][g];
              const railPath = `M ${gx + 28} 218 L ${leafX} 138`;
              const revRailPath = `M ${leafX} 138 L ${gx + 28} 218`;
              return (
                <g key={g}>
                  <path
                    d={railPath}
                    stroke={g === 0 ? 'var(--brand)' : 'var(--mut)'}
                    strokeWidth={g === 0 ? 2.4 : 1.2}
                    opacity={showOut ? 1 : 0.15}
                    fill="none"
                  />
                  {animated && showOut && (
                    <circle r={g === 0 ? 4.2 : 3} fill={g === 0 ? 'var(--brand)' : 'var(--acc)'}>
                      <animateMotion
                        dur={dur(g === 0 ? 1.2 : 1.7)}
                        repeatCount="indefinite"
                        begin={`${(sIdx * 0.5 + g * 0.2).toFixed(2)}s`}
                        path={sIdx === 0 ? railPath : revRailPath}
                      />
                    </circle>
                  )}
                  <rect x={gx} y={218} width={56} height={32} rx={6} fill="var(--ink)" />
                  <text x={gx + 28} y={239} textAnchor="middle" fill="var(--bg)" fontSize={12} fontWeight={700}>
                    GPU {g}
                  </text>
                </g>
              );
            })}

            {/* Scale-up NVLink / NVSwitch bus */}
            <g opacity={showUp ? 1 : 0.2}>
              <rect x={srv.x + 18} y={264} width={294} height={28} rx={7} fill="var(--accf)" stroke="var(--acc)" strokeWidth={1.5} />
              <text x={srv.x + 165} y={283} textAnchor="middle" fill="var(--ink)" fontSize={12} fontWeight={800}>
                {srv.name}: NVLink / NVSwitch (Scale-Up)
              </text>
              {animated && showUp && (
                <>
                  <circle r={4} fill="var(--acc)">
                    <animateMotion dur={dur(0.9)} repeatCount="indefinite" path={srv.nvPath} />
                  </circle>
                  <circle r={4} fill="var(--acc)">
                    <animateMotion dur={dur(0.9)} repeatCount="indefinite" begin={dur(0.45)} path={`M ${srv.x + 295} 276 L ${srv.x + 35} 276`} />
                  </circle>
                </>
              )}
            </g>
          </g>
        ))}

        {/* Front-End TCP/IP */}
        <g opacity={showFront ? 1 : 0.2}>
          <rect x={40} y={352} width={320} height={38} rx={9} fill="var(--panel)" stroke="var(--good)" strokeWidth={1.6} />
          <text x={200} y={376} textAnchor="middle" fill="var(--ink)" fontSize={13} fontWeight={700}>
            Front-End (TCP/IP): Storage, Checkpoints, Users
          </text>
          {['M 150 306 L 150 352', 'M 520 306 V 330 H 250 V 352'].map((p, idx) => (
            <g key={idx}>
              <path d={p} stroke="var(--good)" strokeWidth={1.8} strokeDasharray="6 4" fill="none" />
              {animated && showFront && (
                <circle r={3.8} fill="var(--good)">
                  <animateMotion dur={dur(1.8)} repeatCount="indefinite" begin={`${idx * 0.6}s`} path={p} />
                </circle>
              )}
            </g>
          ))}
        </g>

        {/* Out-of-Band */}
        <g opacity={showOob ? 1 : 0.2}>
          <rect x={420} y={352} width={320} height={38} rx={9} fill="var(--panel)" stroke="var(--mut)" strokeWidth={1.5} />
          <text x={580} y={376} textAnchor="middle" fill="var(--ink)" fontSize={13} fontWeight={700}>
            Out-of-Band: BMCs, Switch Management, Console
          </text>
          {['M 300 306 V 336 H 490 V 352', 'M 630 306 L 630 352'].map((p, idx) => (
            <g key={idx}>
              <path d={p} stroke="var(--mut)" strokeWidth={1.5} strokeDasharray="2 4" fill="none" />
              {animated && showOob && (
                <circle r={3.2} fill="var(--mut)">
                  <animateMotion dur={dur(2.4)} repeatCount="indefinite" begin={`${idx * 0.9}s`} path={p} />
                </circle>
              )}
            </g>
          ))}
        </g>
      </svg>

      <div className="sim-metrics">
        <div className="sim-metric">
          <span style={{ color: 'var(--acc)', fontWeight: 700 }}>Scale-Up (NVLink)</span>
          <strong>900–1,800 GB/s bidir</strong>
          <span style={{ color: 'var(--mut)' }}>Tensor parallelism inside node/rack</span>
        </div>
        <div className="sim-metric">
          <span style={{ color: 'var(--brand)', fontWeight: 700 }}>Scale-Out (RDMA Rails)</span>
          <strong>400–800 Gb/s / GPU</strong>
          <span style={{ color: 'var(--mut)' }}>Data, pipeline &amp; expert collectives</span>
        </div>
        <div className="sim-metric">
          <span style={{ color: 'var(--good)', fontWeight: 700 }}>Front-End (TCP/IP)</span>
          <strong>Storage &amp; Serving</strong>
          <span style={{ color: 'var(--mut)' }}>Datasets, checkpoints, APIs</span>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 2. Neural Network Forward & Backward Pass Simulator
// ============================================================================
function NeuralNetSimulator({ animated, speed }: SimulatorProps) {
  const [phase, setPhase] = useState(0); // 0=Input->Hidden, 1=Hidden->Out, 2=Loss, 3=Backprop Out->Hidden, 4=Backprop Hidden->In
  const phases = [
    { name: 'Forward 1/2', desc: 'Inputs × weights + bias → hidden activations (ReLU/GELU)', dir: 'fwd' },
    { name: 'Forward 2/2', desc: 'Hidden activations → output logits & next-token probabilities', dir: 'fwd' },
    { name: 'Loss Computation', desc: 'Compare prediction against target token (cross-entropy loss)', dir: 'loss' },
    { name: 'Backward 1/2', desc: 'Chain rule computes gradients from loss back to hidden weights', dir: 'bwd' },
    { name: 'Backward 2/2 + AllReduce', desc: 'Gradients reach input weights; GPUs AllReduce gradients across fabric', dir: 'bwd' },
  ];

  useEffect(() => {
    if (!animated) return;
    const t = window.setInterval(() => setPhase((p) => (p + 1) % phases.length), Math.round(1600 / speed));
    return () => window.clearInterval(t);
  }, [animated, speed, phases.length]);

  const inNodes = [75, 135, 195];
  const hidNodes = [55, 110, 165, 220];
  const outNodes = [105, 170];
  const current = phases[phase];

  return (
    <div className="sim-wrap">
      <div className="sim-controls-bar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span className={`badge ${current.dir === 'bwd' ? 'badge-warn' : current.dir === 'loss' ? 'badge-bad' : 'badge-brand'}`}>
            {current.name}
          </span>
          <span style={{ fontSize: 13, fontWeight: 600 }}>{current.desc}</span>
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          <button type="button" className="btn btn-sm" onClick={() => setPhase((p) => (p + 1) % phases.length)}>
            <SkipForward size={13} /> Next Step
          </button>
        </div>
      </div>

      <svg className="sim-svg" viewBox="0 0 760 280" role="img" aria-label="Animated neural network forward and backward pass">
        {/* Edges Input -> Hidden */}
        {inNodes.map((iy, i) =>
          hidNodes.map((hy, h) => {
            const fwdActive = phase === 0;
            const bwdActive = phase === 4;
            const stroke = bwdActive ? 'var(--acc)' : fwdActive ? 'var(--brand)' : 'var(--line-strong)';
            const p = bwdActive ? `M 310 ${hy} L 120 ${iy}` : `M 120 ${iy} L 310 ${hy}`;
            return (
              <g key={`ih-${i}-${h}`}>
                <line x1={120} y1={iy} x2={310} y2={hy} stroke={stroke} strokeWidth={fwdActive || bwdActive ? 2 : 1.1} opacity={fwdActive || bwdActive ? 0.95 : 0.45} />
                {(fwdActive || bwdActive) && (i + h) % 2 === 0 && (
                  <circle r={4} fill={bwdActive ? 'var(--acc)' : 'var(--brand)'}>
                    <animateMotion dur={`${(0.8 / speed).toFixed(2)}s`} repeatCount="indefinite" path={p} />
                  </circle>
                )}
              </g>
            );
          }),
        )}

        {/* Edges Hidden -> Output */}
        {hidNodes.map((hy, h) =>
          outNodes.map((oy, o) => {
            const fwdActive = phase === 1;
            const bwdActive = phase === 3;
            const stroke = bwdActive ? 'var(--acc)' : fwdActive ? 'var(--brand)' : 'var(--line-strong)';
            const p = bwdActive ? `M 500 ${oy} L 310 ${hy}` : `M 310 ${hy} L 500 ${oy}`;
            return (
              <g key={`ho-${h}-${o}`}>
                <line x1={310} y1={hy} x2={500} y2={oy} stroke={stroke} strokeWidth={fwdActive || bwdActive ? 2 : 1.1} opacity={fwdActive || bwdActive ? 0.95 : 0.45} />
                {(fwdActive || bwdActive) && (
                  <circle r={4} fill={bwdActive ? 'var(--acc)' : 'var(--brand)'}>
                    <animateMotion dur={`${(0.8 / speed).toFixed(2)}s`} repeatCount="indefinite" path={p} />
                  </circle>
                )}
              </g>
            );
          }),
        )}

        {/* Output -> Loss */}
        <line x1={520} y1={138} x2={610} y2={138} stroke={phase === 2 ? 'var(--bad)' : 'var(--line-strong)'} strokeWidth={phase === 2 ? 3 : 1.5} />

        {/* Nodes */}
        {inNodes.map((y, i) => (
          <g key={`in-${i}`}>
            <circle cx={120} cy={y} r={18} fill={phase === 0 ? 'var(--brand-soft)' : 'var(--panel)'} stroke={phase === 0 ? 'var(--brand)' : 'var(--line-strong)'} strokeWidth={2} />
            <text x={120} y={y + 5} textAnchor="middle" fill="var(--ink)" fontSize={13} fontWeight={700}>x{i + 1}</text>
          </g>
        ))}

        {hidNodes.map((y, i) => (
          <g key={`h-${i}`}>
            <circle cx={310} cy={y} r={18} fill={phase === 1 || phase === 4 ? 'var(--accf)' : 'var(--panel)'} stroke={phase === 1 || phase === 4 ? 'var(--acc)' : 'var(--line-strong)'} strokeWidth={2} />
            <text x={310} y={y + 5} textAnchor="middle" fill="var(--ink)" fontSize={12} fontWeight={700}>h{i + 1}</text>
          </g>
        ))}

        {outNodes.map((y, i) => (
          <g key={`o-${i}`}>
            <circle cx={500} cy={y} r={18} fill={phase === 2 || phase === 3 ? 'var(--brand)' : 'var(--ink)'} />
            <text x={500} y={y + 5} textAnchor="middle" fill="var(--bg)" fontSize={12} fontWeight={700}>y{i + 1}</text>
          </g>
        ))}

        {/* Loss Box */}
        <rect x={612} y={114} width={114} height={48} rx={10} fill={phase === 2 ? 'var(--bad-soft)' : 'var(--panel)'} stroke={phase === 2 ? 'var(--bad)' : 'var(--line-strong)'} strokeWidth={2} />
        <text x={669} y={143} textAnchor="middle" fill="var(--ink)" fontSize={14} fontWeight={800}>Loss L(θ)</text>

        <text x={120} y={258} textAnchor="middle" fill="var(--mut)" fontSize={12} fontWeight={700}>Input Layer</text>
        <text x={310} y={258} textAnchor="middle" fill="var(--mut)" fontSize={12} fontWeight={700}>Hidden Layer (Weights W)</text>
        <text x={500} y={258} textAnchor="middle" fill="var(--mut)" fontSize={12} fontWeight={700}>Output</text>
        <text x={669} y={258} textAnchor="middle" fill="var(--mut)" fontSize={12} fontWeight={700}>Cross-Entropy</text>
      </svg>
    </div>
  );
}

// ============================================================================
// 3. Ring AllReduce Step-by-Step Simulator (Ch 2)
// ============================================================================
function RingAllReduceSimulator({ animated, speed }: SimulatorProps) {
  const [step, setStep] = useState(0); // 0..6 (0=start, 1-3=Reduce-Scatter, 4-6=AllGather)
  const [localPlay, setLocalPlay] = useState(animated);

  useEffect(() => {
    setLocalPlay(animated);
  }, [animated]);

  useEffect(() => {
    if (!localPlay) return;
    const t = window.setInterval(() => setStep((s) => (s + 1) % 7), Math.round(1800 / speed));
    return () => window.clearInterval(t);
  }, [localPlay, speed]);

  // 4 GPUs placed around a ring: 0=top-left, 1=top-right, 2=bottom-right, 3=bottom-left
  const gpus = [
    { id: 0, x: 140, y: 80 },
    { id: 1, x: 520, y: 80 },
    { id: 2, x: 520, y: 230 },
    { id: 3, x: 140, y: 230 },
  ];

  const chunkLabels = ['A', 'B', 'C', 'D'];
  // Compute chunk state per GPU at each step
  const getChunkState = (gpu: number, chunk: number): { label: string; reduced: boolean } => {
    // At step 0: each GPU has its local shard A0, B0, C0, D0
    // In Reduce-Scatter (steps 1..3): GPU g sends chunk (g - s + 1 + 4)%4 to (g+1)%4
    // After step 3: GPU 0 holds ΣB (chunk 1), GPU 1 holds ΣC (chunk 2), GPU 2 holds ΣD (chunk 3), GPU 3 holds ΣA (chunk 0)
    const ownerAfterRS = (chunk + 3) % 4;
    if (step === 0) return { label: `${chunkLabels[chunk]}${gpu}`, reduced: false };
    if (step <= 3) {
      // Check if chunk reached gpu during RS steps 1..step
      const dist = (gpu - chunk + 4) % 4; // GPU chunk starts sending at step 1 to chunk+1 (dist=1)
      if (dist > 0 && dist <= step) {
        return { label: dist === 3 ? `Σ${chunkLabels[chunk]}` : `+${chunkLabels[chunk]}(${dist + 1})`, reduced: dist === 3 };
      }
      return { label: `${chunkLabels[chunk]}${gpu}`, reduced: false };
    }
    // AllGather steps 4..6: ownerAfterRS propagates Σchunk clockwise
    const agSteps = step - 3;
    const distFromOwner = (gpu - ownerAfterRS + 4) % 4;
    if (distFromOwner <= agSteps) {
      return { label: `Σ${chunkLabels[chunk]}`, reduced: true };
    }
    return { label: `${chunkLabels[chunk]}${gpu}`, reduced: false };
  };

  const phaseLabel =
    step === 0
      ? 'Initial State: Each GPU holds local gradients (4 chunks)'
      : step <= 3
        ? `Phase 1 · Reduce-Scatter (Step ${step} of 3) — Summing chunks around the ring`
        : `Phase 2 · AllGather (Step ${step - 3} of 3) — Broadcasting final Σ chunks to all GPUs`;

  const ringEdges = [
    { from: 0, to: 1, path: 'M 260 80 L 400 80' },
    { from: 1, to: 2, path: 'M 520 120 L 520 190' },
    { from: 2, to: 3, path: 'M 400 230 L 260 230' },
    { from: 3, to: 0, path: 'M 140 190 L 140 120' },
  ];

  return (
    <div className="sim-wrap">
      <div className="sim-controls-bar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <span className={`badge ${step === 0 ? '' : step <= 3 ? 'badge-brand' : 'badge-good'}`}>
            Step {step}/6
          </span>
          <span style={{ fontSize: 13, fontWeight: 700 }}>{phaseLabel}</span>
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          <button type="button" className="btn btn-sm" onClick={() => setLocalPlay((p) => !p)}>
            {localPlay ? <Pause size={13} /> : <Play size={13} />}
            <span>{localPlay ? 'Pause' : 'Play'}</span>
          </button>
          <button type="button" className="btn btn-sm" onClick={() => { setLocalPlay(false); setStep((s) => (s + 1) % 7); }}>
            <SkipForward size={13} /> Step
          </button>
          <button type="button" className="btn btn-sm" onClick={() => setStep(0)}>
            <RotateCcw size={13} />
          </button>
        </div>
      </div>

      <svg className="sim-svg" viewBox="0 0 660 310" role="img" aria-label="Interactive Ring AllReduce simulator">
        {/* Ring edges */}
        {ringEdges.map((edge, idx) => (
          <g key={idx}>
            <path d={edge.path} stroke={step > 3 ? 'var(--good)' : step > 0 ? 'var(--brand)' : 'var(--line-strong)'} strokeWidth={3} fill="none" />
            {step > 0 && (
              <circle r={5.5} fill={step > 3 ? 'var(--good)' : 'var(--brand)'}>
                <animateMotion dur={`${(1.0 / speed).toFixed(2)}s`} repeatCount="indefinite" path={edge.path} />
              </circle>
            )}
          </g>
        ))}

        {/* Center formula */}
        <text x={330} y={148} textAnchor="middle" fill="var(--ink)" fontSize={14} fontWeight={800}>
          {step === 6 ? 'All GPUs hold ΣA, ΣB, ΣC, ΣD!' : 'Ring AllReduce (N = 4)'}
        </text>
        <text x={330} y={168} textAnchor="middle" fill="var(--mut)" fontSize={12}>
          Total sent/GPU = 2 × (N−1)/N × M = 1.5 × M
        </text>

        {/* GPU boxes with 4 chunk slots */}
        {gpus.map((g) => (
          <g key={g.id} transform={`translate(${g.x - 115}, ${g.y - 36})`}>
            <rect width={230} height={72} rx={10} fill="var(--bg)" stroke="var(--line-strong)" strokeWidth={1.6} />
            <text x={12} y={20} fill="var(--ink)" fontSize={12.5} fontWeight={800}>
              GPU {g.id}
            </text>
            {[0, 1, 2, 3].map((c) => {
              const st = getChunkState(g.id, c);
              return (
                <g key={c} transform={`translate(${10 + c * 53}, 30)`}>
                  <rect
                    width={48}
                    height={30}
                    rx={6}
                    fill={st.reduced ? 'var(--good-soft)' : 'var(--panel)'}
                    stroke={st.reduced ? 'var(--good)' : 'var(--line-strong)'}
                    strokeWidth={1.4}
                  />
                  <text
                    x={24}
                    y={19}
                    textAnchor="middle"
                    fill={st.reduced ? 'var(--good)' : 'var(--ink)'}
                    fontSize={11.5}
                    fontWeight={800}
                  >
                    {st.label}
                  </text>
                </g>
              );
            })}
          </g>
        ))}
      </svg>
    </div>
  );
}

// ============================================================================
// 4. ECN & PFC Buffer Watermark Simulator (Ch 8)
// ============================================================================
function EcnPfcSimulator({ animated, speed }: SimulatorProps) {
  const [incastRatio, setIncastRatio] = useState(4); // 1..8 senders to 1 receiver
  const [fill, setFill] = useState(42); // 0..100%

  useEffect(() => {
    if (!animated) return;
    const t = window.setInterval(() => {
      setFill((prev) => {
        const target = Math.min(94, incastRatio * 12);
        const wave = Math.sin(Date.now() / (450 / speed)) * 6;
        const next = prev + (target + wave - prev) * 0.22;
        return Math.max(8, Math.min(96, next));
      });
    }, 90);
    return () => window.clearInterval(t);
  }, [animated, incastRatio, speed]);

  const kMin = 30;
  const kMax = 62;
  const xOff = 80;
  const xOn = 68;

  const state =
    fill >= xOff
      ? { label: 'PFC XOFF TRIGGERED — Upstream paused (Headroom absorbing in-flight)', badge: 'badge-bad', color: 'var(--bad)' }
      : fill >= kMax
        ? { label: '100% ECN Marking — Receiver sending CNPs, DCQCN cutting sender rate', badge: 'badge-warn', color: 'var(--warn)' }
        : fill >= kMin
          ? { label: 'Probabilistic ECN CE Marking — Early congestion signal active', badge: 'badge-brand', color: 'var(--brand)' }
          : { label: 'Normal Operation — Queue below Kmin, zero ECN marks or PFC pauses', badge: 'badge-good', color: 'var(--good)' };

  return (
    <div className="sim-wrap">
      <div className="sim-controls-bar">
        <label style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, fontWeight: 700 }}>
          <span>Incast Load ({incastRatio}:1):</span>
          <input
            type="range"
            min={1}
            max={8}
            value={incastRatio}
            onChange={(e) => setIncastRatio(Number(e.target.value))}
            style={{ width: 140 }}
          />
        </label>
        <span className={`badge ${state.badge}`}>{state.label}</span>
      </div>

      <svg className="sim-svg" viewBox="0 0 740 240" role="img" aria-label="Interactive ECN and PFC buffer watermark simulator">
        {/* Buffer tank */}
        <text x={50} y={28} fill="var(--ink)" fontSize={13} fontWeight={800}>Switch Port Queue Buffer</text>
        <rect x={50} y={42} width={220} height={170} rx={10} fill="var(--bg)" stroke="var(--line-strong)" strokeWidth={2} />

        {/* Dynamic fill bar */}
        <rect
          x={52}
          y={42 + 168 * (1 - fill / 100)}
          width={216}
          height={168 * (fill / 100)}
          rx={8}
          fill={state.color}
          opacity={0.32}
        />
        <line
          x1={52}
          y1={42 + 168 * (1 - fill / 100)}
          x2={268}
          y2={42 + 168 * (1 - fill / 100)}
          stroke={state.color}
          strokeWidth={3}
        />

        {/* Threshold markers */}
        {[
          { pct: xOff, label: 'PFC XOFF (Pause)', color: 'var(--bad)' },
          { pct: xOn, label: 'PFC XON (Resume)', color: 'var(--mut)' },
          { pct: kMax, label: 'ECN Kmax (100% CE)', color: 'var(--warn)' },
          { pct: kMin, label: 'ECN Kmin (Start CE)', color: 'var(--brand)' },
        ].map((m) => {
          const y = 42 + 168 * (1 - m.pct / 100);
          return (
            <g key={m.label}>
              <line x1={46} y1={y} x2={285} y2={y} stroke={m.color} strokeWidth={1.6} strokeDasharray="5 3" />
              <text x={294} y={y + 4} fill={m.color} fontSize={12} fontWeight={800}>
                {m.label}
              </text>
            </g>
          );
        })}

        {/* Control loop status box on right */}
        <g transform="translate(470, 42)">
          <rect width={240} height={170} rx={10} fill="var(--bg)" stroke="var(--line-strong)" strokeWidth={1.5} />
          <text x={16} y={28} fill="var(--ink)" fontSize={13} fontWeight={800}>Live Fabric Telemetry</text>
          <text x={16} y={58} fill="var(--mut)" fontSize={12}>Queue Occupancy:</text>
          <text x={224} y={58} textAnchor="end" fill={state.color} fontSize={14} fontWeight={800}>{Math.round(fill)}%</text>

          <text x={16} y={88} fill="var(--mut)" fontSize={12}>ECN CE Marking:</text>
          <text x={224} y={88} textAnchor="end" fill="var(--ink)" fontSize={12.5} fontWeight={700}>
            {fill < kMin ? '0%' : fill >= kMax ? '100%' : `${Math.round(((fill - kMin) / (kMax - kMin)) * 100)}%`}
          </text>

          <text x={16} y={118} fill="var(--mut)" fontSize={12}>DCQCN CNPs:</text>
          <text x={224} y={118} textAnchor="end" fill={fill >= kMin ? 'var(--warn)' : 'var(--good)'} fontSize={12.5} fontWeight={700}>
            {fill >= kMin ? 'Active (throttling)' : 'Idle'}
          </text>

          <text x={16} y={148} fill="var(--mut)" fontSize={12}>PFC Pause (802.1Qbb):</text>
          <text x={224} y={148} textAnchor="end" fill={fill >= xOff ? 'var(--bad)' : 'var(--good)'} fontSize={12.5} fontWeight={700}>
            {fill >= xOff ? 'PAUSED (XOFF)' : 'Open'}
          </text>
        </g>
      </svg>
    </div>
  );
}

// ============================================================================
// 5. ECMP Hash Collision vs. Packet Spraying Simulator (Ch 9)
// ============================================================================
function EcmpVsSprayingSimulator({ animated, speed }: SimulatorProps) {
  const [failedSpine, setFailedSpine] = useState<number | null>(null);
  const dur = (b: number) => `${(b / speed).toFixed(2)}s`;

  const spines = [0, 1, 2, 3];
  const healthySpines = spines.filter((s) => s !== failedSpine);

  return (
    <div className="sim-wrap">
      <div className="sim-controls-bar">
        <span style={{ fontSize: 13, fontWeight: 700 }}>
          Click a spine to simulate a link/switch failure:
        </span>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {spines.map((s) => (
            <button
              key={s}
              type="button"
              className={`btn btn-sm${failedSpine === s ? ' btn-primary' : ''}`}
              onClick={() => setFailedSpine((cur) => (cur === s ? null : s))}
            >
              <Zap size={12} />
              <span>{failedSpine === s ? `Restore S${s + 1}` : `Fail S${s + 1}`}</span>
            </button>
          ))}
        </div>
      </div>

      <svg className="sim-svg" viewBox="0 0 760 250" role="img" aria-label="ECMP hash collision versus packet spraying simulator">
        {/* LEFT: ECMP */}
        <text x={185} y={26} textAnchor="middle" fill="var(--ink)" fontSize={14} fontWeight={800}>
          ECMP (Flow-Hash Collision)
        </text>
        <rect x={125} y={196} width={120} height={34} rx={8} fill="var(--ink)" />
        <text x={185} y={218} textAnchor="middle" fill="var(--bg)" fontSize={12.5} fontWeight={700}>
          2 Elephant Flows
        </text>

        {spines.map((s) => {
          const sx = 45 + s * 80;
          const isFailed = failedSpine === s;
          // Both elephant flows collide onto first healthy spine (Spine 0, or Spine 1 if S0 failed)
          const collidedSpine = healthySpines[0];
          const isCollided = s === collidedSpine;
          const p = `M 185 196 L ${sx + 30} 82`;
          return (
            <g key={`ecmp-${s}`}>
              <path
                d={p}
                stroke={isFailed ? 'var(--bad)' : isCollided ? 'var(--bad)' : 'var(--line-strong)'}
                strokeWidth={isCollided ? 3.5 : 1.2}
                strokeDasharray={isFailed ? '4 4' : undefined}
                fill="none"
              />
              {animated && isCollided && (
                <>
                  <circle r={4.5} fill="var(--bad)">
                    <animateMotion dur={dur(1.2)} repeatCount="indefinite" path={p} />
                  </circle>
                  <circle r={4.5} fill="var(--warn)">
                    <animateMotion dur={dur(1.2)} repeatCount="indefinite" begin={dur(0.35)} path={p} />
                  </circle>
                </>
              )}
              <rect
                x={sx}
                y={46}
                width={60}
                height={36}
                rx={8}
                fill={isFailed ? 'var(--bad-soft)' : isCollided ? 'var(--warn-soft)' : 'var(--panel)'}
                stroke={isFailed ? 'var(--bad)' : isCollided ? 'var(--bad)' : 'var(--line-strong)'}
                strokeWidth={1.6}
              />
              <text x={sx + 30} y={69} textAnchor="middle" fill="var(--ink)" fontSize={12} fontWeight={800}>
                {isFailed ? `S${s + 1} ✕` : `S${s + 1}`}
              </text>
              <text x={sx + 30} y={98} textAnchor="middle" fill={isCollided ? 'var(--bad)' : 'var(--mut)'} fontSize={11} fontWeight={700}>
                {isFailed ? 'Down' : isCollided ? '200% Jam' : '0% Idle'}
              </text>
            </g>
          );
        })}

        <line x1={380} y1={20} x2={380} y2={232} stroke="var(--line)" strokeWidth={1.5} strokeDasharray="4 4" />

        {/* RIGHT: Packet Spraying */}
        <text x={575} y={26} textAnchor="middle" fill="var(--ink)" fontSize={14} fontWeight={800}>
          Packet Spraying (UET / Spectrum-X / SRD)
        </text>
        <rect x={515} y={196} width={120} height={34} rx={8} fill="var(--brand)" />
        <text x={575} y={218} textAnchor="middle" fill="#ffffff" fontSize={12.5} fontWeight={700}>
          Sprayed Flows
        </text>

        {spines.map((s) => {
          const sx = 435 + s * 80;
          const isFailed = failedSpine === s;
          const p = `M 575 196 L ${sx + 30} 82`;
          const share = Math.round(200 / healthySpines.length);
          return (
            <g key={`spray-${s}`}>
              <path
                d={p}
                stroke={isFailed ? 'var(--bad)' : 'var(--good)'}
                strokeWidth={isFailed ? 1.2 : 2.4}
                strokeDasharray={isFailed ? '4 4' : undefined}
                fill="none"
              />
              {animated && !isFailed && (
                <circle r={4} fill="var(--good)">
                  <animateMotion dur={dur(1.1)} repeatCount="indefinite" begin={`${(s * 0.25).toFixed(2)}s`} path={p} />
                </circle>
              )}
              <rect
                x={sx}
                y={46}
                width={60}
                height={36}
                rx={8}
                fill={isFailed ? 'var(--bad-soft)' : 'var(--good-soft)'}
                stroke={isFailed ? 'var(--bad)' : 'var(--good)'}
                strokeWidth={1.6}
              />
              <text x={sx + 30} y={69} textAnchor="middle" fill="var(--ink)" fontSize={12} fontWeight={800}>
                {isFailed ? `S${s + 1} ✕` : `S${s + 1}`}
              </text>
              <text x={sx + 30} y={98} textAnchor="middle" fill={isFailed ? 'var(--bad)' : 'var(--good)'} fontSize={11} fontWeight={700}>
                {isFailed ? 'Bypassed' : `${share}% Even`}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

// ============================================================================
// 6. Go-Back-N vs. Selective Repeat Loss Recovery Simulator (Ch 61)
// ============================================================================
function LossRecoverySimulator({ animated, speed }: SimulatorProps) {
  const [dropPkt, setDropPkt] = useState(true);
  const [tick, setTick] = useState(0); // 0..9

  useEffect(() => {
    if (!animated) return;
    const t = window.setInterval(() => setTick((n) => (n + 1) % 10), Math.round(700 / speed));
    return () => window.clearInterval(t);
  }, [animated, speed]);

  const packets = [1, 2, 3, 4, 5, 6];

  return (
    <div className="sim-wrap">
      <div className="sim-controls-bar">
        <span style={{ fontSize: 13, fontWeight: 700 }}>
          {dropPkt ? 'Packet #3 dropped in flight — compare recovery waste:' : 'Lossless path — both transports advance normally:'}
        </span>
        <div style={{ display: 'flex', gap: 6 }}>
          <button
            type="button"
            className={`btn btn-sm${dropPkt ? ' btn-primary' : ''}`}
            onClick={() => { setDropPkt((d) => !d); setTick(0); }}
          >
            <Zap size={13} />
            <span>{dropPkt ? 'Packet #3 Dropped (Active)' : 'Inject Drop on #3'}</span>
          </button>
          <button type="button" className="btn btn-sm" onClick={() => setTick(0)}>
            <RotateCcw size={13} /> Restart
          </button>
        </div>
      </div>

      <svg className="sim-svg" viewBox="0 0 760 220" role="img" aria-label="Go-Back-N versus Selective Repeat simulator">
        {/* TOP: Go-Back-N */}
        <text x={20} y={30} fill="var(--ink)" fontSize={13.5} fontWeight={800}>
          Go-Back-N (Classic RoCEv2): drops #4–#6 and resends 4 packets
        </text>
        {packets.map((p, idx) => {
          const x = 30 + idx * 84;
          const sent = tick >= idx;
          const dropped = dropPkt && p === 3 && tick >= 2 && tick < 7;
          const discarded = dropPkt && p > 3 && tick >= idx && tick < 7;
          const resent = dropPkt && p >= 3 && tick >= 7;
          const fill = !sent
            ? 'var(--panel)'
            : dropped
              ? 'var(--bad-soft)'
              : discarded
                ? 'var(--warn-soft)'
                : resent
                  ? 'var(--brand-soft)'
                  : 'var(--good-soft)';
          const stroke = !sent
            ? 'var(--line-strong)'
            : dropped
              ? 'var(--bad)'
              : discarded
                ? 'var(--warn)'
                : resent
                  ? 'var(--brand)'
                  : 'var(--good)';
          return (
            <g key={`gbn-${p}`}>
              <rect x={x} y={44} width={72} height={42} rx={8} fill={fill} stroke={stroke} strokeWidth={1.7} />
              <text x={x + 36} y={63} textAnchor="middle" fill="var(--ink)" fontSize={12.5} fontWeight={800}>
                Pkt #{p}
              </text>
              <text x={x + 36} y={79} textAnchor="middle" fill="var(--mut)" fontSize={10.5} fontWeight={700}>
                {!sent ? 'Queued' : dropped ? 'LOST ✕' : discarded ? 'Discarded' : resent ? 'Resent ↻' : 'ACKed ✓'}
              </text>
            </g>
          );
        })}
        <text x={555} y={70} fill={dropPkt ? 'var(--bad)' : 'var(--good)'} fontSize={12.5} fontWeight={800}>
          {dropPkt ? 'Retransmits: 4 pkts' : 'Retransmits: 0'}
        </text>

        <line x1={20} y1={108} x2={740} y2={108} stroke="var(--line)" strokeWidth={1.2} />

        {/* BOTTOM: Selective Repeat */}
        <text x={20} y={134} fill="var(--ink)" fontSize={13.5} fontWeight={800}>
          Selective Repeat (Ultra Ethernet / SRD / MetaRoCE): buffers #4–#6, resends ONLY #3
        </text>
        {packets.map((p, idx) => {
          const x = 30 + idx * 84;
          const sent = tick >= idx;
          const dropped = dropPkt && p === 3 && tick >= 2 && tick < 6;
          const buffered = dropPkt && p > 3 && tick >= idx && tick < 6;
          const resent = dropPkt && p === 3 && tick >= 6;
          const fill = !sent
            ? 'var(--panel)'
            : dropped
              ? 'var(--bad-soft)'
              : buffered
                ? 'var(--brand-soft)'
                : resent
                  ? 'var(--good-soft)'
                  : 'var(--good-soft)';
          const stroke = !sent
            ? 'var(--line-strong)'
            : dropped
              ? 'var(--bad)'
              : buffered
                ? 'var(--brand)'
                : 'var(--good)';
          return (
            <g key={`sr-${p}`}>
              <rect x={x} y={148} width={72} height={42} rx={8} fill={fill} stroke={stroke} strokeWidth={1.7} />
              <text x={x + 36} y={167} textAnchor="middle" fill="var(--ink)" fontSize={12.5} fontWeight={800}>
                Pkt #{p}
              </text>
              <text x={x + 36} y={183} textAnchor="middle" fill="var(--mut)" fontSize={10.5} fontWeight={700}>
                {!sent ? 'Queued' : dropped ? 'LOST ✕' : buffered ? 'SACK Kept' : resent ? 'Resent ✓' : 'ACKed ✓'}
              </text>
            </g>
          );
        })}
        <text x={555} y={174} fill="var(--good)" fontSize={12.5} fontWeight={800}>
          {dropPkt ? 'Retransmits: 1 pkt!' : 'Retransmits: 0'}
        </text>
      </svg>
    </div>
  );
}

// ============================================================================
// Simulator Registry — Drop new diagram simulators here anytime
// ============================================================================
const SIMULATOR_REGISTRY: Record<string, React.ComponentType<SimulatorProps>> = {
  'diag-hero-fournet': FourNetworksSimulator,
  'diag-why-2': FourNetworksSimulator,
  'diag-dl-learn-1': NeuralNetSimulator,
  'diag-collectives-1': RingAllReduceSimulator,
  'diag-roce-2': EcnPfcSimulator,
  'diag-lb-1': EcmpVsSprayingSimulator,
  'diag-rf-udp-2': LossRecoverySimulator,
};

export function getDiagramSimulator(diagramId: string): React.ComponentType<SimulatorProps> | null {
  return SIMULATOR_REGISTRY[diagramId] || null;
}

export function hasDiagramSimulator(diagramId: string): boolean {
  return diagramId in SIMULATOR_REGISTRY;
}
