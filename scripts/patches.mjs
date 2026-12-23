// Verified factual, technical, CLI, citation, and URL patches derived from the
// full 71-chapter, 196-URL, 68-RFC, 448-question, and 385-glossary audit.
// Each patch is applied deterministically when extracting workbook data while
// keeping AI_Networks_and_Security_Workbook_v4.html untouched as the source.

export const HTML_PATCHES = [
  // =========================================================================
  // 1. DEFINITE FACTUAL, MATH & CLI ERRORS (11 FIXED)
  // =========================================================================
  {
    id: 'err-01-busbw-8x',
    severity: 'error',
    chapter: 'ch-collectives',
    summary: 'Fix 8× busbw comparison in 64-GPU AllReduce worked example',
    find: 'Compare busbw against the per-GPU link rate (400G ≈ 50 GB/s per direction per NIC) to see how close to line rate you are.',
    replace:
      'In an 8-GPU-per-node hierarchical AllReduce, intra-node NVLink reduces the tensor first so each rail NIC sends 1/8 of the buffer; compare busbw (~374 GB/s) against the per-node aggregate scale-out bandwidth (8 × 400G ≈ 400 GB/s per direction, also bounded by NVLink). On a single-rail 1-GPU-per-node test, busbw is bounded by one 400G NIC (~50 GB/s per direction).',
  },
  {
    id: 'err-02-packet-seq-err',
    severity: 'error',
    chapter: 'ch-rdma',
    summary: 'Fix reversed sender/receiver direction on packet_seq_err counter',
    find: '<tr><td><code>packet_seq_err</code></td><td>NAKs sent for sequence errors</td></tr>',
    replace:
      '<tr><td><code>packet_seq_err</code></td><td>Sequence-error NAKs received by the sender (requester side) from a remote responder</td></tr>',
  },
  {
    id: 'err-03-quantum-x800-per-chip',
    severity: 'error',
    chapter: 'ch-silicon',
    summary: 'Clarify Quantum-X800 144×800G is a 4-ASIC Q3400 system, not a single chip',
    find: 'Quantum-2 (NDR), Quantum-X800 (144 × 800G, SHARP v4)',
    replace: 'Quantum-2 (NDR), Quantum-X800 (Q3400 system: 144 × 800G across 4 Quantum-3 ASICs; Q3200: 36 × 800G per switch, SHARP v4)',
  },
  {
    id: 'err-03b-silicon-caption',
    severity: 'error',
    chapter: 'ch-silicon',
    summary: 'Clarify switch silicon table caption distinguishes single-chip vs multi-ASIC systems',
    find: '<p class="cap">Capacities are per chip as announced by each vendor.</p>',
    replace:
      '<p class="cap">Capacities are per chip as announced by each vendor unless noted as a multi-ASIC system (e.g. Quantum-X800 Q3400).</p>',
  },
  {
    id: 'err-04-arista-eos-maintenance-cli',
    severity: 'error',
    chapter: 'ch-drain',
    summary: 'Fix Arista EOS Maintenance Mode CLI hierarchy (groups belong inside maintenance mode)',
    find: `group interface IG-ET49
   interface Ethernet49/1
!
group bgp BG-ET49
   neighbor 10.1.49.1
!
maintenance
   unit DRAIN-ET49
      group interface IG-ET49
      group bgp BG-ET49
      quiesce`,
    replace: `maintenance
   group interface IG-ET49
      interface Ethernet49/1
   !
   group bgp BG-ET49
      neighbor 10.1.49.1 vrf default
   !
   unit DRAIN-ET49
      group interface IG-ET49
      group bgp BG-ET49
      quiesce`,
  },
  {
    id: 'err-05-nokia-srl-routing-policy',
    severity: 'error',
    chapter: 'ch-drain',
    summary: 'Fix Nokia SR Linux 24.7 routing-policy YANG/CLI hierarchy',
    find: `routing-policy {
    policy DRAIN-OUT {
        default-action {
            policy-result accept
            bgp {
                as-path {
                    prepend {
                        as-number 65101
                        repeat-n 3
                    }
                }
            }
        }
    }`,
    replace: `routing-policy {
    policy DRAIN-OUT {
        default-action {
            accept {
                bgp {
                    as-path {
                        prepend {
                            as-number 65101
                            repeat-n 3
                        }
                    }
                }
            }
        }
    }`,
  },
  {
    id: 'err-06-07-bgp-fsm-and-holdtime',
    severity: 'error',
    chapter: 'ch-cr-bgp',
    summary: 'Move TCP auth mismatch to Active/Connect and fix RFC 4271 Hold Time 0 vs 1–2 s rule',
    find: '<tr><td>Reaches OpenSent/OpenConfirm then resets</td><td>ASN mismatch, authentication mismatch, duplicate router ID, unsupported capability, hold-time zero mismatch</td></tr>',
    replace:
      '<tr><td>Reaches OpenSent/OpenConfirm then resets</td><td>ASN mismatch, duplicate router ID, unsupported capability, unacceptable hold time (1–2 s per RFC 4271, or 0 / low value rejected by local policy)</td></tr>',
  },
  {
    id: 'err-06b-bgp-active-auth',
    severity: 'error',
    chapter: 'ch-cr-bgp',
    summary: 'Add TCP MD5/TCP-AO authentication mismatch to Active/Connect troubleshooting row',
    find: '<tr><td>Stuck in Active or Connect</td><td>',
    replace:
      '<tr><td>Stuck in Active or Connect</td><td>TCP authentication mismatch (MD5 / TCP-AO blocks the TCP handshake), ',
  },
  {
    id: 'err-08-tacacs-encryption',
    severity: 'error',
    chapter: 'ch-cr-ops',
    summary: 'Fix TACACS+ encryption claim per RFC 8907 §10.1 (MD5 XOR obfuscation; use TLS 1.3 RFC 9887)',
    find: 'TCP 49; encrypts the whole payload; per-command authorisation and accounting; usual for network devices',
    replace:
      'TCP 49; legacy mode leaves the 12-byte header clear and applies MD5-based XOR obfuscation without integrity protection (RFC 8907 §10.1 warns this is not encryption — wrap in TLS 1.3 per RFC 9887 on TCP 300 or IPsec); per-command authorisation and accounting; usual for network devices',
  },
  {
    id: 'err-09-rnr-nak-retry-err',
    severity: 'error',
    chapter: 'ch-lx-tune',
    summary: 'Fix inverted rnr_nak_retry_err counter definition per NVIDIA mlx5 docs',
    find: '<td data-l="Counter">rnr_nak_retry_err</td><td data-l="Means">Receiver-not-ready retries ran out</td>',
    replace:
      '<td data-l="Counter">rnr_nak_retry_err</td><td data-l="Means">RNR NAKs received from peer (recoverable; retry limit not yet exceeded — exhaustion fails the QP with IBV_WC_RNR_RETRY_EXC_ERR)</td>',
  },
  {
    id: 'err-10-mm1-sojourn-vs-waiting',
    severity: 'error',
    chapter: 'ch-sw-tcp',
    summary: 'Fix M/M/1 waiting time vs total sojourn/response time formula',
    find: 'in the simplest queue model, waiting time is proportional to 1 ÷ (1 − utilisation): about 2× service time at 50%, 10× at 90%, 100× at 99%.',
    replace:
      'in the simplest M/M/1 queue model, total time in the system (sojourn time) is 1 ÷ (1 − ρ) × service time — 2× at 50%, 10× at 90%, 100× at 99% (while pure queueing wait is ρ ÷ (1 − ρ): 1×, 9×, 99×).',
  },
  {
    id: 'err-11-rfc8365-section-6',
    severity: 'error',
    chapter: 'ch-rf-8365',
    summary: 'Split RFC 8365 Section 6 (Multiple Data-Plane Encapsulations) from Section 7 (NVEs in Hypervisors)',
    find: '<tr><td>6–7. NVEs in hypervisors</td><td>Single-homed: a reduced set of procedures</td></tr>',
    replace:
      '<tr><td>6. Multiple encapsulations</td><td>Mixing VXLAN, NVGRE and MPLS data-plane encapsulations within one EVI</td></tr><tr><td>7. NVEs in hypervisors</td><td>Single-homed hypervisor NVEs: a reduced set of procedures</td></tr>',
  },

  // =========================================================================
  // 2. HIGH-IMPACT TECHNICAL IMPRECISIONS FIXED
  // =========================================================================
  {
    id: 'imp-01-nccl-ib-tc',
    severity: 'imprecision',
    chapter: 'ch-collectives',
    summary: 'Warn that NCCL_IB_TC takes the 8-bit ToS byte (DSCP << 2), not raw 6-bit DSCP',
    find: '<strong>Traffic class / DSCP</strong> (<code>NCCL_IB_TC</code>)',
    replace:
      '<strong>Traffic class / DSCP</strong> (<code>NCCL_IB_TC</code> — note: takes the 8-bit IP ToS/TC byte <code>DSCP × 4 + ECN</code>, e.g. 104 or 106 for DSCP 26)',
  },
  {
    id: 'imp-02-meta-bag-routed',
    severity: 'imprecision',
    chapter: 'ch-topo',
    summary: 'Clarify Meta Backend Aggregation (BAG) joins building-scale routed fabrics (not L2) and fix citation to Meta OCP 2025',
    find: 'Meta describes a back-end aggregation layer joining different L2 fabrics across buildings.<sup class="cite"><a href="https://nvidianews.nvidia.com/news/nvidia-introduces-spectrum-xgs-ethernet-to-connect-distributed-data-centers-into-giga-scale-ai-super-factories" target="_blank" rel="noopener" title="NVIDIA: Spectrum-XGS Ethernet for scale-across (August 2025)">[7]</a></sup>\u2009<sup class="cite"><a href="https://www.broadcom.com/company/news/resources/media-kits/networking-for-ai-ethernet-scale-up-scale-out-2025" target="_blank" rel="noopener" title="Broadcom: Ethernet scale-up and scale-out (Jericho4, Tomahawk Ultra, SUE)">[8]</a></sup>',
    replace:
      'Meta describes a Backend Aggregation (BAG) layer joining building-scale routed fabrics (DSF and NSF) across buildings via eBGP/UCMP.<sup class="cite"><a href="https://engineering.fb.com/2025/10/13/data-infrastructure/ocp-summit-2025-the-open-future-of-networking-hardware-for-ai/" target="_blank" rel="noopener" title="Meta: OCP Summit 2025, the open future of networking hardware for AI">[4]</a></sup> (NVIDIA Spectrum-XGS<sup class="cite"><a href="https://nvidianews.nvidia.com/news/nvidia-introduces-spectrum-xgs-ethernet-to-connect-distributed-data-centers-into-giga-scale-ai-super-factories" target="_blank" rel="noopener" title="NVIDIA: Spectrum-XGS Ethernet for scale-across (August 2025)">[7]</a></sup> and Broadcom Jericho4<sup class="cite"><a href="https://www.broadcom.com/company/news/resources/media-kits/networking-for-ai-ethernet-scale-up-scale-out-2025" target="_blank" rel="noopener" title="Broadcom: Ethernet scale-up and scale-out (Jericho4, Tomahawk Ultra, SUE)">[8]</a></sup> similarly target scale-across links.)',
  },
  {
    id: 'imp-03-rfc7938-authors',
    severity: 'imprecision',
    chapter: 'ch-routing',
    summary: 'Credit all three RFC 7938 authors (Facebook, Arista, and Microsoft)',
    find: 'written by engineers from Facebook and Arista, 2016',
    replace: 'written by engineers from Facebook, Arista and Microsoft, 2016',
  },
  {
    id: 'imp-04-vxlan-mtu',
    severity: 'imprecision',
    chapter: 'ch-routing',
    summary: 'Clarify VXLAN overhead is 50 B over IPv4 and 70 B over IPv6',
    find: 'VXLAN headers.<sup class="cite"><a href="https://datatracker.ietf.org/doc/html/rfc7348" target="_blank" rel="noopener" title="RFC 7348: VXLAN">[7]</a></sup>',
    replace: 'VXLAN headers over IPv4 (70 bytes over IPv6, untagged).<sup class="cite"><a href="https://datatracker.ietf.org/doc/html/rfc7348" target="_blank" rel="noopener" title="RFC 7348: VXLAN">[7]</a></sup>',
  },
  {
    id: 'imp-05-shallow-buffer-size',
    severity: 'imprecision',
    chapter: 'ch-roce',
    summary: 'Update shallow-buffer on-chip shared memory sizes for modern 51.2T–102.4T ASICs (165–267 MB)',
    find: 'on chips whose total shared buffer is in the tens of megabytes',
    replace: 'on chips whose total shared buffer is tens to a few hundred megabytes (e.g., 32–82 MB on older 12.8T–25.6T ASICs, up to 165–267 MB on Tomahawk 5/6)',
  },
  {
    id: 'imp-06-ibdump-deprecated',
    severity: 'imprecision',
    chapter: 'ch-cr-flow',
    summary: 'Note ibdump is deprecated on modern mlx5 NICs; use RDMA-enabled tcpdump -i mlx5_0',
    find: 'Use switch mirroring or the NIC vendor&#x27;s tools (for example <code>ibdump</code> on NVIDIA NICs).',
    replace:
      'Use switch mirroring or RDMA-capable <code>tcpdump -i mlx5_0</code> on modern kernels (≥ 4.9 with RDMA-enabled libpcap; legacy <code>ibdump</code> is deprecated on ConnectX-4/mlx5 and newer).',
  },
  {
    id: 'imp-07-rp-filter-max',
    severity: 'imprecision',
    chapter: 'ch-cr-host',
    summary: 'Document Linux rp_filter max(all, iface) rule',
    find: '<td data-l="Fix"><code>rp_filter=2</code> (loose) or 0 on those interfaces</td>',
    replace:
      '<td data-l="Fix">Set <code>net.ipv4.conf.all.rp_filter=2</code> (or 0) <em>and</em> per-interface <code>rp_filter=2</code> (Linux enforces <code>max(all, iface)</code>)</td>',
  },
  {
    id: 'imp-08-use-cuda-arg',
    severity: 'imprecision',
    chapter: 'ch-lx-tune',
    summary: 'Fix ib_write_bw --use_cuda flag to require a GPU index argument',
    find: '<code>--use_cuda</code> to include GPU memory',
    replace: '<code>--use_cuda=&lt;gpu_id&gt;</code> (e.g. <code>--use_cuda=0</code>) to include GPU memory',
  },
  {
    id: 'imp-09-heartbleed-tls-heartbeat',
    severity: 'imprecision',
    chapter: 'ch-sec-review',
    summary: 'Clarify Heartbleed was a TLS Heartbeat request (RFC 6520), not an ICMP echo request',
    find: 'Heartbleed (2014): an echo request&#x27;s length wasn&#x27;t checked, leaking server memory',
    replace: 'Heartbleed (2014): a TLS Heartbeat request&#x27;s (RFC 6520) payload length wasn&#x27;t checked, leaking server memory',
  },
  {
    id: 'imp-10-silicon-one-p4',
    severity: 'imprecision',
    chapter: 'ch-sw-device',
    summary: 'Clarify merchant switch ASICs include P4/NPL-programmable pipelines like Cisco Silicon One',
    find: '<strong>Fixed-function merchant ASICs</strong> (Broadcom, NVIDIA, Cisco Silicon One, Marvell) dominate data centres; <strong>programmable pipelines</strong> run P4;',
    replace:
      '<strong>Merchant switch ASICs</strong> (Broadcom, NVIDIA, Cisco Silicon One, Marvell) dominate data centres, ranging from fixed-function to <strong>programmable pipelines</strong> (P4 on Cisco Silicon One, NPL on Broadcom Trident);',
  },
  {
    id: 'imp-11-vip-bgp-direction',
    severity: 'imprecision',
    chapter: 'ch-sw-apps',
    summary: 'Fix inverted VIP BGP announcement wording (load balancers announce VIP to routers)',
    find: 'Routers announce the service address (VIP) from many load balancers and spread flows with <strong>ECMP</strong>.',
    replace:
      'Many load balancers announce the same service address (VIP) via BGP to the routers, which spread flows across them with <strong>ECMP</strong>.',
  },
  {
    id: 'imp-12-fpga-clock-rounding',
    severity: 'imprecision',
    chapter: 'ch-hw-fpga',
    summary: 'Harmonise FPGA bus-width frequency math (195.3 MHz / 390.6 MHz)',
    find: '100 Gb/s on a 512-bit bus needs about 195 MHz before overheads; 400 Gb/s needs 1,024 bits at about 400 MHz or 2,048 bits at about 200 MHz.',
    replace:
      '100 Gb/s on a 512-bit bus needs ~195.3 MHz before overheads; 400 Gb/s needs 1,024 bits at ~390.6 MHz or 2,048 bits at ~195.3 MHz (real MAC cores clock higher to absorb inter-frame gaps and unaligned framing).',
  },
  {
    id: 'imp-13-blackwell-vs-hopper-cc',
    severity: 'imprecision',
    chapter: 'ch-hw-attest',
    summary: 'Distinguish Hopper (CPU–GPU PCIe bounce-buffer encryption) vs Blackwell (PCIe TDISP + line-rate NVLink encryption)',
    find: '<tr><td>NVIDIA confidential computing (Hopper, Blackwell)</td><td>GPU attested and its memory isolated; CPU–GPU transfers encrypted</td></tr>',
    replace:
      '<tr><td>NVIDIA confidential computing (Hopper, Blackwell)</td><td>GPU attested and HBM isolated via hardware firewalls; Hopper encrypts CPU–GPU PCIe transfers (NVLink unencrypted), while Blackwell adds native PCIe TEE-I/O (IDE/TDISP) and line-rate NVLink encryption</td></tr>',
  },
  {
    id: 'imp-14-tpot-vs-itl',
    severity: 'imprecision',
    chapter: 'ch-ver-infer',
    summary: 'Distinguish average TPOT from per-token Inter-Token Latency (ITL)',
    find: '<td data-l="Metric">Time per output token</td><td data-l="Meaning">Gap between tokens while streaming</td>',
    replace:
      '<td data-l="Metric">TPOT / ITL</td><td data-l="Meaning">Time Per Output Token (request average) and Inter-Token Latency (individual gap between consecutive tokens)</td>',
  },
  {
    id: 'imp-15-vacuum-speed-of-light',
    severity: 'imprecision',
    chapter: 'ch-ver-ai',
    summary: 'Distinguish ~150 km vacuum/air physical upper bound from ~100 km silica-fibre bound under an adversarial model',
    find: 'Light in fibre covers about 200 km per millisecond, so a 1 ms round trip means the responder is within about 100 km (in practice less, because paths aren&#x27;t straight and equipment adds delay).',
    replace:
      'Light in standard silica fibre covers ~200 km/ms (~100 km round-trip radius per ms, usually less due to routing and equipment), while the strict physical upper bound against an adversary using line-of-sight microwave or hollow-core fibre is the vacuum speed of light (~300 km/ms → ~150 km per ms).',
  },
  {
    id: 'imp-16-tcp-sack-4-blocks',
    severity: 'imprecision',
    chapter: 'ch-rf-udp',
    summary: 'Clarify TCP SACK supports up to 4 blocks (3 when TCP timestamps are enabled)',
    find: 'where TCP SACK carries at most three',
    replace: 'where TCP SACK carries at most four (three when TCP timestamps are enabled)',
  },
  {
    id: 'imp-17-rt-auto-derivation-4byte-asn',
    severity: 'imprecision',
    chapter: 'ch-rf-8365',
    summary: 'Fix RFC 8365 4-byte ASN Route Target auto-derivation explanation (3-octet VNI cannot fit in 2-octet Local Admin field)',
    find: 'The route target&#x27;s global field holds only a 2-byte ASN; with 4-byte ASNs route targets must be configured manually.',
    replace:
      '4-octet AS Route Targets (RFC 5668) leave only a 2-octet Local Administrator field, which cannot hold a 3-octet (24-bit) VNI (RFC 8365 §5.1.2.1); with 4-byte ASNs route targets must be configured manually.',
  },
  {
    id: 'imp-18-gtsm-ttl-255',
    severity: 'imprecision',
    chapter: 'ch-cr-bgp',
    summary: 'Clarify RFC 5082 GTSM single-hop expects TTL 255 (254–255 allows 1 hop)',
    find: 'send with TTL 255 and accept only packets arriving with TTL 254–255',
    replace: 'send with TTL 255 and accept only packets arriving with TTL 255 on strictly directly connected single-hop peers (or ≥ 255 − hops, e.g. 254–255 for 1-hop tolerance)',
  },
  {
    id: 'imp-19-metaroce-tense-ch67',
    severity: 'imprecision',
    chapter: 'ch-dp-uec',
    summary: 'Align MetaRoCE release tense in Ch 67 with post-Oct 2026 timeline',
    find: 'Meta specification, planned for release in October 2026',
    replace: 'Meta specification, contributed to OCP at the October 2026 OCP Global Summit',
  },
  {
    id: 'imp-20-metaroce-tense-ch68',
    severity: 'imprecision',
    chapter: 'ch-dp-meta',
    summary: 'Align MetaRoCE release tense in Ch 68 with post-Oct 2026 timeline',
    find: 'Meta planned to release the specification, a DPDK-based software reference implementation and a compliance framework at the OCP Global Summit in October 2026.',
    replace:
      'Meta contributed the specification, a DPDK-based software reference implementation and a compliance framework to OCP at the October 2026 OCP Global Summit.',
  },
  {
    id: 'imp-21-glossary-nonblocking',
    severity: 'imprecision',
    chapter: 'glossary',
    summary: 'Fix Non-blocking bisection bandwidth 2× directionality ambiguity in glossary',
    find: 'A fabric whose bisection bandwidth equals the sum of its host bandwidth (1:1).',
    replace:
      'A fabric with 1:1 oversubscription (uplink capacity equals downlink capacity at each tier), so any partition of hosts can communicate across the bisection at full line rate.',
  },
  {
    id: 'imp-22-glossary-gds',
    severity: 'imprecision',
    chapter: 'glossary',
    summary: 'Expand GPUDirect Storage glossary definition to include local PCIe NVMe DMA as well as remote RDMA',
    find: 'Direct RDMA transfers between storage and GPU memory.',
    replace: 'Direct data transfers between storage and GPU memory bypassing the CPU (via PCIe P2P DMA for local NVMe or RDMA / NVMe-oF for remote storage).',
  },

  // =========================================================================
  // 3. CITATION HYGIENE, DUPLICATE TAGS & CANONICAL URL FIXES
  // =========================================================================
  {
    id: 'cit-01-dup-tags-global',
    severity: 'citation',
    chapter: 'global',
    regex: /(<sup class="cite"><a[^>]+>\[\d+\]<\/a><\/sup>)\s*\1/g,
    summary: 'Remove duplicate adjacent identical inline citation tags (e.g. [1][1], [2][2] in Ch 11, 12, 14)',
    replace: '$1',
  },
  {
    id: 'cit-04-ms-research-url',
    severity: 'citation',
    chapter: 'global',
    global: true,
    summary: 'Replace fragile WordPress ?p=317771 link with canonical Microsoft Research publication URL',
    find: 'https://www.microsoft.com/en-us/research/?p=317771',
    replace: 'https://www.microsoft.com/en-us/research/publication/rdma-over-commodity-ethernet-at-scale/',
  },
  {
    id: 'cit-05-iaps-url',
    severity: 'citation',
    chapter: 'global',
    global: true,
    summary: 'Replace Squarespace /s/ shortcut with canonical IAPS publication URL',
    find: 'https://www.iaps.ai/s/Location-Verification-for-AI-Chips.pdf',
    replace: 'https://www.iaps.ai/research/location-verification-for-ai-chips',
  },
  {
    id: 'cit-06-rfc-host-standardise-7938',
    severity: 'citation',
    chapter: 'global',
    global: true,
    summary: 'Standardise RFC 7938 URLs onto datatracker.ietf.org',
    find: 'https://www.rfc-editor.org/rfc/rfc7938.html',
    replace: 'https://datatracker.ietf.org/doc/html/rfc7938',
  },
  {
    id: 'cit-07-rfc-host-standardise-8365',
    severity: 'citation',
    chapter: 'global',
    global: true,
    summary: 'Standardise RFC 8365 URLs onto datatracker.ietf.org',
    find: 'https://www.rfc-editor.org/rfc/rfc8365.html',
    replace: 'https://datatracker.ietf.org/doc/html/rfc8365',
  },
  {
    id: 'cit-08-rfc-host-standardise-8085',
    severity: 'citation',
    chapter: 'global',
    global: true,
    summary: 'Standardise RFC 8085 URLs onto datatracker.ietf.org',
    find: 'https://www.rfc-editor.org/rfc/rfc8085.html',
    replace: 'https://datatracker.ietf.org/doc/html/rfc8085',
  },
  {
    id: 'cit-09-rfc-host-standardise-8961',
    severity: 'citation',
    chapter: 'global',
    global: true,
    summary: 'Standardise RFC 8961 URLs onto datatracker.ietf.org',
    find: 'https://www.rfc-editor.org/rfc/rfc8961.html',
    replace: 'https://datatracker.ietf.org/doc/html/rfc8961',
  },
  {
    id: 'cit-10-rfc-host-standardise-9002',
    severity: 'citation',
    chapter: 'global',
    global: true,
    summary: 'Standardise RFC 9002 URLs onto datatracker.ietf.org',
    find: 'https://www.rfc-editor.org/rfc/rfc9002.html',
    replace: 'https://datatracker.ietf.org/doc/html/rfc9002',
  },
];

