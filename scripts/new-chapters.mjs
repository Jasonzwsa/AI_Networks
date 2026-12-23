// Four new, primary-source-referenced chapters filling the 2026–2027 AI networking gaps:
// 1. rack-power       (Part 11: Hardware, physical security and trust)
// 2. sec-multitenant  (Part 9:  Network security)
// 3. scale-across     (Part 15: Industry frameworks (OCP))
// 4. k8s-ai           (Part 8:  Linux, the kernel and RDMA)

export const NEW_CHAPTERS = [
  // ===========================================================================
  // 1. Rack-scale power, liquid cooling and optical thermals
  // ===========================================================================
  {
    slug: 'rack-power',
    numberLabel: 'Chapter 70',
    kick: 'Chapter 70 · Hardware, physical security and trust',
    title: 'Rack-scale power, liquid cooling and optical thermals',
    partId: 'part-hardware-physical-security-and-trust',
    partTitle: 'Hardware, physical security and trust',
    insertAfterSlug: 'hw-board',
    skillsArea: 'Network hardware, bring-up and physical security',
    lead: 'At 120–600 kW per rack and 200 Gb/s per electrical lane, physics dictates network topology before routing protocols ever get a vote. Copper reach shrinks to about two metres, 800G and 1.6T pluggable optics draw 15–30 W each, and liquid cooling loops decide where switches can physically sit.',
    leadHtml:
      'At 120–600 kW per rack and 200 Gb/s per electrical lane, physics dictates network topology before routing protocols ever get a vote. Copper reach shrinks to about two metres, 800G and 1.6T pluggable optics draw 15–30 W each, and liquid cooling loops decide where switches can physically sit.',
    headings: [
      { id: 'rp-power', text: 'From 15 kW air racks to 120+ kW liquid racks' },
      { id: 'rp-ashrae', text: 'ASHRAE liquid cooling classes and CDU loops' },
      { id: 'rp-optics', text: 'Optical module thermals: DSP pluggables, LPO and CPO/ELSFP' },
      { id: 'rp-topo', text: 'How power and copper reach shape fabric topology' },
    ],
    diagram: {
      id: 'diag-rack-power-1',
      title: 'Direct-to-chip liquid cooling loop and optical thermal zones in an AI rack',
      caption: 'Facility water cools a CDU heat exchanger; secondary TCS coolant cools GPUs and switch ASICs while front-panel air or cold plates cool 15–30 W optics and ELSFP lasers.',
      captionHtml:
        'Facility water cools a CDU heat exchanger; secondary TCS coolant cools GPUs and switch ASICs while front-panel air or cold plates cool 15–30 W optics and ELSFP lasers.<sup class="cite"><a href="https://www.oiforum.com/wp-content/uploads/OIF-ELSFP-02.0.pdf" target="_blank" rel="noopener" title="OIF: External Laser Small Form Factor Pluggable (ELSFP) Implementation Agreement (2025)">[2]</a></sup>',
      viewBox: '0 0 800 320',
      svg: `<svg class="dg" viewBox="0 0 800 320" style="min-width:700px" role="img" aria-label="Direct-to-chip liquid cooling loop and optical thermal zones in an AI rack"><defs><marker id="ar-rp" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="mk"/></marker></defs><text class="t tb" x="20" y="24" text-anchor="start">Thermal architecture of a 120+ kW liquid-cooled AI rack</text><rect class="bx" x="20" y="52" width="160" height="84" rx="10"/><text class="t tb" x="100" y="82" text-anchor="middle">Facility Plant</text><text class="ts" x="100" y="102" text-anchor="middle">ASHRAE W32–W45</text><text class="ts" x="100" y="120" text-anchor="middle">Chiller / dry cooler</text><rect class="bxa" x="230" y="52" width="150" height="84" rx="10"/><text class="t tb" x="305" y="82" text-anchor="middle">CDU</text><text class="ts" x="305" y="102" text-anchor="middle">Heat exchanger</text><text class="ts" x="305" y="120" text-anchor="middle">FWS ↔ TCS loop</text><line class="ln" x1="180" y1="80" x2="230" y2="80" marker-end="url(#ar-rp)"/><line class="lm" x1="230" y1="110" x2="180" y2="110" marker-end="url(#ar-rp)"/><rect class="bx" x="430" y="44" width="340" height="240" rx="12"/><text class="t tb" x="600" y="68" text-anchor="middle">ORv3 Liquid-Cooled AI Rack (120+ kW)</text><rect class="bxk" x="454" y="86" width="150" height="54" rx="8"/><text class="tw" x="529" y="110" text-anchor="middle">GPU + NVSwitch</text><text class="tw" x="529" y="128" text-anchor="middle">Direct cold plates</text><rect class="bxa" x="454" y="154" width="150" height="54" rx="8"/><text class="t tb" x="529" y="178" text-anchor="middle">Switch ASIC</text><text class="ts" x="529" y="196" text-anchor="middle">51.2T / 102.4T (1+ kW)</text><rect class="bx" x="624" y="86" width="126" height="122" rx="8"/><text class="t tb" x="687" y="114" text-anchor="middle">Front Faceplate</text><text class="ts" x="687" y="136" text-anchor="middle">800G / 1.6T OSFP</text><text class="ts" x="687" y="154" text-anchor="middle">15–30 W / module</text><text class="ts" x="687" y="174" text-anchor="middle">or ELSFP CW lasers</text><text class="ts" x="687" y="192" text-anchor="middle">(hot-swappable)</text><line class="hl" x1="380" y1="84" x2="454" y2="112"/><line class="ln" x1="380" y1="84" x2="454" y2="112" marker-end="url(#ar-rp)"/><line class="ln" x1="380" y1="108" x2="454" y2="180" marker-end="url(#ar-rp)"/><line class="lm" x1="454" y1="226" x2="305" y2="226"/><line class="lm" x1="305" y1="226" x2="305" y2="136" marker-end="url(#ar-rp)"/><text class="ts" x="380" y="246" text-anchor="middle">Warm coolant return to CDU</text><rect class="bx" x="454" y="222" width="296" height="44" rx="8"/><text class="t" x="602" y="242" text-anchor="middle">Short copper backplane / DACs (&lt; 2 m)</text><text class="ts" x="602" y="258" text-anchor="middle">Optical breakout leaves rack to leaf/spine tiers</text></svg>`,
      nodeCount: 7,
      edgeCount: 7,
    },
    bodyHtml: `<div data-diagram-id="diag-rack-power-1"></div>
<h3 id="rp-power">From 15 kW air racks to 120+ kW liquid racks</h3>
<p>Traditional enterprise and cloud data-centre racks draw 10–25 kW and reject all heat into chilled air. Modern rack-scale AI platforms break that envelope completely: an NVIDIA GB200 NVL72 rack draws roughly 120–132 kW<sup class="cite"><a href="https://www.nvidia.com/en-us/data-center/gb200-nvl72/" target="_blank" rel="noopener" title="NVIDIA: GB200 NVL72 specifications">[1]</a></sup>, and next-generation rack architectures (such as Vera Rubin and AMD Helios) push further into 200+ kW territory. Air alone cannot remove that much heat per square metre without extreme fan power and thermal throttling, so <strong>Direct-to-Chip Liquid Cooling (DLC)</strong> moves 70–85% of rack heat through cold plates mounted directly on GPUs, CPUs, NVSwitches, and increasingly 102.4 Tb/s Ethernet/IB switch ASICs.</p>
<ul>
<li><strong>Residual air load still matters for networking:</strong> Even in a liquid-cooled rack, 15–30% of power dissipates to air—especially across NICs, power shelves, and front-panel optical transceivers—so racks still need controlled airflow and rear-door heat exchangers or room air handling.</li>
<li><strong>Switch power is no longer rounding error:</strong> A fully populated 64 × 1.6T (102.4 Tb/s) switch with 64 optical modules at ~25 W each spends roughly <strong>1.6 kW on optics alone</strong> before counting the ASIC, CPU, and fans—roughly 2.5–3.5 kW per 1U/2U switch.</li>
</ul>
<h3 id="rp-ashrae">ASHRAE liquid cooling classes and CDU loops</h3>
<p>Liquid-cooled fabrics split cooling into two loops separated by a <strong>Coolant Distribution Unit (CDU)</strong> heat exchanger: the building's <strong>Facility Water System (FWS)</strong> on the primary side and the clean, treated <strong>Technology Cooling System (TCS)</strong> running through rack manifolds and server cold plates on the secondary side. ASHRAE TC 9.9 defines facility water supply temperature classes by their upper supply limit in °C (all sharing a 2 °C lower bound)<sup class="cite"><a href="https://www.ashrae.org/technical-resources/bookstore/datacom-series" target="_blank" rel="noopener" title="ASHRAE TC 9.9: Thermal Guidelines for Data Processing Environments (5th Edition)">[3]</a></sup>:</p>
<div class="scroll tw"><table class="stack"><thead><tr><th>ASHRAE Class</th><th>Facility Water Supply</th><th>Cooling Plant Implication</th></tr></thead><tbody>
<tr><td data-l="ASHRAE Class"><strong>W17 / W27</strong></td><td data-l="Facility Water Supply">2–17 °C / 2–27 °C</td><td data-l="Cooling Plant Implication">Requires mechanical chillers or cooling towers; needed by older/tight-margin components</td></tr>
<tr><td data-l="ASHRAE Class"><strong>W32</strong></td><td data-l="Facility Water Supply">2–32 °C</td><td data-l="Cooling Plant Implication">Mostly cooling towers and water-side economisers; greatly reduced chiller hours</td></tr>
<tr><td data-l="ASHRAE Class"><strong>W40</strong></td><td data-l="Facility Water Supply">2–40 °C</td><td data-l="Cooling Plant Implication">Added in ASHRAE 5th Edition specifically for warmer direct-to-chip AI accelerator loops</td></tr>
<tr><td data-l="ASHRAE Class"><strong>W45 / W+</strong></td><td data-l="Facility Water Supply">2–45 °C / &gt;45 °C</td><td data-l="Cooling Plant Implication">Chiller-less dry-cooler operation in most climates; enables district waste-heat reuse</td></tr>
</tbody></table></div>
<p>Network engineers must check whether liquid-cooled leaf switches (such as ORv3 102.4T switches) match the compute rack's TCS water temperature class and quick-disconnect manifold specification—otherwise switches end up in separate air-cooled end-of-row racks, forcing optical cables on links that could have been copper.</p>
<h3 id="rp-optics">Optical module thermals: DSP pluggables, LPO and CPO/ELSFP</h3>
<p>At 800G and 1.6T, optical transceiver thermal density is one of the hardest hardware bottlenecks on the switch faceplate:</p>
<div class="scroll tw"><table class="stack"><thead><tr><th>Approach</th><th>Typical Power / 800G–1.6T</th><th>Thermal &amp; Operational Trade-off</th></tr></thead><tbody>
<tr><td data-l="Approach"><strong>Retimed DSP pluggables (OSFP / QSFP-DD)</strong></td><td data-l="Typical Power / 800G–1.6T">~14–18 W (800G); ~22–30 W (1.6T)</td><td data-l="Thermal &amp; Operational Trade-off">Full interoperability and diagnostics (CMIS); finned-top OSFP needed to stay below ~70 °C case temp</td></tr>
<tr><td data-l="Approach"><strong>Linear Pluggable Optics (LPO)</strong></td><td data-l="Typical Power / 800G–1.6T">~5–9 W (800G)</td><td data-l="Thermal &amp; Operational Trade-off">Removes the module DSP, roughly halving optics power and cutting latency; relies on switch/NIC SerDes equalisation and tighter link-budget qualification</td></tr>
<tr><td data-l="Approach"><strong>Co-Packaged Optics (CPO) + OIF ELSFP</strong></td><td data-l="Typical Power / 800G–1.6T">~3–5 pJ/bit (major system savings)</td><td data-l="Thermal &amp; Operational Trade-off">Moves optical engines onto the switch package substrate; keeps failure-prone lasers out on the cold front faceplate in hot-swappable <strong>ELSFP</strong> modules supplying unmodulated CW light via blind-mate connectors<sup class="cite"><a href="https://www.oiforum.com/wp-content/uploads/OIF-ELSFP-02.0.pdf" target="_blank" rel="noopener" title="OIF: External Laser Small Form Factor Pluggable (ELSFP) Implementation Agreement (2025)">[2]</a></sup></td></tr>
</tbody></table></div>
<div class="box math"><p class="bt">Worked numbers: Optics power in a 16,384-GPU cluster</p><ul>
<li>Suppose each GPU has an 800G NIC connected to a 2-tier Clos fabric (4 optical ends per GPU if server–leaf and leaf–spine are all optical = 65,536 transceivers).</li>
<li>At <strong>16 W per 800G DSP transceiver</strong>, optics alone draw <code>65,536 × 16 W ≈ 1.05 MW</code> of continuous power—before a single GPU or switch ASIC is powered on.</li>
<li>Replacing server–leaf links with passive copper DACs or AECs cuts optical count in half (~525 kW saved); moving remaining links to LPO or CPO saves hundreds of kilowatts more and slashes cooling overhead.</li>
</ul></div>
<h3 id="rp-topo">How power and copper reach shape fabric topology</h3>
<ul>
<li><strong>The 2-metre copper cliff at 224G/lane:</strong> Passive copper DACs reach roughly 1–2 m at 200 Gb/s per lane (IEEE 802.3dj)<sup class="cite"><a href="https://techblog.comsoc.org/2026/12/12/what-the-ieee-802-3dj-standard-and-1-6tbe-mean-for-high-speed-lans-and-infiniband/" target="_blank" rel="noopener" title="IEEE ComSoc Technology Blog: what the IEEE 802.3dj standard and 1.6TbE mean (December 2026)">[4]</a></sup>. That forces scale-up domains (NVLink/UALink) into dense cable cartridges inside a single rack (NVL72, Helios) and drives top-of-rack or middle-of-rack leaf placement to avoid burning optical power on every server downlink.</li>
<li><strong>Row-level power density spreads racks apart:</strong> If a colocation hall caps floor loading or power per row, racks must be spaced further apart—turning short-reach SR/DR multimode or copper runs into longer single-mode DR4/DR8/FR4 optical runs and increasing both BOM cost and transceiver power.</li>
<li><strong>Hot-aisle optics temperature alarms:</strong> Optical laser reliability degrades exponentially with temperature; monitor CMIS module case temperatures continuously via gNMI and alert well before the 70 °C commercial threshold, since overheated transceivers first show up as rising RS-FEC high-symbol-error bins and intermittent link flaps.</li>
</ul>
<div class="check"><p class="bt">Check yourself</p>
<details><summary>Why does Co-Packaged Optics (CPO) pair with OIF ELSFP front-panel modules?</summary><p>Lasers are the most heat-sensitive and failure-prone part of an optical link. Putting the modulators next to the switch ASIC saves SerDes power, while placing unmodulated continuous-wave (CW) lasers in hot-swappable ELSFP modules on the cooler front faceplate preserves field replaceability without pulling the entire switch.</p></details>
<details><summary>Why did ASHRAE add the W40 liquid-cooling class?</summary><p>High-TDP AI accelerators can safely run warmer coolant loops (up to 40–45 °C facility water supply), letting data centres eliminate mechanical chillers for most or all of the year using dry coolers and cooling towers.</p></details>
<details><summary>How can facility floor-power limits change a network BOM?</summary><p>Lower power density per rack forces racks to be spaced further apart across the hall, pushing links past passive copper (~1–2 m) or short-reach limits into higher-cost, higher-power single-mode optical transceivers.</p></details>
</div>`,
    references: [
      { num: 1, label: 'NVIDIA: GB200 NVL72 liquid-cooled rack-scale architecture', url: 'https://www.nvidia.com/en-us/data-center/gb200-nvl72/' },
      { num: 2, label: 'OIF: External Laser Small Form Factor Pluggable (ELSFP) Implementation Agreement (2025)', url: 'https://www.oiforum.com/wp-content/uploads/OIF-ELSFP-02.0.pdf' },
      { num: 3, label: 'ASHRAE TC 9.9: Thermal Guidelines for Data Processing Environments (5th Edition, W17–W45 classes)', url: 'https://www.ashrae.org/technical-resources/bookstore/datacom-series' },
      { num: 4, label: 'IEEE ComSoc Technology Blog: what the IEEE 802.3dj standard and 1.6TbE mean (December 2026)', url: 'https://techblog.comsoc.org/2026/12/12/what-the-ieee-802-3dj-standard-and-1-6tbe-mean-for-high-speed-lans-and-infiniband/' },
    ],
    quiz: [
      {
        id: 'q487',
        question: 'In a Co-Packaged Optics (CPO) switch, what is the role of an OIF ELSFP module?',
        options: [
          'It supplies unmodulated continuous-wave (CW) laser light from the faceplate so lasers stay hot-swappable',
          'It retimes 1.6 Tb/s Ethernet lanes with an integrated PAM4 DSP before handing electrical signals to the ASIC',
          'It converts 400GBASE-DR4 parallel single-mode optics into passive copper DAC breakout channels at the faceplate',
          'It monitors coolant manifold differential pressure and throttles CDU pumps when rack inlet water warms up',
        ],
        answerIndex: 0,
        explanation: 'OIF ELSFP separates failure-prone, heat-sensitive CW lasers onto hot-swappable front-panel modules feeding the co-packaged optical engines via blind-mate optical connectors.',
      },
      {
        id: 'q488',
        question: 'What is the main operational advantage of moving a liquid-cooled AI facility from ASHRAE W17 to W40/W45?',
        options: [
          'It doubles the maximum electrical reach of 200 Gb/s per lane passive copper DAC cables across racks',
          'It removes the need for a Coolant Distribution Unit (CDU) between facility water and server cold plates',
          'It allows chiller-less heat rejection via dry coolers or cooling towers in most climates, cutting PUE',
          'It lets 1.6T optical transceivers run without Reed-Solomon forward error correction inside the switch',
        ],
        answerIndex: 2,
        explanation: 'Higher facility supply water temperatures (40–45 °C) allow heat rejection directly to ambient air through dry coolers or cooling towers without continuous mechanical chiller operation.',
      },
      {
        id: 'q489',
        question: 'Roughly how much continuous power do 65,536 retimed 800G DSP optical transceivers draw at 16 W each?',
        options: ['About 105 kW', 'About 1.05 MW', 'About 525 kW', 'About 10.5 MW'],
        answerIndex: 1,
        explanation: '65,536 × 16 W = 1,048,576 W ≈ 1.05 MW for transceivers alone, illustrating why DACs, LPO, and CPO matter at cluster scale.',
      },
      {
        id: 'q490',
        question: 'What separates the Facility Water System (FWS) from the cleaner Technology Cooling System (TCS) inside a liquid-cooled cluster?',
        options: [
          'The optical circuit switch patch panel',
          'The top-of-rack switch chassis manifold',
          'The Baseboard Management Controller (BMC)',
          'The Coolant Distribution Unit (CDU) heat exchanger',
        ],
        answerIndex: 3,
        explanation: 'The CDU isolates the building FWS loop from the treated secondary TCS coolant circulating through server and switch cold plates.',
      },
      {
        id: 'q491',
        question: 'Why does transceiver overheating often show up as intermittent AI training slowdowns before a link drops hard?',
        options: [
          'BGP peers reduce LOCAL_PREF on routes advertised across optical cages whose CMIS sensor exceeds 50 °C',
          'Higher laser temperature increases bit error rates, pushing RS-FEC into high error bins and brief flaps',
          'Switch firmware automatically falls back from lossless RoCEv2 RDMA queues to standard kernel TCP sockets',
          'Optical transceivers renegotiate link speed down from 800G to 100G without notifying the routing daemon',
        ],
        answerIndex: 1,
        explanation: 'Laser performance degrades with heat; tracking CMIS temperatures alongside RS-FEC error bins catches thermal degradation before links drop.',
      },
    ],
    glossary: [
      { term: 'CDU (Coolant Distribution Unit)', definition: 'Heat exchanger and pumping unit separating a building Facility Water System (FWS) from the treated Technology Cooling System (TCS) feeding server and switch cold plates.' },
      { term: 'DLC (Direct-to-Chip Liquid Cooling)', definition: 'Cooling high-TDP GPUs, CPUs, and switch ASICs via liquid cold plates mounted directly on the packages.' },
      { term: 'ELSFP (External Laser Small Form-Factor Pluggable)', definition: 'OIF-standardised hot-swappable front-panel module delivering unmodulated continuous-wave (CW) laser light to Co-Packaged Optics engines.' },
      { term: 'ASHRAE W40 / W45', definition: 'ASHRAE TC 9.9 liquid-cooling classes permitting facility water supply up to 40 °C or 45 °C for chiller-less heat rejection.' },
    ],
  },

  // ===========================================================================
  // 2. Multi-tenant GPU cloud isolation and bare-metal security
  // ===========================================================================
  {
    slug: 'sec-multitenant',
    numberLabel: 'Chapter 71',
    kick: 'Chapter 71 · Network security',
    title: 'Multi-tenant GPU cloud isolation and bare-metal security',
    partId: 'part-network-security',
    partTitle: 'Network security',
    insertAfterSlug: 'sec-l2',
    skillsArea: 'Network security: threats, protocols, access, DDoS',
    lead: 'Running multiple untrusted tenants on bare-metal GPU servers with line-rate RDMA breaks classic cloud assumptions: the tenant owns root on the host OS, while a single misconfigured lossless queue or leaked RDMA key can disrupt or spy on neighbours across the fabric.',
    leadHtml:
      'Running multiple untrusted tenants on bare-metal GPU servers with line-rate RDMA breaks classic cloud assumptions: the tenant owns root on the host OS, while a single misconfigured lossless queue or leaked RDMA key can disrupt or spy on neighbours across the fabric.',
    headings: [
      { id: 'mt-threat', text: 'Why bare-metal RDMA multi-tenancy is hard' },
      { id: 'mt-dpu', text: 'The DPU security boundary: moving control off the host' },
      { id: 'mt-fabric', text: 'Fabric isolation: EVPN/VXLAN VRFs, P_Keys and namespaces' },
      { id: 'mt-noisy', text: 'Containing noisy neighbours and sanitising hardware on teardown' },
    ],
    diagram: {
      id: 'diag-sec-multitenant-1',
      title: 'Multi-tenant GPU host isolation using a DPU security boundary and fabric VRFs',
      caption: 'Untrusted tenant root lives on the host CPU and GPUs; the DPU enforces VXLAN/VRF encapsulation, ACLs, and RDMA rate limits before traffic enters the shared fabric.',
      captionHtml:
        'Untrusted tenant root lives on the host CPU and GPUs; the DPU enforces VXLAN/VRF encapsulation, ACLs, and RDMA rate limits before traffic enters the shared fabric.<sup class="cite"><a href="https://www.nvidia.com/content/dam/en-zz/Solutions/Data-Center/documents/datasheet-nvidia-bluefield-3-dpu.pdf" target="_blank" rel="noopener" title="NVIDIA: BlueField-3 DPU Datasheet">[1]</a></sup>',
      viewBox: '0 0 800 300',
      svg: `<svg class="dg" viewBox="0 0 800 300" style="min-width:700px" role="img" aria-label="Multi-tenant GPU host isolation using a DPU security boundary and fabric VRFs"><defs><marker id="ar-mt" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="mk"/></marker></defs><text class="t tb" x="20" y="24" text-anchor="start">Untrusted host vs. provider-controlled DPU and fabric isolation</text><rect class="bx dashbox" x="20" y="48" width="210" height="218" rx="10"/><text class="t tb" x="125" y="72" text-anchor="middle">Tenant Host (Untrusted Root)</text><rect class="bxk" x="42" y="92" width="166" height="44" rx="8"/><text class="tw" x="125" y="112" text-anchor="middle">Tenant OS / Containers</text><text class="tw" x="125" y="128" text-anchor="middle">Root on host CPU</text><rect class="bx" x="42" y="152" width="166" height="44" rx="8"/><text class="t tb" x="125" y="172" text-anchor="middle">8 × GPUs (HBM)</text><text class="ts" x="125" y="188" text-anchor="middle">NVLink domain</text><rect class="bx" x="42" y="210" width="166" height="38" rx="8"/><text class="ts" x="125" y="233" text-anchor="middle">PCIe SR-IOV VFs (no admin)</text><rect class="bxa" x="285" y="48" width="210" height="218" rx="10"/><text class="t tb" x="390" y="72" text-anchor="middle">Provider DPU / SmartNIC</text><text class="ts" x="390" y="92" text-anchor="middle">Separate Arm SoC &amp; root of trust</text><rect class="bx" x="305" y="108" width="170" height="38" rx="6"/><text class="t" x="390" y="131" text-anchor="middle">VXLAN / GENEVE + VRF</text><rect class="bx" x="305" y="156" width="170" height="38" rx="6"/><text class="t" x="390" y="179" text-anchor="middle">DSCP / PFC / ACL policing</text><rect class="bx" x="305" y="204" width="170" height="38" rx="6"/><text class="t" x="390" y="227" text-anchor="middle">Line-rate IPsec / PSP / MACsec</text><rect class="bx" x="550" y="48" width="230" height="218" rx="10"/><text class="t tb" x="665" y="72" text-anchor="middle">Shared AI Back-End Fabric</text><rect class="bx" x="572" y="96" width="186" height="58" rx="8"/><text class="t tb" x="665" y="120" text-anchor="middle">Tenant A Slice</text><text class="ts" x="665" y="138" text-anchor="middle">VNI 1001 / VRF-A / P_Key A</text><rect class="bx" x="572" y="176" width="186" height="58" rx="8"/><text class="t tb" x="665" y="200" text-anchor="middle">Tenant B Slice</text><text class="ts" x="665" y="218" text-anchor="middle">VNI 2002 / VRF-B / P_Key B</text><line class="hl" x1="230" y1="156" x2="285" y2="156"/><line class="ln" x1="230" y1="156" x2="285" y2="156" marker-end="url(#ar-mt)"/><line class="ln" x1="495" y1="125" x2="572" y2="125" marker-end="url(#ar-mt)"/><line class="lm" x1="495" y1="205" x2="572" y2="205" marker-end="url(#ar-mt)"/></svg>`,
      nodeCount: 11,
      edgeCount: 4,
    },
    bodyHtml: `<div data-diagram-id="diag-sec-multitenant-1"></div>
<h3 id="mt-threat">Why bare-metal RDMA multi-tenancy is hard</h3>
<p>In a neocloud or hyperscale AI cloud, customers frequently rent whole bare-metal GPU servers (or multi-rack slices) with root access so they can tune kernels, NCCL, and drivers. That immediately eliminates the hypervisor as an enforcement point on the host CPU and introduces four concrete risks:</p>
<ul>
<li><strong>Spoofed overlay/underlay headers:</strong> A host with root on a plain NIC can forge source IPs, DSCP markings, or VLAN tags unless the leaf switch or a provider-controlled DPU strips and re-stamps them.</li>
<li><strong>PFC pause-frame weaponisation:</strong> On a shared lossless RoCEv2 fabric, a malicious or buggy tenant host that stops draining its RX ring (or injects raw Ethernet pause frames) can trigger PFC back-pressure that stalls unrelated tenants sharing the same spine switches.</li>
<li><strong>State persistence across rentals:</strong> GPU HBM, local NVMe drives, NIC firmware/flash, and BMC settings can retain tenant weights, prompts, or credentials if a node is reallocated without cryptographic wiping and firmware verification.</li>
<li><strong>Scale-up domain boundary:</strong> Inside a multi-node NVLink/NVSwitch rack (such as a 72-GPU GB200 NVL72), GPUs share high-speed coherent interconnect across compute trays. Dividing that rack among untrusted tenants requires <strong>NVIDIA NVLink Partitioning</strong>, which uses the NVSwitch control plane (NMX Controller via Mission Control or Base Command Manager) to carve the rack into separate hardware-isolated NVLink domains so trays in different partitions cannot establish NVLink connections or share memory<sup class="cite"><a href="https://docs.nvidia.com/mission-control/docs/systems-administration-guide/2.5.0/nvlink-partition-management.html" target="_blank" rel="noopener" title="NVIDIA Mission Control: NVLink Partition Management">[6]</a></sup>. By contrast, <strong>MIG</strong> divides a single GPU into isolated instances, and <strong>Confidential Computing</strong> blocks outside access to protected GPU memory and encrypts data crossing PCIe. The contents of HBM are access-controlled, not encrypted.</li>
</ul>
<h3 id="mt-dpu">The DPU security boundary: moving control off the host</h3>
<p>Cloud providers isolate bare-metal GPU hosts by placing a provider-managed <strong>Data Processing Unit (DPU)</strong> or SmartNIC (such as NVIDIA BlueField, AWS Nitro, or AMD Pensando) between the host PCIe bus and the network<sup class="cite"><a href="https://www.nvidia.com/content/dam/en-zz/Solutions/Data-Center/documents/datasheet-nvidia-bluefield-3-dpu.pdf" target="_blank" rel="noopener" title="NVIDIA: BlueField-3 DPU Datasheet">[1]</a></sup>:</p>
<ul>
<li><strong>Isolated control plane:</strong> The DPU boots its own signed firmware and Linux/RTOS on independent Arm cores, managed exclusively over the provider's out-of-band network. The tenant on the x86/Arm host sees only PCIe Virtual Functions (VFs) and cannot alter DPU routing, VRF mapping, or firewall rules.</li>
<li><strong>Hardware-enforced encapsulation and crypto:</strong> The DPU attaches each tenant's EVPN/VXLAN VNI (or GENEVE/SRv6 header), enforces per-tenant ACLs and anti-spoofing, and can encrypt east-west traffic at line rate with IPsec, PSP, or MACsec—transparently to the tenant's RDMA verbs.</li>
<li><strong>Zero-trust PCIe posture:</strong> Combine DPU isolation with IOMMU enabled on the host and attested boot (TPM/SPDM/BMC measured boot, <a href="/chapter/hw-attest">chapter 50</a>) before admitting a returning bare-metal node back into the production pool.</li>
</ul>
<h3 id="mt-fabric">Fabric isolation: EVPN/VXLAN VRFs, P_Keys and namespaces</h3>
<div class="scroll tw"><table class="stack"><thead><tr><th>Fabric / Layer</th><th>Isolation Mechanism</th><th>What It Enforces</th></tr></thead><tbody>
<tr><td data-l="Fabric / Layer"><strong>RoCEv2 Ethernet fabric</strong></td><td data-l="Isolation Mechanism">EVPN-VXLAN (<a class="rfc" href="https://datatracker.ietf.org/doc/html/rfc8365" target="_blank" rel="noopener">RFC 8365</a>) + per-tenant L3 VRFs (<a class="rfc" href="https://datatracker.ietf.org/doc/html/rfc9136" target="_blank" rel="noopener">RFC 9136</a>)<sup class="cite"><a href="https://datatracker.ietf.org/doc/html/rfc8365" target="_blank" rel="noopener" title="RFC 8365: A Network Virtualization Overlay Solution Using Ethernet VPN (EVPN)">[2]</a></sup></td><td data-l="What It Enforces">Separate tenant routing tables and overlapping IP spaces; leaves enforce VRF boundaries at the edge</td></tr>
<tr><td data-l="Fabric / Layer"><strong>InfiniBand fabric</strong></td><td data-l="Isolation Mechanism">15-bit Partition Keys (<code>P_Keys</code>) programmed by the Subnet Manager<sup class="cite"><a href="https://www.infinibandta.org/ibta-specification/" target="_blank" rel="noopener" title="IBTA: InfiniBand Architecture Specification">[3]</a></sup></td><td data-l="What It Enforces">Hardware-checked membership on every IB packet; limited members cannot communicate with each other, only with full members</td></tr>
<tr><td data-l="Fabric / Layer"><strong>Multi-pod Kubernetes host</strong></td><td data-l="Isolation Mechanism">SR-IOV VFs + <code>rdma system set netns exclusive</code><sup class="cite"><a href="https://docs.nvidia.com/networking/network-operator" target="_blank" rel="noopener" title="NVIDIA Network Operator: SR-IOV and RDMA isolation">[4]</a></sup></td><td data-l="What It Enforces">Each pod receives dedicated RDMA VFs visible only inside its own Linux network namespace (unlike shared mode)</td></tr>
<tr><td data-l="Fabric / Layer"><strong>NVLink scale-up rack</strong></td><td data-l="Isolation Mechanism">NVIDIA NVLink Partitioning (NVSwitch / NMX Controller)<sup class="cite"><a href="https://docs.nvidia.com/mission-control/docs/systems-administration-guide/2.5.0/nvlink-partition-management.html" target="_blank" rel="noopener" title="NVIDIA Mission Control: NVLink Partition Management">[6]</a></sup></td><td data-l="What It Enforces">Carves a multi-node NVLink rack (e.g. NVL72) into separate hardware isolation domains with exclusive NVLink paths per tenant (distinct from MIG, which slices one GPU)</td></tr>
<tr><td data-l="Fabric / Layer"><strong>Wire confidentiality</strong></td><td data-l="Isolation Mechanism">MACsec (hop-by-hop) or IPsec / PSP / UET TSS (end-to-end)</td><td data-l="What It Enforces">Prevents eavesdropping or packet injection on shared spine/inter-building links</td></tr>
</tbody></table></div>
<h3 id="mt-noisy">Containing noisy neighbours and sanitising hardware on teardown</h3>
<ul>
<li><strong>PFC watchdog and DSCP re-marking at the edge:</strong> Never trust tenant-supplied DSCP or PCP bits blindly. Re-mark traffic at the DPU or leaf ingress, enforce strict PFC watchdog timers (e.g., 200 ms detection / 200–400 ms drop-and-recover) so one stalled tenant port drops its own traffic instead of spreading pause storms to neighbouring tenants, and prefer lossy/spraying transports (UET, MetaRoCE, MRC) on multi-tenant Ethernet fabrics where possible.</li>
<li><strong>Automated bare-metal reprovisioning hygiene:</strong> Between tenants, a provider workflow should (1) fence the host's leaf/DPU ports into a quarantine VLAN/VRF, (2) reset GPUs and scrub HBM + local NVMe via cryptographic erase (NVMe Format/Sanitize), (3) re-verify BIOS, BMC, NIC, and GPU firmware hashes against known-good baselines (NIST SP 800-88 / SP 800-193<sup class="cite"><a href="https://csrc.nist.gov/pubs/sp/800/193/final" target="_blank" rel="noopener" title="NIST SP 800-193: Platform Firmware Resiliency Guidelines">[5]</a></sup>), and (4) only then attach the new tenant's VRF/P_Key.</li>
</ul>
<div class="check"><p class="bt">Check yourself</p>
<details><summary>Why can't host-OS firewall rules alone isolate bare-metal GPU tenants?</summary><p>A bare-metal tenant has root privileges on the host OS and can disable iptables/nftables, forge DSCP markings, or craft raw Ethernet frames. Enforcement must live outside tenant control—in a provider-managed DPU and on the leaf switch.</p></details>
<details><summary>How can one tenant degrade another tenant on a shared RoCEv2 fabric even when VRFs separate their IPs?</summary><p>VRFs isolate Layer 3 routing, not Layer 2 Priority Flow Control queues. If a tenant host stalls and emits persistent PFC pause frames on the shared lossless priority, back-pressure can spread across spines unless edge PFC watchdogs and per-tenant rate/isolation controls contain it.</p></details>
<details><summary>What does <code>rdma system set netns exclusive</code> protect against?</summary><p>In Linux's default shared mode, every network namespace sees all host RDMA devices. Exclusive mode binds each RDMA device or SR-IOV VF to a single container/pod namespace.</p></details>
</div>`,
    references: [
      { num: 1, label: 'NVIDIA: BlueField-3 DPU Datasheet', url: 'https://www.nvidia.com/content/dam/en-zz/Solutions/Data-Center/documents/datasheet-nvidia-bluefield-3-dpu.pdf' },
      { num: 2, label: 'RFC 8365: A Network Virtualization Overlay Solution Using Ethernet VPN (EVPN)', url: 'https://datatracker.ietf.org/doc/html/rfc8365' },
      { num: 3, label: 'InfiniBand Trade Association (IBTA): InfiniBand Architecture Specification (Partition Keys)', url: 'https://www.infinibandta.org/ibta-specification/' },
      { num: 4, label: 'NVIDIA Network Operator: SR-IOV and RDMA Isolation in Kubernetes', url: 'https://docs.nvidia.com/networking/network-operator' },
      { num: 5, label: 'NIST SP 800-193: Platform Firmware Resiliency Guidelines', url: 'https://csrc.nist.gov/pubs/sp/800/193/final' },
      { num: 6, label: 'NVIDIA Mission Control: NVLink Partition Management', url: 'https://docs.nvidia.com/mission-control/docs/systems-administration-guide/2.5.0/nvlink-partition-management.html' },
    ],
    quiz: [
      {
        id: 'q492',
        question: 'Why do bare-metal GPU clouds place a provider-managed DPU between the host CPU and the shared AI fabric?',
        options: [
          'Because Linux kernels lack native software support for EVPN-VXLAN encapsulation or VRF routing tables',
          'Because PCIe Gen5 GPU switches require an external Arm processor to enumerate RDMA queues during boot',
          'Because DPUs replace leaf-spine BGP routing tables so switches only need static L2 forwarding entries',
          'Because tenant root on the host OS cannot be trusted to enforce VRF encapsulation, ACLs, or anti-spoofing',
        ],
        answerIndex: 3,
        explanation: 'A DPU boots provider-controlled signed firmware on separate Arm cores and exposes only PCIe VFs to the untrusted tenant host, keeping overlay encapsulation, ACLs, and rate limits outside tenant root control.',
      },
      {
        id: 'q493',
        question: 'On a shared RoCEv2 fabric where two tenants are separated into different EVPN VRFs, what can still let one tenant hurt the other?',
        options: [
          'Shared L2 PFC queues spreading pause back-pressure across spines if one host stalls without containment',
          'ARP broadcast storms crossing VXLAN VNI boundaries whenever two tenants configure overlapping RFC 1918 subnets',
          'BGP MED attributes leaking across separate tenant VRFs and rerouting traffic through congested super-spines',
          'Duplicate tenant MAC addresses overwriting each other inside separate VXLAN tunnel endpoints on the leaf',
        ],
        answerIndex: 0,
        explanation: 'L3 VRFs isolate tenant IP routing, not hop-by-hop L2 PFC queues; edge PFC watchdogs, DSCP re-marking, or PFC-free transports (UET/MetaRoCE/MRC) are needed to prevent cross-tenant pause storms.',
      },
      {
        id: 'q494',
        question: 'Which mechanism carves a multi-node NVLink rack (such as an NVL72) into separate hardware isolation domains across tenants?',
        options: [
          'Multi-Instance GPU (MIG) hardware slicing',
          'NVIDIA NVLink Partitioning via the NVSwitch control plane',
          'Linux network namespaces with SR-IOV Virtual Functions',
          'InfiniBand 15-bit Partition Keys (P_Keys) in the Subnet Manager',
        ],
        answerIndex: 1,
        explanation: 'NVLink Partitioning allocates exclusive NVSwitch paths to separate hardware domains across compute trays in a rack; MIG divides a single GPU, while P_Keys isolate the InfiniBand scale-out fabric.',
      },
      {
        id: 'q495',
        question: 'What must happen to a bare-metal GPU server before reallocating it from Tenant A to Tenant B?',
        options: [
          'Reboot Linux cleanly, flush ARP caches on the leaf switch, and assign Tenant B a fresh DHCP IP lease',
          'Disable the host IOMMU and leave GPU firmware caches warm so Tenant B containers initialise faster',
          'Quarantine ports, cryptographically erase NVMe, reset GPUs, attest firmware, then bind Tenant B VRFs',
          'Change only the host SSH authorised_keys file while keeping the existing VXLAN VNI mapping active',
        ],
        answerIndex: 2,
        explanation: 'Bare-metal tenants with root access could leave data in NVMe/HBM or attempt firmware tampering; automated quarantine, cryptographic scrub, and firmware attestation are mandatory before reuse.',
      },
    ],
    glossary: [
      { term: 'DPU Security Boundary', definition: 'Hardware isolation boundary where a provider-managed DPU enforces overlays, ACLs, and crypto off the untrusted tenant host.' },
      { term: 'Bare-Metal Multi-Tenancy', definition: 'Renting physical GPU servers with host root access to separate customers while enforcing network, storage, and firmware isolation at the DPU and fabric edge.' },
      { term: 'Noisy Neighbour (RDMA)', definition: 'A co-located tenant whose traffic bursts or stalled RX queues cause ECN congestion or PFC pause-frame back-pressure that degrades other tenants.' },
      { term: 'RDMA Exclusive Namespace Mode', definition: 'Linux RDMA mode (rdma system set netns exclusive) binding each RDMA device or VF strictly to a single network namespace/pod.' },
    ],
  },

  // ===========================================================================
  // 3. Scale-across fabrics: multi-site and WAN distributed training
  // ===========================================================================
  {
    slug: 'scale-across',
    numberLabel: 'Chapter 72',
    kick: 'Chapter 72 · Industry frameworks (OCP)',
    title: 'Scale-across fabrics: multi-site and WAN distributed training',
    partId: 'part-industry-frameworks-ocp',
    partTitle: 'Industry frameworks (OCP)',
    insertAfterSlug: 'oc-fabric',
    skillsArea: 'Industry frameworks: OCP AI fabric model, storage in the fabric, InfraGraph and digital twins',
    lead: 'When a single campus hits its utility power ceiling at 100–300 MW, frontier training runs must span multiple buildings or metro regions. Scale-across networking trades microsecond Clos assumptions for millisecond RTTs, coherent 400G/800G ZR optics, gigabyte bandwidth-delay products, and WAN-tolerant parallelism.',
    leadHtml:
      'When a single campus hits its utility power ceiling at 100–300 MW, frontier training runs must span multiple buildings or metro regions. Scale-across networking trades microsecond Clos assumptions for millisecond RTTs, coherent 400G/800G ZR optics, gigabyte bandwidth-delay products, and WAN-tolerant parallelism.',
    headings: [
      { id: 'sa-why', text: 'Why single-campus power limits created scale-across' },
      { id: 'sa-optics', text: 'Coherent pluggables: OIF 400ZR, 800ZR and OpenZR+' },
      { id: 'sa-bdp', text: 'Bandwidth-delay product, deep buffers and WAN congestion' },
      { id: 'sa-ml', text: 'Mapping training parallelism across sites: PP, DP and DiLoCo' },
    ],
    diagram: {
      id: 'diag-scale-across-1',
      title: 'Scale-across multi-site AI training interconnect with coherent 800ZR links and deep-buffer border switches',
      caption: 'Deep-buffer border switches (BAG / Jericho4) terminate local 10 µs scale-out fabrics and bridge 0.1–10+ ms coherent 800ZR/ZR+ WAN links carrying pipeline or DiLoCo traffic.',
      captionHtml:
        'Deep-buffer border switches (BAG / Jericho4) terminate local 10 µs scale-out fabrics and bridge 0.1–10+ ms coherent 800ZR/ZR+ WAN links carrying pipeline or DiLoCo traffic.<sup class="cite"><a href="https://engineering.fb.com/2026/02/09/data-center-engineering/building-prometheus-how-backend-aggregation-enables-gigawatt-scale-ai-clusters/" target="_blank" rel="noopener" title="Meta: Building Prometheus — Backend Aggregation (Feb 2026)">[2]</a></sup>',
      viewBox: '0 0 820 270',
      svg: `<svg class="dg" viewBox="0 0 820 270" style="min-width:700px" role="img" aria-label="Scale-across multi-site AI training interconnect"><defs><marker id="ar-sa" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="mk"/></marker></defs><text class="t tb" x="20" y="24" text-anchor="start">Scale-across: bridging power-constrained AI campuses over coherent DWDM</text><rect class="bx" x="20" y="50" width="210" height="186" rx="10"/><text class="t tb" x="125" y="74" text-anchor="middle">Site A (100+ MW)</text><rect class="bxk" x="40" y="92" width="170" height="44" rx="8"/><text class="tw" x="125" y="112" text-anchor="middle">Local Clos Fabric</text><text class="tw" x="125" y="128" text-anchor="middle">~10 µs RTT · RDMA</text><rect class="bxa" x="40" y="156" width="170" height="60" rx="8"/><text class="t tb" x="125" y="180" text-anchor="middle">Deep-Buffer Border</text><text class="ts" x="125" y="198" text-anchor="middle">BAG / Jericho4</text><rect class="bx" x="295" y="94" width="230" height="96" rx="10"/><text class="t tb" x="410" y="120" text-anchor="middle">Coherent DWDM WAN</text><text class="ts" x="410" y="140" text-anchor="middle">OIF 400ZR / 800ZR / ZR+</text><text class="ts" x="410" y="158" text-anchor="middle">0.1–10+ ms RTT · 10–1,000+ km</text><text class="ts" x="410" y="176" text-anchor="middle">PP activations / DP / DiLoCo</text><rect class="bx" x="590" y="50" width="210" height="186" rx="10"/><text class="t tb" x="695" y="74" text-anchor="middle">Site B (100+ MW)</text><rect class="bxk" x="610" y="92" width="170" height="44" rx="8"/><text class="tw" x="695" y="112" text-anchor="middle">Local Clos Fabric</text><text class="tw" x="695" y="128" text-anchor="middle">~10 µs RTT · RDMA</text><rect class="bxa" x="610" y="156" width="170" height="60" rx="8"/><text class="t tb" x="695" y="180" text-anchor="middle">Deep-Buffer Border</text><text class="ts" x="695" y="198" text-anchor="middle">BAG / Jericho4</text><line class="ln" x1="125" y1="136" x2="125" y2="156" marker-end="url(#ar-sa)"/><line class="ln" x1="695" y1="136" x2="695" y2="156" marker-end="url(#ar-sa)"/><line class="hl" x1="210" y1="186" x2="295" y2="142"/><line class="ln" x1="210" y1="186" x2="295" y2="142" marker-end="url(#ar-sa)"/><line class="hl" x1="525" y1="142" x2="610" y2="186"/><line class="ln" x1="525" y1="142" x2="610" y2="186" marker-end="url(#ar-sa)"/></svg>`,
      nodeCount: 7,
      edgeCount: 6,
    },
    bodyHtml: `<div data-diagram-id="diag-scale-across-1"></div>
<h3 id="sa-why">Why single-campus power limits created scale-across</h3>
<p>A gigawatt-class AI cluster requires more substation capacity, land, and water than most single data-centre sites can deliver on a two-year timeline. Operators therefore split compute across neighbouring campuses (1–80 km metro rings) or separate regions (hundreds of kilometres) and stitch them together with a dedicated <strong>scale-across</strong> layer—such as Meta's Backend Aggregation (BAG) super-spine<sup class="cite"><a href="https://engineering.fb.com/2026/02/09/data-center-engineering/building-prometheus-how-backend-aggregation-enables-gigawatt-scale-ai-clusters/" target="_blank" rel="noopener" title="Meta: Building Prometheus — How Backend Aggregation Enables Gigawatt-Scale AI Clusters (Feb 2026)">[2]</a></sup>, NVIDIA's Spectrum-XGS<sup class="cite"><a href="https://nvidianews.nvidia.com/news/nvidia-introduces-spectrum-xgs-ethernet-to-connect-distributed-data-centers-into-giga-scale-ai-super-factories" target="_blank" rel="noopener" title="NVIDIA: Spectrum-XGS Ethernet for scale-across (August 2025)">[3]</a></sup>, and Broadcom Jericho4 HyperPort platforms<sup class="cite"><a href="https://www.broadcom.com/company/news/resources/media-kits/networking-for-ai-ethernet-scale-up-scale-out-2025" target="_blank" rel="noopener" title="Broadcom: Jericho4 scale-across architecture (2025)">[4]</a></sup>.</p>
<h3 id="sa-optics">Coherent pluggables: OIF 400ZR, 800ZR and OpenZR+</h3>
<p>Direct-detect IM-DD optics (DR4/FR4) run out of dispersion budget beyond 2–10 km. Scale-across links use <strong>coherent DWDM pluggables</strong> inside standard OSFP or QSFP-DD router ports, packing dozens of wavelengths onto a single pair of single-mode fibres:</p>
<div class="scroll tw"><table class="stack"><thead><tr><th>Standard</th><th>Rate &amp; Reach</th><th>Where Used</th></tr></thead><tbody>
<tr><td data-l="Standard"><strong>OIF 400ZR</strong></td><td data-l="Rate &amp; Reach">400 Gb/s per wavelength, ~80–120 km single-span amplified DWDM<sup class="cite"><a href="https://oiforum.com/wp-content/uploads/OIF-800ZR-01.0.pdf" target="_blank" rel="noopener" title="OIF: Implementation Agreement for 800ZR Coherent Interfaces (2024)">[1]</a></sup></td><td data-l="Where Used">Mature metro data-centre interconnect (DCI)</td></tr>
<tr><td data-l="Standard"><strong>OIF 800ZR</strong></td><td data-l="Rate &amp; Reach">800 Gb/s single wavelength, ~80–120 km point-to-point DWDM<sup class="cite"><a href="https://oiforum.com/wp-content/uploads/OIF-800ZR-01.0.pdf" target="_blank" rel="noopener" title="OIF: Implementation Agreement for 800ZR Coherent Interfaces (2024)">[1]</a></sup></td><td data-l="Where Used">High-density metro AI campus links (petabit-class BAG trunks)</td></tr>
<tr><td data-l="Standard"><strong>OpenZR+ (400G / 800G)</strong></td><td data-l="Rate &amp; Reach">Multi-span ROADM networks, hundreds to 1,000+ km (trading modulation order for reach)</td><td data-l="Where Used">Cross-region training links and multi-hop optical transport</td></tr>
</tbody></table></div>
<h3 id="sa-bdp">Bandwidth-delay product, deep buffers and WAN congestion</h3>
<p>Light in silica fibre travels roughly 200 km/ms (~5 µs/km one way, ~10 µs/km round trip). Across multi-kilometre campus spans or regional links, shallow-buffer data-centre switches quickly run out of lossless headroom, forcing a split between deep-buffer lossless aggregation on shorter spans and WAN-tolerant congestion control further out:</p>
<div class="box math"><p class="bt">Worked numbers: How distance drives buffer headroom and PFC limits</p><ul>
<li><strong>Data-centre link (100 m fibre, ~2 µs RTT at 800 Gb/s):</strong> <code>100 GB/s × 2 µs = 200 KB</code> in flight on the wire—comfortably within a shallow-buffer switch port's PFC headroom.</li>
<li><strong>Campus / metro link (10–100 km, 0.1–1 ms RTT at 800 Gb/s):</strong> <code>100 GB/s × 1 ms = 100 MB</code> in flight per port—far beyond shallow-buffer switches, which is why Meta uses <strong>deep-buffer VOQ switches</strong> on its Prometheus BAG links specifically to leave enough headroom for lossless flow control (PFC) over longer spans<sup class="cite"><a href="https://engineering.fb.com/2026/02/09/data-center-engineering/building-prometheus-how-backend-aggregation-enables-gigawatt-scale-ai-clusters/" target="_blank" rel="noopener" title="Meta: Building Prometheus — How Backend Aggregation Enables Gigawatt-Scale AI Clusters (Feb 2026)">[2]</a></sup>.</li>
<li><strong>Long-haul regional WAN (2,000 km, 20 ms RTT at 800 Gb/s):</strong> <code>100 GB/s × 20 ms = 2 GB</code> in flight per port. At that distance, running PFC becomes impractical even on deep-buffer routers; operators instead rely on RTT-aware congestion control, lossy multipath transports, or low-communication training (DiLoCo).</li>
</ul></div>
<ul>
<li><strong>Deep-buffer VOQ border switches:</strong> Scale-across borders use HBM-backed deep-buffer silicon (such as Broadcom Jericho3/Jericho4 with gigabytes of packet buffer per chip) to absorb long-link BDP—supporting PFC headroom on campus/metro BAG spans while preventing congestion from bleeding between buildings—paired with eBGP + UCMP and hardware MACsec/IPsec encryption over dark fibre<sup class="cite"><a href="https://engineering.fb.com/2026/02/09/data-center-engineering/building-prometheus-how-backend-aggregation-enables-gigawatt-scale-ai-clusters/" target="_blank" rel="noopener" title="Meta: Building Prometheus — How Backend Aggregation Enables Gigawatt-Scale AI Clusters (Feb 2026)">[2]</a></sup>.</li>
<li><strong>RTT-aware congestion control:</strong> Spectrum-XGS and modern WAN RDMA stacks tune congestion-control loops separately for local (µs) vs. long-haul (ms) domains so long-RTT flows neither starve nor flood local lossless buffers. NVIDIA's approach avoids deep buffers; Broadcom and Meta use them.<sup class="cite"><a href="https://developer.nvidia.com/blog/how-to-connect-distributed-data-centers-into-large-ai-factories-with-scale-across-networking/" target="_blank" rel="noopener" title="NVIDIA Technical Blog: How to Connect Distributed Data Centers Into Large AI Factories with Scale-Across Networking (2025)">[6]</a></sup></li>
</ul>
<h3 id="sa-ml">Mapping training parallelism across sites: PP, DP and DiLoCo</h3>
<p>Not every parallelism dimension survives millisecond latency. Operators match the communication pattern to the distance:</p>
<div class="scroll tw"><table class="stack"><thead><tr><th>Parallelism Pattern</th><th>Cross-Site Fit</th><th>Why</th></tr></thead><tbody>
<tr><td data-l="Parallelism Pattern"><strong>Tensor Parallelism (TP)</strong></td><td data-l="Cross-Site Fit">Never across sites</td><td data-l="Why">Blocking AllReduce inside every layer requires sub-microsecond scale-up latency</td></tr>
<tr><td data-l="Parallelism Pattern"><strong>Pipeline Parallelism (PP)</strong></td><td data-l="Cross-Site Fit">Good for metro (≤ 1–5 ms)</td><td data-l="Why">Point-to-point activation transfers between stages are small and overlap cleanly with micro-batch compute</td></tr>
<tr><td data-l="Parallelism Pattern"><strong>Data Parallelism (DP / FSDP)</strong></td><td data-l="Cross-Site Fit">Viable for metro with high BW</td><td data-l="Why">Large gradient AllReduces overlap with backward pass if cross-site bandwidth is high enough (multi-Tb/s to Pbps)</td></tr>
<tr><td data-l="Parallelism Pattern"><strong>DiLoCo (Low-Communication)</strong></td><td data-l="Cross-Site Fit">Built for wide-area / multi-region</td><td data-l="Why">DeepMind's DiLoCo runs hundreds of local AdamW inner steps per site and synchronises pseudo-gradients via an outer Nesterov momentum step—cutting WAN communication by up to ~500×<sup class="cite"><a href="https://arxiv.org/abs/2311.08105" target="_blank" rel="noopener" title="Douillard et al. (Google DeepMind): DiLoCo — Distributed Low-Communication Training of Language Models (2023)">[5]</a></sup></td></tr>
</tbody></table></div>
<div class="check"><p class="bt">Check yourself</p>
<details><summary>Why can't shallow-buffer switches sustain PFC over long inter-campus links, and how do operators adapt?</summary><p>At 800 Gb/s, even a 1 ms metro link keeps 100 MB in flight per port—exceeding shallow-buffer switch headroom. For campus and metro spans, operators such as Meta deploy deep-buffer VOQ switches (like Prometheus BAG) with enough headroom for PFC; over multi-ten-ms regional WANs (gigabytes in flight per port), operators avoid PFC and use RTT-aware WAN congestion control or low-communication training (DiLoCo).</p></details>
<details><summary>How does DiLoCo dramatically cut cross-site bandwidth requirements?</summary><p>Each site ("island") trains locally with AdamW for hundreds of inner steps before exchanging pseudo-gradients in a single outer Nesterov momentum synchronisation, reducing cross-site communication by orders of magnitude (~500× in DeepMind's 8-worker evaluation).</p></details>
<details><summary>Why are coherent pluggables (400ZR / 800ZR) used instead of DR4/FR4 between campuses?</summary><p>Direct-detect DR4/FR4 optics are limited to 500 m–2 km by chromatic dispersion and optical loss; coherent DSP pluggables compensate dispersion digitally and multiplex dozens of 400G/800G wavelengths over 80–120 km (or 1,000+ km with OpenZR+).</p></details>
</div>`,
    references: [
      { num: 1, label: 'OIF: Implementation Agreement for 800ZR Coherent Interfaces (2024)', url: 'https://oiforum.com/wp-content/uploads/OIF-800ZR-01.0.pdf' },
      { num: 2, label: 'Meta Engineering: Building Prometheus — How Backend Aggregation Enables Gigawatt-Scale AI Clusters (Feb 2026)', url: 'https://engineering.fb.com/2026/02/09/data-center-engineering/building-prometheus-how-backend-aggregation-enables-gigawatt-scale-ai-clusters/' },
      { num: 3, label: 'NVIDIA: Spectrum-XGS Ethernet for scale-across (August 2025)', url: 'https://nvidianews.nvidia.com/news/nvidia-introduces-spectrum-xgs-ethernet-to-connect-distributed-data-centers-into-giga-scale-ai-super-factories' },
      { num: 4, label: 'Broadcom: Ethernet scale-up and scale-out (Jericho4 HyperPort, 2025)', url: 'https://www.broadcom.com/company/news/resources/media-kits/networking-for-ai-ethernet-scale-up-scale-out-2025' },
      { num: 5, label: 'Douillard et al. (Google DeepMind): DiLoCo — Distributed Low-Communication Training of Language Models (2023)', url: 'https://arxiv.org/abs/2311.08105' },
      { num: 6, label: 'NVIDIA Technical Blog: How to Connect Distributed Data Centers Into Large AI Factories with Scale-Across Networking (2025)', url: 'https://developer.nvidia.com/blog/how-to-connect-distributed-data-centers-into-large-ai-factories-with-scale-across-networking/' },
    ],
    quiz: [
      {
        id: 'q496',
        question: 'At 800 Gb/s (100 GB/s) over a 10 ms RTT regional link, roughly how much data is in flight on one link (bandwidth-delay product)?',
        options: ['1 MB', '10 MB', '100 MB', '1 GB'],
        answerIndex: 3,
        explanation: '100 GB/s × 0.010 s = 1 GB in flight per port—5,000× larger than a 2 µs 100 m intra-datacentre link.',
      },
      {
        id: 'q497',
        question: 'How does DeepMind\'s DiLoCo reduce WAN communication for multi-site LLM training?',
        options: [
          'It runs hundreds of local AdamW steps per site and syncs pseudo-gradients via outer Nesterov momentum',
          'It applies lossless dictionary compression to Ethernet frames inside every border router before transmission',
          'It replaces all inter-site packet switches with optical circuit switches that bypass IP and RDMA headers',
          'It drops backward-pass gradient tensors across sites and recomputes missing layers from local checkpoints',
        ],
        answerIndex: 0,
        explanation: 'DiLoCo amortises WAN latency and bandwidth across hundreds of local inner steps per worker island, cutting cross-site communication by up to ~500×.',
      },
      {
        id: 'q498',
        question: 'Which optical standard targets 800 Gb/s single-wavelength coherent links over 80–120 km single-span amplified DWDM?',
        options: ['800GBASE-DR8', 'OIF ELSFP', '100GBASE-SR4', 'OIF 800ZR'],
        answerIndex: 3,
        explanation: 'OIF 800ZR defines interoperable 800 Gb/s single-wavelength coherent pluggables (OSFP / QSFP-DD) for 80–120 km metro DCI spans.',
      },
      {
        id: 'q499',
        question: 'Which parallelism dimension should NEVER be split across a millisecond-RTT scale-across WAN link?',
        options: ['DiLoCo islands', 'Pipeline parallelism', 'Tensor parallelism', 'Checkpoint replication'],
        answerIndex: 2,
        explanation: 'Tensor parallelism runs blocking AllReduces inside every transformer layer and requires sub-microsecond, high-bandwidth scale-up fabrics (NVLink/UALink).',
      },
    ],
    glossary: [
      { term: 'OIF 800ZR', definition: 'OIF Implementation Agreement for interoperable 800 Gb/s single-wavelength coherent pluggables over 80–120 km DWDM DCI links.' },
      { term: 'OpenZR+', definition: 'Multi-source coherent pluggable specification extending ZR reach across multi-span ROADM optical networks to hundreds or 1,000+ km.' },
      { term: 'DiLoCo', definition: 'Google DeepMind\'s Distributed Low-Communication training algorithm: hundreds of local AdamW inner steps per site followed by periodic outer Nesterov momentum synchronisation.' },
      { term: 'Scale-Across Border Switch', definition: 'Deep-buffer VOQ switch/router (e.g. Jericho4, Meta BAG) terminating local microsecond Clos fabrics onto millisecond coherent WAN trunks.' },
    ],
  },

  // ===========================================================================
  // 4. Kubernetes, Slurm and cluster orchestration for AI networks
  // ===========================================================================
  {
    slug: 'k8s-ai',
    numberLabel: 'Chapter 73',
    kick: 'Chapter 73 · Linux, the kernel and RDMA',
    title: 'Kubernetes, Slurm and cluster orchestration for AI networks',
    partId: 'part-linux-the-kernel-and-rdma',
    partTitle: 'Linux, the kernel and RDMA',
    insertAfterSlug: 'cr-host',
    skillsArea: 'Linux networking stack and RDMA internals',
    lead: 'A perfectly tuned 1:1 non-blocking Clos fabric still runs slowly if the job scheduler scatters a 64-GPU training run across random racks or attaches pods through a software veth bridge. Orchestrators bridge physical fabric topology to running containers and jobs.',
    leadHtml:
      'A perfectly tuned 1:1 non-blocking Clos fabric still runs slowly if the job scheduler scatters a 64-GPU training run across random racks or attaches pods through a software veth bridge. Orchestrators bridge physical fabric topology to running containers and jobs.',
    headings: [
      { id: 'k8s-multi', text: 'Giving pods direct RDMA access: Multus, SR-IOV and Network Operator' },
      { id: 'k8s-dra', text: 'Dynamic Resource Allocation (DRA) in Kubernetes 1.34+' },
      { id: 'k8s-tas', text: 'Topology-aware scheduling: Slurm and Kubernetes Kueue TAS' },
      { id: 'k8s-health', text: 'Closing the loop: health checks and auto-cordoning bad links' },
    ],
    diagram: {
      id: 'diag-k8s-ai-1',
      title: 'Topology-aware scheduling and multi-NIC RDMA pod attachment in Kubernetes and Slurm',
      caption: 'The scheduler places pods on adjacent nodes within the same leaf/SU domain, while Multus, SR-IOV/DRA, and the Network Operator bind dedicated RDMA interfaces aligned with each GPU.',
      captionHtml:
        'The scheduler places pods on adjacent nodes within the same leaf/SU domain, while Multus, SR-IOV/DRA, and the Network Operator bind dedicated RDMA interfaces aligned with each GPU.<sup class="cite"><a href="https://kubernetes.io/docs/concepts/scheduling-eviction/dynamic-resource-allocation/" target="_blank" rel="noopener" title="Kubernetes: Dynamic Resource Allocation (DRA)">[2]</a></sup>',
      viewBox: '0 0 800 310',
      svg: `<svg class="dg" viewBox="0 0 800 310" style="min-width:700px" role="img" aria-label="Topology-aware scheduling and multi-NIC RDMA pod attachment"><defs><marker id="ar-k8s" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="mk"/></marker></defs><text class="t tb" x="20" y="24" text-anchor="start">From topology-aware scheduler to GPU-aligned RDMA interfaces inside a pod</text><rect class="bxa" x="20" y="48" width="230" height="84" rx="10"/><text class="t tb" x="135" y="76" text-anchor="middle">Topology-Aware Scheduler</text><text class="ts" x="135" y="96" text-anchor="middle">Slurm topology/tree or block</text><text class="ts" x="135" y="114" text-anchor="middle">Kubernetes Kueue TAS + DRA</text><rect class="bx" x="20" y="164" width="230" height="94" rx="10"/><text class="t tb" x="135" y="190" text-anchor="middle">Fabric Health Monitor</text><text class="ts" x="135" y="210" text-anchor="middle">gNMI / FEC / Link flaps / DCGM</text><text class="ts" x="135" y="228" text-anchor="middle">Taints / drains unhealthy nodes</text><text class="ts" x="135" y="246" text-anchor="middle">before jobs launch on them</text><line class="ln" x1="135" y1="164" x2="135" y2="132" marker-end="url(#ar-k8s)"/><rect class="bx" x="305" y="48" width="475" height="218" rx="12"/><text class="t tb" x="542" y="72" text-anchor="middle">Scheduled GPU Node (Same Leaf / Scalable Unit)</text><rect class="bx" x="328" y="90" width="200" height="72" rx="8"/><text class="t tb" x="428" y="114" text-anchor="middle">Training Pod</text><text class="ts" x="428" y="132" text-anchor="middle">eth0: CNI (front-end TCP)</text><text class="ts" x="428" y="150" text-anchor="middle">net1..net8: Multus RDMA VFs</text><rect class="bxk" x="556" y="90" width="200" height="72" rx="8"/><text class="tw" x="656" y="114" text-anchor="middle">8 × GPUs (NVLink)</text><text class="tw" x="656" y="132" text-anchor="middle">Paired 1:1 on PCIe root</text><text class="tw" x="656" y="150" text-anchor="middle">with local RDMA NICs</text><rect class="bxa" x="328" y="186" width="428" height="58" rx="8"/><text class="t tb" x="542" y="210" text-anchor="middle">SR-IOV / RDMA NICs (mlx5_0 .. mlx5_7)</text><text class="ts" x="542" y="228" text-anchor="middle">Direct GPUDirect RDMA into Rail 0 .. Rail 7 leaf switches (zero kernel copy)</text><line class="hl" x1="250" y1="90" x2="328" y2="122"/><line class="ln" x1="250" y1="90" x2="328" y2="122" marker-end="url(#ar-k8s)"/><line class="ln" x1="428" y1="162" x2="428" y2="186" marker-end="url(#ar-k8s)"/><line class="ln" x1="656" y1="162" x2="656" y2="186" marker-end="url(#ar-k8s)"/><line class="ln" x1="528" y1="126" x2="556" y2="126" marker-end="url(#ar-k8s)"/></svg>`,
      nodeCount: 7,
      edgeCount: 6,
    },
    bodyHtml: `<div data-diagram-id="diag-k8s-ai-1"></div>
<h3 id="k8s-multi">Giving pods direct RDMA access: Multus, SR-IOV and Network Operator</h3>
<p>Standard Kubernetes gives every pod one network interface (<code>eth0</code>) attached via a cluster CNI plugin (Calico, Cilium, Flannel). That interface is ideal for Kubernetes APIs, metrics, and user traffic, but unsuitable for 400G/800G GPUDirect RDMA. Production AI clusters therefore attach multiple secondary hardware interfaces to each GPU pod:</p>
<ul>
<li><strong>Multus CNI</strong><sup class="cite"><a href="https://github.com/k8snetworkplumbingwg/multus-cni" target="_blank" rel="noopener" title="Multus CNI: multi-homed pod networking for Kubernetes">[1]</a></sup> acts as a CNI meta-plugin, letting a pod keep its primary <code>eth0</code> while attaching additional interfaces (<code>net1</code>…<code>net8</code>) declared via <code>NetworkAttachmentDefinition</code> CRDs.</li>
<li><strong>SR-IOV Network Operator &amp; NVIDIA Network Operator</strong><sup class="cite"><a href="https://docs.nvidia.com/networking/network-operator" target="_blank" rel="noopener" title="NVIDIA Network Operator documentation">[3]</a></sup> automate DOCA-OFED drivers, <code>SriovNetworkNodePolicy</code> (with <code>isRdma: true</code>), IPAM (<code>nvidia-k8s-ipam</code>), and device plugins so each pod gets dedicated PCIe Virtual Functions mapped to each rail NIC inside its own exclusive RDMA network namespace.</li>
<li><strong>Why PCIe affinity matters inside the pod:</strong> If a pod requests 2 of 8 GPUs on a node, it must receive the 2 RDMA NICs sharing the same PCIe switches/NUMA nodes as those exact GPUs—otherwise GPUDirect RDMA crosses the CPU interconnect (UPI/xGMI), slashing throughput.</li>
</ul>
<h3 id="k8s-dra">Dynamic Resource Allocation (DRA) in Kubernetes 1.34+</h3>
<p>Traditional Kubernetes device plugins only count opaque integers (e.g. <code>nvidia.com/gpu: 2</code> and <code>rdma/hca: 2</code>) with no native way to express <em>"give me two GPUs on the same NVLink switch paired with their two nearest 800G NICs"</em>. <strong>Dynamic Resource Allocation (DRA)</strong>—which graduated to General Availability (GA) in <strong>Kubernetes v1.34</strong> (and locked on in v1.35)<sup class="cite"><a href="https://kubernetes.io/docs/concepts/scheduling-eviction/dynamic-resource-allocation/" target="_blank" rel="noopener" title="Kubernetes: Dynamic Resource Allocation (DRA)">[2]</a></sup>—solves this through structured parameters in the <code>resource.k8s.io</code> API:</p>
<ul>
<li><strong><code>DeviceClass</code> &amp; <code>ResourceSlice</code>:</strong> Vendor DRA drivers publish rich per-device attributes (GPU model, NVLink domain ID, PCIe bus/NUMA locality, NIC rail index) directly to the Kubernetes scheduler.</li>
<li><strong><code>ResourceClaim</code> / <code>ResourceClaimTemplate</code>:</strong> Workloads request structured combinations (e.g. GPUs + matching rail NICs, or multi-node NVLink IMEX domains) and <code>kube-scheduler</code> evaluates topology constraints before binding the pod.</li>
</ul>
<h3 id="k8s-tas">Topology-aware scheduling: Slurm and Kubernetes Kueue TAS</h3>
<p>Even with a non-blocking fabric, packing a job onto the fewest leaf switches (and inside one NVLink rack or scalable unit) cuts spine hops, reduces ECMP collision risk, and isolates blast radius:</p>
<div class="scroll tw"><table class="stack"><thead><tr><th>Orchestrator</th><th>Mechanism</th><th>How It Maps Network Topology</th></tr></thead><tbody>
<tr><td data-l="Orchestrator"><strong>Slurm</strong></td><td data-l="Mechanism"><code>topology/tree</code> &amp; <code>topology/block</code> (<code>topology.yaml</code> / <code>topology.conf</code>)<sup class="cite"><a href="https://slurm.schedmd.com/topology.html" target="_blank" rel="noopener" title="SchedMD Slurm: Topology Guide">[4]</a></sup></td><td data-l="How It Maps Network Topology">Models leaf/spine switches or NVLink blocks; best-fit allocates jobs under the lowest switch subtree (users can request <code>--switches=1</code>)</td></tr>
<tr><td data-l="Orchestrator"><strong>Kubernetes + Kueue</strong></td><td data-l="Mechanism"><strong>Topology-Aware Scheduling (TAS)</strong> (<code>Topology</code> CRD + <code>ResourceFlavor</code>)<sup class="cite"><a href="https://kueue.sigs.k8s.io/docs/concepts/topology_aware_scheduling/" target="_blank" rel="noopener" title="Kubernetes Kueue: Topology-Aware Scheduling">[5]</a></sup></td><td data-l="How It Maps Network Topology">Models hierarchical node labels (e.g. block → rack/leaf → host) and enforces <code>podset-required-topology</code> or <code>podset-preferred-topology</code> alongside gang scheduling and multi-tenant quotas</td></tr>
</tbody></table></div>
<h3 id="k8s-health">Closing the loop: health checks and auto-cordoning bad links</h3>
<ul>
<li><strong>Pre-flight network checks:</strong> Before a multi-thousand-GPU training run starts, automated prolog scripts (Slurm Prolog / Kubernetes init containers or health operators) verify that all 8 rail NICs are <code>ACTIVE</code>, link speed matches expected 400G/800G, GID/DSCP/PFC configs match, and a quick pairwise NCCL/perftest sanity check passes.</li>
<li><strong>Automated tainting and draining:</strong> Streaming telemetry (<a href="/chapter/telemetry">chapter 16</a>) and node health daemons (such as Node Problem Detector or NVSentinel) automatically cordon/drain nodes showing rising uncorrected FEC errors, PCIe width downgrades, or persistent link flaps so the scheduler never lands the next 1,024-GPU job on a straggler host.</li>
</ul>
<div class="check"><p class="bt">Check yourself</p>
<details><summary>Why can't standard Kubernetes device plugins guarantee GPU-to-NIC PCIe affinity cleanly?</summary><p>Classic device plugins advertise only integer counts (e.g. 8 GPUs, 8 NICs) without structured topology attributes. Kubernetes DRA (GA in v1.34) lets drivers publish per-device PCIe, NUMA, and NVLink attributes so the scheduler allocates paired GPUs and NICs together.</p></details>
<details><summary>What does Multus CNI add to a GPU pod?</summary><p>Multus is a CNI meta-plugin that attaches secondary hardware network interfaces (e.g. SR-IOV RDMA VFs as <code>net1</code>…<code>net8</code>) alongside Kubernetes's default <code>eth0</code> cluster network.</p></details>
<details><summary>How do Slurm <code>topology/tree</code> and Kueue TAS help the network?</summary><p>Both pack a job's nodes under the smallest switch/block hierarchy (same NVLink rack or leaf switches), keeping traffic local, reducing spine-tier contention, and minimising straggler risk.</p></details>
</div>`,
    references: [
      { num: 1, label: 'Kubernetes Network Plumbing Working Group: Multus CNI', url: 'https://github.com/k8snetworkplumbingwg/multus-cni' },
      { num: 2, label: 'Kubernetes Documentation: Dynamic Resource Allocation (DRA, GA in v1.34)', url: 'https://kubernetes.io/docs/concepts/scheduling-eviction/dynamic-resource-allocation/' },
      { num: 3, label: 'NVIDIA Network Operator: SR-IOV and RDMA in Kubernetes', url: 'https://docs.nvidia.com/networking/network-operator' },
      { num: 4, label: 'SchedMD Slurm: Network Topology Guide (topology/tree and topology/block)', url: 'https://slurm.schedmd.com/topology.html' },
      { num: 5, label: 'Kubernetes Kueue: Topology-Aware Scheduling (TAS)', url: 'https://kueue.sigs.k8s.io/docs/concepts/topology_aware_scheduling/' },
    ],
    quiz: [
      {
        id: 'q500',
        question: 'In which Kubernetes release did Dynamic Resource Allocation (DRA) graduate to General Availability (GA)?',
        options: ['Kubernetes v1.28', 'Kubernetes v1.34', 'Kubernetes v1.31', 'Kubernetes v1.38'],
        answerIndex: 1,
        explanation: 'DRA core APIs (resource.k8s.io) graduated to GA in Kubernetes v1.34 and were locked on in v1.35.',
      },
      {
        id: 'q501',
        question: 'Why do GPU training clusters deploy Multus CNI alongside SR-IOV or the NVIDIA Network Operator?',
        options: [
          'To replace BGP route distribution across spine switches with Kubernetes-native static endpoint maps',
          'To encrypt NVLink copper backplane traces inside a GPU server chassis using hardware IPsec offloads',
          'To attach secondary hardware RDMA NICs (net1…net8) to pods alongside the default eth0 CNI network',
          'To run multiple isolated Linux kernel versions concurrently inside a single GPU training container',
        ],
        answerIndex: 2,
        explanation: 'Multus is a CNI meta-plugin that keeps eth0 for cluster/management traffic while attaching dedicated SR-IOV/RDMA interfaces directly into the pod.',
      },
      {
        id: 'q502',
        question: 'What problem does Topology-Aware Scheduling (Slurm topology/tree or Kubernetes Kueue TAS) solve for AI fabrics?',
        options: [
          'It replaces Reed-Solomon forward error correction on 800G optical transceivers with host-level retries',
          'It eliminates IPv4 and IPv6 addressing on GPU servers by forwarding collectives purely on MAC tables',
          'It translates standard Linux TCP socket calls into kernel-bypass InfiniBand RDMA verbs automatically',
          'It packs a job onto nodes under the same NVLink block or leaf switches, cutting spine hops and contention',
        ],
        answerIndex: 3,
        explanation: 'By modelling the physical block/rack/leaf hierarchy, topology-aware schedulers co-locate pods to keep high-volume collective traffic local and predictable.',
      },
      {
        id: 'q503',
        question: 'What happens if a 2-GPU pod is given two RDMA NICs on the opposite NUMA socket from its allocated GPUs?',
        options: [
          'GPUDirect RDMA must cross the CPU interconnect (UPI/xGMI), cutting throughput and adding latency',
          'The NIC drivers fall back from 800G optical mode to passive copper DAC mode until the pod restarts',
          'Nothing changes in practice because every PCIe Gen5 lane has identical latency across NUMA sockets',
          'The leaf switch drops the host BGP /32 routes as soon as NCCL detects a cross-socket DMA request',
        ],
        answerIndex: 0,
        explanation: 'Keeping each GPU paired with the NIC on the same PCIe switch/NUMA root avoids cross-socket bottlenecks; DRA enables the scheduler to enforce this pairing.',
      },
    ],
    glossary: [
      { term: 'DRA (Dynamic Resource Allocation)', definition: 'Kubernetes API (GA in v1.34) letting drivers publish structured hardware attributes so the scheduler allocates topology-aligned GPUs, NVLink domains, and RDMA NICs.' },
      { term: 'Multus CNI', definition: 'Kubernetes CNI meta-plugin that attaches multiple secondary network interfaces (such as SR-IOV RDMA VFs) to a single pod.' },
      { term: 'Kueue TAS (Topology-Aware Scheduling)', definition: 'Kubernetes Kueue feature modelling data-centre hierarchy (block → rack → host) to co-locate distributed AI workloads onto tightly connected nodes.' },
      { term: 'Slurm topology/tree', definition: 'Slurm scheduling plugin mapping physical switch hierarchy so jobs are allocated under the fewest leaf/spine switches.' },
    ],
  },
];