// Additional verified primary references added to chapters where key claims lacked authoritative sources
export const EXTRA_CHAPTER_REFS = {
  'ch-roce': [
    {
      label: 'Zhu et al.: Congestion Control for Large-Scale RDMA Deployments (DCQCN, SIGCOMM 2015)',
      url: 'https://doi.org/10.1145/2785956.2787484',
    },
    {
      label: 'RFC 3168: The Addition of Explicit Congestion Notification (ECN) to IP',
      url: 'https://datatracker.ietf.org/doc/html/rfc3168',
    },
  ],
  'ch-ib': [
    {
      label: 'InfiniBand Trade Association (IBTA): InfiniBand Architecture Specification',
      url: 'https://www.infinibandta.org/ibta-specification/',
    },
  ],
  'ch-uec': [
    {
      label: 'Shalev et al. (AWS): A Cloud-Optimized Transport Protocol for Elastic and Scalable HPC (SRD, IEEE Micro 2020)',
      url: 'https://doi.org/10.1109/MM.2020.3016891',
    },
    {
      label: 'Meta Engineering: MetaRoCE, an RDMA transport for AI on Ethernet (August 2026)',
      url: 'https://engineering.fb.com/2026/08/24/networking-traffic/metaroce-rdma-transport-ai-ethernet/',
    },
  ],
  'ch-cases': [
    {
      label: "Ultra Ethernet's Design Principles and Architectural Innovations (arXiv:2508.08906)",
      url: 'https://arxiv.org/abs/2508.08906',
    },
    {
      label: 'Shalev et al. (AWS): A Cloud-Optimized Transport Protocol for Elastic and Scalable HPC (SRD, IEEE Micro 2020)',
      url: 'https://doi.org/10.1109/MM.2020.3016891',
    },
  ],
  'ch-cr-qos': [
    { label: 'RFC 2474: Definition of the Differentiated Services Field (DS Field)', url: 'https://datatracker.ietf.org/doc/html/rfc2474' },
    { label: 'RFC 3168: The Addition of Explicit Congestion Notification (ECN) to IP', url: 'https://datatracker.ietf.org/doc/html/rfc3168' },
    { label: 'RFC 2697: A Single Rate Three Color Marker', url: 'https://datatracker.ietf.org/doc/html/rfc2697' },
    { label: 'RFC 2698: A Two Rate Three Color Marker', url: 'https://datatracker.ietf.org/doc/html/rfc2698' },
  ],
  'ch-cr-ops': [
    { label: 'RFC 9887: TACACS+ over TLS 1.3', url: 'https://datatracker.ietf.org/doc/html/rfc9887' },
    { label: 'RFC 8040: RESTCONF Protocol', url: 'https://datatracker.ietf.org/doc/html/rfc8040' },
    { label: 'RFC 7950: The YANG 1.1 Data Modeling Language', url: 'https://datatracker.ietf.org/doc/html/rfc7950' },
    { label: 'RFC 5425: Transport Layer Security (TLS) Transport Mapping for Syslog', url: 'https://datatracker.ietf.org/doc/html/rfc5425' },
  ],
  'ch-sec-threat': [
    { label: 'Dolev & Yao: On the Security of Public Key Protocols (IEEE Trans. Information Theory, 1983)', url: 'https://doi.org/10.1109/TIT.1983.1056650' },
    { label: 'Saltzer & Schroeder: The Protection of Information in Computer Systems (Proc. IEEE, 1975)', url: 'https://doi.org/10.1109/PROC.1975.9939' },
  ],
  'ch-sec-ddos': [
    { label: 'RFC 8956: Dissemination of Flow Specification Rules for IPv6', url: 'https://datatracker.ietf.org/doc/html/rfc8956' },
  ],
  'ch-sec-device': [
    { label: 'RFC 8572: Secure Zero Touch Provisioning (SZTP)', url: 'https://datatracker.ietf.org/doc/html/rfc8572' },
  ],
  'ch-hw-crypto': [
    { label: 'NIST FIPS 204: Module-Lattice-Based Digital Signature Standard (ML-DSA, 2024)', url: 'https://csrc.nist.gov/pubs/fips/204/final' },
    { label: 'NIST FIPS 205: Stateless Hash-Based Digital Signature Standard (SLH-DSA, 2024)', url: 'https://csrc.nist.gov/pubs/fips/205/final' },
    { label: 'RFC 6962: Certificate Transparency', url: 'https://datatracker.ietf.org/doc/html/rfc6962' },
  ],
  'ch-ver-infer': [
    { label: 'Patel et al.: Splitwise — Efficient Generative LLM Inference Using Phase Splitting (ISCA 2024)', url: 'https://arxiv.org/abs/2311.18677' },
    { label: 'Qin et al.: Mooncake — A KVCache-centric Architecture for Serving LLM Chatbot (USENIX FAST 2025)', url: 'https://www.usenix.org/conference/fast25/presentation/qin' },
  ],
  'ch-ver-ai': [
    { label: 'Shavit: What Does It Take to Catch a Chinchilla? Verifying Rules on Large-Scale Neural Network Training (2023)', url: 'https://arxiv.org/abs/2303.11341' },
    { label: 'Kulp et al. (RAND): Hardware-Enabled Governance Mechanisms (2024)', url: 'https://www.rand.org/pubs/working_papers/WRA3056-1.html' },
  ],
  'ch-pm-accept': [
    { label: 'NVIDIA nccl-tests: Collective Communication Benchmarks', url: 'https://github.com/NVIDIA/nccl-tests' },
  ],
  'ch-rf-udp': [
    { label: 'RFC 9114: HTTP/3', url: 'https://datatracker.ietf.org/doc/html/rfc9114' },
    { label: 'RFC 7510: Encapsulating MPLS in UDP', url: 'https://datatracker.ietf.org/doc/html/rfc7510' },
  ],
  'ch-rf-8365': [
    { label: 'RFC 9136: IP Prefix Advertisement in Ethernet VPN (EVPN)', url: 'https://datatracker.ietf.org/doc/html/rfc9136' },
    { label: 'RFC 9012: The BGP Tunnel Encapsulation Attribute', url: 'https://datatracker.ietf.org/doc/html/rfc9012' },
  ],
};

// Inline RFCs present in chapters that were omitted from the master #sources section
export const MISSING_MASTER_RFCS = [
  ['2385', 'Protection of BGP Sessions via the TCP MD5 Signature Option'],
  ['2697', 'A Single Rate Three Color Marker (srTCM)'],
  ['2698', 'A Two Rate Three Color Marker (trTCM)'],
  ['2918', 'Route Refresh Capability for BGP-4'],
  ['3168', 'The Addition of Explicit Congestion Notification (ECN) to IP'],
  ['3704', 'Ingress Filtering for Multihomed Networks (BCP 84 / uRPF)'],
  ['4360', 'BGP Extended Communities Attribute'],
  ['5065', 'Autonomous System Confederations for BGP'],
  ['5176', 'Dynamic Authorization Extensions to RADIUS (CoA)'],
  ['5883', 'Bidirectional Forwarding Detection (BFD) for Multihop Paths'],
  ['5925', 'The TCP Authentication Option (TCP-AO)'],
  ['6330', 'RaptorQ Forward Error Correction Scheme for Object Delivery'],
  ['6614', 'Transport Layer Security (TLS) Encryption for RADIUS (RadSec)'],
  ['6769', 'Simple Virtual Aggregation (S-VA)'],
  ['6962', 'Certificate Transparency'],
  ['7296', 'Internet Key Exchange Protocol Version 2 (IKEv2)'],
  ['7510', 'Encapsulating MPLS in UDP'],
  ['7950', 'The YANG 1.1 Data Modeling Language'],
  ['8040', 'RESTCONF Protocol'],
  ['8572', 'Secure Zero Touch Provisioning (SZTP)'],
  ['8704', 'Enhanced Feasible-Path Unicast Reverse Path Forwarding (EFP-uRPF)'],
  ['8956', 'Dissemination of Flow Specification Rules for IPv6'],
  ['9012', 'The BGP Tunnel Encapsulation Attribute'],
  ['9114', 'HTTP/3'],
  ['9136', 'IP Prefix Advertisement in Ethernet VPN (EVPN)'],
  ['9887', 'TACACS+ over TLS 1.3'],
];
