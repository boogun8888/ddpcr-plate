// 3장. 반응액 조성과 계산 — supermix 고르기, supermix별 조성표, 22 µL 만들고 20 µL 넣기, 오일·buffer control 짝, 섞기, 시료 8개 배치, 계산기
export default {
  id: 'mastermix',
  no: 3,
  title: '반응액 조성과 계산',
  lead: '반응액은 Bio-Rad 전용 supermix를 정해진 농도로 맞추고, 카트리지에 넣을 양보다 조금 더 만든다. supermix마다 짝이 되는 오일과 buffer control이 따로 있다. 성분별 부피는 아래 표와 계산기로 구한다.',

  // 계산기 자료 (FORMAT.md): ul = 반응당 µL, total_ul = 만드는 양, load_ul = 카트리지에 넣는 양
  recipes: [
    {
      id: 'probes-nodutp',
      name: 'ddPCR Supermix for Probes (No dUTP), 2색 probe',
      total_ul: 22,
      load_ul: 20,
      components: [
        { name: '2x ddPCR Supermix for Probes (No dUTP)', stock: '2x', final: '1x', ul: 11 },
        { name: 'FAM 표적 Forward primer', stock: '', final: '원액의 1/40', ul: 0.55 },
        { name: 'FAM 표적 Reverse primer', stock: '', final: '원액의 1/40', ul: 0.55 },
        { name: 'FAM probe', stock: '', final: '원액의 1/40', ul: 0.55 },
        { name: 'HEX 표적 Forward primer', stock: '', final: '원액의 1/40', ul: 0.55 },
        { name: 'HEX 표적 Reverse primer', stock: '', final: '원액의 1/40', ul: 0.55 },
        { name: 'HEX probe', stock: '', final: '원액의 1/40', ul: 0.55 },
        { name: '주형 DNA', stock: '', final: '농도와 실험에 따라', ul: 'template' },
        { name: '물 (RNase·DNase-free)', stock: '', final: '', ul: 'water' },
      ],
      note: '표 1의 20 µL 조성(supermix 10, primer·probe 0.5씩 6가지, DNA 1–2 µL, 나머지 물)에 1.1을 곱한 값이다. primer와 probe의 최종 농도는 원액의 1/40이다. Bio-Rad 권장값은 primer 900 nM, probe 250 nM이다. 표적이 하나면 HEX 쪽 primer·probe 대신 그만큼 물을 넣는다. 제한효소를 반응에 넣으면 그 부피만큼 물을 줄인다.',
      cite: ['mf:dg-revc@Sec 2.1 p.5', 'mf:dg-revc@App A p.15', 'mf:appguide@Ch.2 pp.17–18', 'mf:appguide@Ch.9 p.107', 'mf:appguide@Ch.10 p.115', 'paper:kosir2017@M&M PCR conditions'],
    },
    {
      id: 'probes',
      name: 'ddPCR Supermix for Probes (dUTP 포함), 2색 probe',
      total_ul: 22,
      load_ul: 20,
      components: [
        { name: '2x ddPCR Supermix for Probes', stock: '2x', final: '1x', ul: 11 },
        { name: 'FAM 표적 Forward primer', stock: '', final: '원액의 1/40', ul: 0.55 },
        { name: 'FAM 표적 Reverse primer', stock: '', final: '원액의 1/40', ul: 0.55 },
        { name: 'FAM probe', stock: '', final: '원액의 1/40', ul: 0.55 },
        { name: 'HEX 표적 Forward primer', stock: '', final: '원액의 1/40', ul: 0.55 },
        { name: 'HEX 표적 Reverse primer', stock: '', final: '원액의 1/40', ul: 0.55 },
        { name: 'HEX probe', stock: '', final: '원액의 1/40', ul: 0.55 },
        { name: '주형 DNA', stock: '', final: '농도와 실험에 따라', ul: 'template' },
        { name: '물 (RNase·DNase-free)', stock: '', final: '', ul: 'water' },
      ],
      note: '조성은 No dUTP와 같다. 예전 증폭산물 오염을 UNG로 막으려면 heat-labile UNG를 20 µL당 0.05 U 넣고 그만큼 물을 줄인다. droplet을 만들어 밀봉한 뒤, PCR 프로그램 앞에 37 °C 30분 단계를 더한다.',
      cite: ['mf:appguide@Ch.9 p.107', 'mf:appguide@Ch.2 pp.17–18', 'mf:dg-revc@Sec 2.1 p.5', 'mf:dg-revc@App A p.15', 'mf:appguide@Ch.10 pp.113–114'],
    },
    {
      id: 'evagreen',
      name: 'QX200 ddPCR EvaGreen Supermix, primer만',
      total_ul: 22,
      load_ul: 20,
      components: [
        { name: '2x QX200 ddPCR EvaGreen Supermix', stock: '2x', final: '1x', ul: 11 },
        { name: '20x primer 혼합액 (정방향+역방향)', stock: '20x', final: '각 100–250 nM', ul: 1.1 },
        { name: '주형 DNA', stock: '', final: '≤100 ng/20 µL', ul: 'template' },
        { name: '물 (RNase·DNase-free)', stock: '', final: '', ul: 'water' },
      ],
      note: '20x primer 혼합액은 각 primer를 원하는 최종 농도의 20배로 섞은 원액이다(예: 최종 200 nM이면 4 µM). 반응 안에서 제한효소를 쓰면 희석한 효소 1.1 µL(20 µL당 1 µL, 2–5 U)를 넣고 그만큼 물을 줄인다. 자르지 않은 사람 gDNA는 20 µL당 66 ng 이하로 넣는다.',
      cite: ['mf:eg-insert@Table 1', 'mf:eg-insert@p.2 Digestion in ddPCR Reaction', 'mf:appguide@Ch.2 p.17', 'mf:dg-revc@Sec 2.1 p.5', 'mf:appguide@Ch.10 p.120'],
    },
  ],

  blocks: [
    // ───────────────────────── 핵심
    { type: 'h', text: '먼저 기억할 다섯 가지', id: 'rules' },
    {
      type: 'p',
      text: '반응액은 **Bio-Rad가 droplet용으로 만든 supermix**로만 만든다. Probe용과 EvaGreen용 supermix는 primer, probe, 주형(template)만 빼고 PCR 성분이 다 든 2배(2x) 농도 시약이다. 최종 농도는 반드시 1x로 맞춘다. 그래야 droplet이 제대로 생기고 정량도 맞는다.',
      cite: ['mf:appguide@Ch.1 p.3', 'mf:eg-insert@Description', 'mf:dg-revc@Sec 2.1 p.5', 'mf:appguide@Ch.2 p.18'],
    },
    {
      type: 'list',
      ordered: true,
      items: [
        { text: '**supermix는 1x**: 2x supermix를 반응 부피의 절반만큼 넣는다. 20 µL 반응이면 10 µL, 22 µL면 11 µL다. One-Step RT-ddPCR Advanced 키트는 예외로, 20 µL에 supermix 5 µL를 넣고 역전사효소와 DTT를 따로 더한다(아래 One-Step 참고).', cite: ['mf:eg-insert@Table 1', 'mf:appguide@Ch.9 p.107', 'mf:onestep@Table 2 p.1'] },
        { text: '**22 µL 만들고 20 µL 넣기**: well마다 22–25 µL를 만들어 카트리지에 20 µL를 온전히 옮긴다.', cite: ['mf:appguide@Ch.2 p.17'] },
        { text: '**주형은 마지막에**: 주형을 뺀 성분으로 master mix를 만들어 똑같이 나눈 뒤, 주형을 각 tube에 넣는다.', cite: ['mf:eg-insert@Reaction Setup 3', 'lab:QG@2-1(3)'] },
        { text: '**섞기는 tube에서**: 반응액은 따로 tube에서 섞는다. 카트리지 안에서 섞지 않는다.', cite: ['mf:appguide@Ch.2 p.17', 'mf:appguide@Ch.10 p.116'] },
        { text: '**화학에 맞는 오일과 buffer control**: Probe용과 EvaGreen용을 섞어 쓰지 않는다. 빈 시료 칸은 1x buffer control로 채운다.', cite: ['mf:dg-revc@Table 1.2 p.3', 'mf:appguide@Ch.2 p.18'] },
      ],
    },

    // ───────────────────────── supermix 고르기
    { type: 'h', text: 'supermix 고르기', id: 'choose' },
    {
      type: 'p',
      text: '국문 퀵가이드(QG)와 DG 설명서에 나오는 supermix는 세 가지다. **ddPCR Supermix for Probes (No dUTP)**, **ddPCR Supermix for Probes**, **QX200 ddPCR EvaGreen Supermix**다. 앞의 둘은 형광 probe를 쓰는 반응용이다. EvaGreen은 probe 없이 primer만 쓰는 반응용이다. 셋 중 무엇을 쓸지는 실험 목적에 따라 고른다.',
      cite: ['lab:QG@2-1(3)', 'mf:dg-revc@Table 1.2 p.3'],
    },
    {
      type: 'decision',
      question: '어떤 supermix를 쓸까? 검출 방식과 실험 목적으로 고른다.',
      options: [
        {
          label: 'Supermix for Probes (No dUTP)',
          when: 'TaqMan 같은 형광 probe로 표적을 잡는다. 드문 표적을 찾거나, droplet에서 증폭산물을 회수해 쓸 수도 있다.',
          then: 'Probe용 오일과 Probe용 buffer control을 쓴다. 판독한 well에서는 산물을 회수할 수 없으므로, 회수하려면 판독하지 않을 well을 따로 만든다. 세균 16S와 진균 18S를 probe 다중 반응으로 잰 논문도 이 supermix를 썼다.',
          cite: ['mf:appguide@Ch.8 p.101', 'mf:oil-probes@p.1', 'paper:huang2026@Methods para 1', 'paper:kosir2017@M&M PCR conditions'],
        },
        {
          label: 'Supermix for Probes (dUTP 포함)',
          when: '예전 실험의 증폭산물이 섞여 드는 오염(carry-over)을 UNG 효소로 막고 싶다.',
          then: 'heat-labile UNG를 20 µL당 0.05 U 넣는다. droplet을 만들어 밀봉한 뒤, PCR 프로그램 앞에 37 °C 30분 단계를 더한다. UNG는 uracil이 든 산물, 곧 dUTP가 든 supermix로 만든 예전 산물을 분해한다. 시료에서 온 DNA는 못 없앤다.',
          cite: ['mf:appguide@Ch.10 pp.113–114'],
        },
        {
          label: 'QX200 ddPCR EvaGreen Supermix',
          when: 'probe 없이 primer 한 쌍만 있다. 적은 비용으로 여러 표적을 시험하거나, 길이가 다른 두 산물을 한 칸에서 나누고 싶다.',
          then: 'EvaGreen용 오일과 buffer control을 쓴다. primer는 각 100–250 nM으로 낮게 둔다. 비특이 산물도 빛나므로 NTC를 꼭 넣는다.',
          cite: ['mf:eg-insert@Table 1', 'mf:appguide@Ch.2 p.44', 'paper:miotke2014@Results, Copy Number Determination; Figure 3B', 'paper:plotka2017@M&M ddPCR assay conditions'],
        },
      ],
    },
    {
      type: 'callout',
      kind: 'tip',
      title: 'supermix를 바꿔 쓸 때',
      text: 'supermix를 바꾸면 droplet 생성 오일과 buffer control(Probe용 또는 EvaGreen용), PCR 프로그램, QX Manager Plate Information의 supermix 이름도 함께 바뀐다. 그래서 plate마다 어떤 supermix를 썼는지 적어 둔다. UNG는 dUTP가 든 Supermix for Probes로 만든 산물만 지운다. No dUTP 제품으로 만든 산물은 UNG를 넣어도 남는다. supermix에 따라 droplet 부피도 달라서(Košir 등: EvaGreen 0.778 nL, No dUTP 0.715 nL) 서로 비교할 시료는 같은 supermix로 잰다.',
      cite: ['mf:dg-revc@Table 1.2 p.3', 'lab:QG@3-2(1)', 'mf:qxm@p.58', 'lab:TS@3-7', 'mf:appguide@Ch.10 pp.113–114', 'paper:kosir2017@Table 1; Results; Fig. 2'],
    },
    {
      type: 'callout',
      kind: 'why',
      title: 'Probe와 EvaGreen은 무엇이 다른가',
      text: 'probe 반응은 표적 서열에 붙은 probe가 잘려야 빛이 난다. 그래서 특이도가 높고, 두 색으로 두 표적을 한 칸에서 잴 수 있다. EvaGreen은 이중가닥 DNA라면 무엇에나 붙어 빛난다. 그래서 primer-dimer나 엉뚱한 산물도 약하게 빛나는 droplet으로 보인다. 대신 산물이 길수록 밝아서, 길이가 다른 두 산물을 한 색으로 나눌 수 있다. 국제 보고 지침(dMIQE)은 둘 중 어느 쪽이 낫다고 정하지 않는다.',
      cite: ['mf:appguide@Ch.2 pp.12–13', 'mf:appguide@Ch.2 p.44', 'paper:miotke2014@Figure 3B', 'paper:whale2016@Section 2.4', 'paper:dmiqe2020@PDF p4 Assay design'],
    },
    {
      type: 'callout',
      kind: 'warn',
      title: '다른 회사 master mix와 SYBR Green은 쓰지 않는다',
      text: 'QX200은 SYBR Green과 맞지 않는다. Bio-Rad supermix에는 droplet 생성에 필요한 성분이 들어 있다. supermix 성분을 바꾸거나 다른 supermix를 쓰면 결과가 나빠진다. 승인되지 않은 supermix는 장비를 상하게 할 수도 있다.',
      cite: ['mf:appguide@Ch.2 p.12', 'mf:dg-revc@Sec 2.1 p.5', 'mf:appguide@Ch.2 p.18', 'mf:reader@Sec 1.3 p.4'],
    },

    // ───────────────────────── Probe 조성
    { type: 'h', text: 'Probe 반응액 조성', id: 'probe' },
    {
      type: 'p',
      text: 'Probe 반응액은 **2x supermix 10 µL에 primer, probe, 주형 DNA를 더하고 물로 20 µL를 채운다.** primer와 probe를 따로 넣을 때는 표 1처럼 표적마다 Forward primer, Reverse primer, probe를 0.5 µL씩 넣는다. 두 색(FAM, HEX)이면 모두 3 µL다. 원액이 primer 36\u00a0µM, probe 10\u00a0µM이면 최종 농도가 Bio-Rad 권장값(primer 900\u00a0nM, probe 250\u00a0nM)이 된다. 원액 농도가 다르면 표 2처럼 부피를 바꾼다. 제조사가 파는 20x assay(primer와 probe를 미리 섞은 것)는 20 µL 반응에 1 µL를 넣는다.',
      cite: ['mf:dg-revc@Sec 2.1 p.5', 'mf:appguide@Ch.9 p.107'],
    },
    {
      type: 'table',
      caption: '표 1. Probe 2색(FAM·HEX) 반응: primer와 probe를 따로 넣을 때',
      head: ['성분', '최종', '20 µL 반응', '22 µL (×1.1)'],
      rows: [
        ['2x ddPCR Supermix for Probes', '1x', '10', '11'],
        ['FAM 표적 Forward primer', '원액의 1/40', '0.5', '0.55'],
        ['FAM 표적 Reverse primer', '원액의 1/40', '0.5', '0.55'],
        ['FAM probe', '원액의 1/40', '0.5', '0.55'],
        ['HEX 표적 Forward primer', '원액의 1/40', '0.5', '0.55'],
        ['HEX 표적 Reverse primer', '원액의 1/40', '0.5', '0.55'],
        ['HEX probe', '원액의 1/40', '0.5', '0.55'],
        ['주형 DNA', '농도와 실험에 따라', '1–2', '1.1–2.2'],
        ['물', '–', '나머지 (5–6)', '나머지'],
        ['**합계**', '', '**20**', '**22**'],
      ],
      cite: ['mf:appguide@Ch.9 p.107', 'mf:dg-revc@Sec 2.1 p.5', 'mf:dg-revc@App A p.15', 'mf:appguide@Ch.10 p.115'],
      note: 'primer와 probe는 표적 하나에 1.5 µL, 두 색이면 모두 3 µL다. 20 µL에 0.5 µL를 넣으면 최종 농도는 원액의 1/40이다. Bio-Rad 권장 최종 농도(primer 900 nM, probe 250 nM)에 맞추려면 원액이 primer 36 µM, probe 10 µM이어야 한다. DNA는 시료 농도와 실험에 따라 1–2 µL 안에서 정하고, 나머지를 물로 채운다. No dUTP 제품과 dUTP가 든 제품 모두 2x라 같은 부피로 쓴다. 표적이 하나면 HEX 쪽 1.5 µL를 물로 채운다.',
    },
    {
      type: 'table',
      caption: '표 2. 원액 농도가 다를 때의 예 (20 µL 기준, 공용시설 SOP)',
      head: ['성분', '원액', '최종', '20 µL 반응'],
      rows: [
        ['2x Supermix for Probes', '2x', '1x', '10'],
        ['표적 primer 혼합액', '20 µM', '900 nM', '0.9'],
        ['표적 probe (FAM)', '5 µM', '250 nM', '1'],
        ['기준 primer 혼합액', '20 µM', '900 nM', '0.9'],
        ['기준 probe (HEX/VIC)', '5 µM', '250 nM', '1'],
        ['제한효소 (필요할 때)', '–', '2–5 U/반응', '가변'],
        ['주형', '–', '≤330 ng', '가변'],
        ['물', '–', '–', '20까지'],
      ],
      cite: ['core:hku@p.3', 'mf:appguide@Ch.10 p.115'],
      note: '공용시설 SOP의 표다. Bio-Rad Probes supermix 설명서(insert)는 공식 사이트에서 볼 수 있지만, 이 표의 값을 하나하나 대조하지는 않아 **확인 필요**로 둔다. primer 900 nM과 probe 250 nM은 Bio-Rad 응용 가이드의 권장값과 같다. 주형 330 ng은 상한이고, 같은 SOP도 gDNA가 66 ng을 넘으면 제한효소 처리가 필요할 수 있다고 적었다.',
    },
    {
      type: 'p',
      text: '직접 주문한 primer와 probe를 쓸 때는 **최종 농도**를 기준으로 부피를 정한다. Probe 반응에서 Bio-Rad 권장 최종 농도는 primer 900 nM, probe 250 nM이다. 이보다 적게 넣으면 droplet 수가 줄 수 있다.',
      cite: ['lab:QG@2-1(3)', 'mf:appguide@Ch.10 p.115', 'paper:hindson2011@Experimental > Droplet Digital PCR Workflow'],
    },
    {
      type: 'formula',
      expr: '넣을 부피(µL) = 최종 농도 × 반응 부피 ÷ 원액 농도',
      vars: [
        { sym: '최종 농도', text: '반응 안에서 원하는 농도 (예: primer 900 nM)' },
        { sym: '반응 부피', text: '주형까지 합쳐 만드는 양 (예: 22 µL)' },
        { sym: '원액 농도', text: 'tube에 든 농도, 같은 단위로 (예: 20 µM = 20,000 nM)' },
      ],
      example: '900 nM × 22 µL ÷ 20,000 nM = 0.99 µL. 20 µL 반응으로 계산하면 0.9 µL로, 표 2의 값과 같다.',
      cite: ['core:hku@p.3', 'mf:appguide@Ch.10 p.115'],
    },
    {
      type: 'callout',
      kind: 'why',
      title: '900/250 nM은 출발점이다',
      text: 'probe와 primer 농도는 assay마다 다시 맞출 수 있다. HIV assay 논문에서는 probe 500 nM보다 125 nM과 250 nM에서 물 대조의 거짓 양성이 거의 사라졌다. 세균 16S assay는 primer/probe 900/250 nM, 진균 18S assay는 450/125 nM이 최적이었다. GMO 검사용 assay들의 최적 primer 농도도 표적마다 200–450 nM으로 달랐다. TS도 분리가 나쁘면 probe 250 nM을 쓰라고 한다. 농도를 바꿀 때는 NTC를 같이 돌려 양성과 음성의 간격을 보고 고른다.',
      cite: ['paper:jones2014@Results 3.1; Fig. 1c–e', 'paper:huang2026@Methods para 2', 'paper:lievens2016@Table 1', 'lab:TS@3-18'],
    },
    {
      type: 'callout',
      kind: 'warn',
      title: 'supermix를 줄이지 않는다',
      text: '논문 중에는 2x supermix를 20 µL당 8 µL만 넣은 예도 있다(0.8x). 하지만 제조사는 droplet이 제대로 생기려면 1x를 지켜야 한다고 한다. supermix가 모자라면 droplet 수가 줄 수 있다. 처음에는 1x로 시작한다.',
      cite: ['paper:jones2014@Results 3.1', 'mf:appguide@Ch.2 p.18', 'mf:appguide@Ch.10 p.115'],
    },

    // ───────────────────────── EvaGreen 조성
    { type: 'h', text: 'EvaGreen 반응액 조성', id: 'evagreen' },
    {
      type: 'table',
      caption: '표 3. EvaGreen 반응 (제조사 insert 표 1)',
      head: ['성분', '최종', '20 µL 반응', '22 µL (×1.1)'],
      rows: [
        ['2x QX200 ddPCR EvaGreen Supermix', '1x', '10', '11'],
        ['정방향 primer', '100–250 nM', '가변', '가변'],
        ['역방향 primer', '100–250 nM', '가변', '가변'],
        ['희석한 제한효소 (필요할 때)', '20 µL당 2–5 U', '1', '1.1'],
        ['주형 DNA + 물', 'DNA ≤100 ng/20 µL', '나머지', '나머지'],
        ['**합계**', '', '**20**', '**22**'],
      ],
      cite: ['mf:eg-insert@Table 1', 'mf:eg-insert@p.2 Digestion in ddPCR Reaction'],
      note: '권장 산물 길이는 80–250 bp다. 제한효소를 쓰지 않으면 그 칸을 빼고 물로 채운다. QG의 같은 표는 역방향 primer만 다르게 적었다(아래 상자).',
    },
    {
      type: 'callout',
      kind: 'lab',
      title: 'EvaGreen primer 농도: QG와 제조사',
      text: 'QG p.3의 EvaGreen 표는 정방향 primer를 100–250 nM, **역방향 primer를 100 nM**으로 적었다. 제조사 insert 표 1은 **두 primer 모두 100–250 nM**이다. 기본은 제조사 설명서다. 두 primer 모두 이 범위 안에서 정한다.',
      cite: ['lab:QG@2-1(3) p.3', 'mf:eg-insert@Table 1'],
    },
    {
      type: 'p',
      text: 'EvaGreen은 **primer를 낮게** 둔다. 응용 가이드는 primer 농도(원문은 combined primer concentration)가 75–250 nM이면 분리가 좋고, 100–200 nM이 가장 좋다고 적었다. primer를 900 nM 넣으면 음성 droplet도 밝아진다. DNA를 20 µL에 130 ng보다 많이 넣어도 분리가 나빠진다.',
      cite: ['mf:appguide@Ch.10 p.120'],
    },
    {
      type: 'callout',
      kind: 'why',
      title: 'EvaGreen에서 primer와 DNA 양이 중요한 이유',
      text: 'EvaGreen은 이중가닥 DNA에 붙고, 약하게는 단일가닥에도 붙는다. 그래서 primer나 DNA가 많으면 배경 형광이 올라간다. 대장균 plasmid 복제수를 잰 논문은 primer 0.2 µM이 최적이었다. primer 농도가 droplet 밝기를 바꾸기 때문이다. 사람 DNA 복제수를 잰 논문은 primer 0.1 µM을 썼고, 주형이 많을수록 양성과 음성의 간격이 좁아졌다.',
      cite: ['mf:appguide@Ch.10 p.120', 'paper:plotka2017@M&M ddPCR assay conditions; Results', 'paper:miotke2014@ddPCR Assay Conditions and Optimization; Figure S-1'],
    },
    {
      type: 'formula',
      expr: '20x primer 혼합액 농도 = 원하는 최종 농도 × 20',
      vars: [
        { sym: '20x 혼합액', text: '정방향과 역방향 primer를 한 tube에 섞은 원액' },
        { sym: '넣는 양', text: '20 µL 반응에 1 µL, 22 µL 반응에 1.1 µL' },
      ],
      example: '각 primer 최종 200 nM을 원하면 20x 혼합액은 각 4 µM로 만든다. 계산기의 EvaGreen 항목도 이 방식이다.',
      cite: ['mf:dg-revc@Sec 2.1 p.5', 'mf:eg-insert@Table 1', 'paper:plotka2017@M&M ddPCR assay conditions'],
    },

    // ───────────────────────── One-Step
    { type: 'h', text: 'One-Step RT-ddPCR (RNA를 바로 넣을 때)', id: 'onestep' },
    {
      type: 'p',
      text: 'One-Step RT-ddPCR Advanced Kit for Probes는 **RNA를 바로 droplet에 나눠** 역전사(RT)와 PCR을 한 반응에서 한다. 흐름은 Probe supermix와 같고, RNase 억제제와 hot-start 역전사효소가 들어 있다. 역전사는 키트 설명서(Ver B)가 42–50 °C에서 60분이고, 응용 가이드에는 55–60 °C로 적혀 있다. 키트 설명서를 따른다. 고추 잎의 식물 바이러스 RNA를 잰 논문은 예전 One-Step 키트로 20 µL 반응에 RNA 4 µL, primer 900 nM, probe 200 nM을 넣었다.',
      cite: ['mf:appguide@Ch.6 pp.84–85', 'mf:onestep@Table 3 p.2', 'mf:dg-revc@Sec 2.1 p.5', 'paper:racki2014@M&M > Reverse transcription droplet digital PCR'],
    },
    {
      type: 'callout',
      kind: 'warn',
      title: '이 키트는 넣는 양이 다르다',
      text: '조성표는 2장 「유전자 발현과 RNA」에 있다. 20 µL 반응에 Supermix 5 µL, 역전사효소 2 µL, 300 mM DTT 1 µL를 넣는다. 다른 supermix처럼 10 µL를 넣는 방식이 아니라서 반응액 계산기에는 넣지 않았다. 예전 키트(186-3021, 186-3022)는 2x RT-ddPCR mix에 manganese acetate tube가 따로 들어 있었으니, 쓰는 키트의 insert 표를 따른다. QG에는 이 키트가 없다. 오일과 buffer control은 Probe용을 쓴다.',
      cite: ['mf:onestep@Table 2 p.1', 'mf:dg-revc@App A p.16', 'mf:appguide@App A p.124', 'lab:QG@2-1(3)', 'mf:oil-probes@p.1', 'mf:reader@Table 1.2 p.3'],
    },

    // ───────────────────────── 22 µL
    { type: 'h', text: '왜 22 µL를 만들고 20 µL만 넣나', id: 'why22' },
    {
      type: 'p',
      text: '**카트리지 시료 칸에는 20 µL가 온전히 들어가야 한다.** 그래서 well마다 22–25 µL를 만든다. 팁과 tube에 조금 남아도 20 µL를 옮길 수 있다. 시료를 20 µL보다 적게 넣으면 droplet 수가 준다.',
      cite: ['mf:appguide@Ch.2 p.17', 'mf:appguide@Ch.10 p.115'],
    },
    {
      type: 'callout',
      kind: 'lab',
      title: '만드는 양: QG와 제조사',
      text: 'QG는 조성을 **20 µL 기준**으로만 적었고 여유분은 말하지 않는다. 제조사는 **22–25 µL**를 권한다. 20 µL 조성에 **1.1을 곱하면** 22 µL로 이 범위 안에 든다(supermix 11 µL, primer·probe 각 0.55 µL). 카트리지에는 어느 쪽이든 20 µL를 넣는다.',
      cite: ['lab:QG@2-1(3)', 'mf:appguide@Ch.2 p.17', 'lab:QG@2-2(2)'],
    },
    {
      type: 'p',
      text: '22 µL를 만들어 20 µL로 droplet을 만든 논문도 있다. dMIQE 지침은 미리 만든 반응액(prereaction)의 조성과 부피, 주형 비율을 적으라고 한다. 실험 노트에 **만든 양 22 µL와 넣은 양 20 µL를 둘 다** 적는다. 반응 속 농도는 같지만, **주형 농도로 되돌릴 때는 카트리지에 넣은 20 µL가 아니라 만든 전체 부피 22 µL**를 쓴다.',
      cite: ['paper:huang2026@Methods para 1, 4', 'paper:dmiqe2020@PDF p14 dPCR protocol', 'mf:appguide@Ch.3 p.51'],
    },
    {
      type: 'formula',
      expr: '넣은 주형의 농도 = 판독 농도 × (만든 반응 부피 ÷ 넣은 주형 부피)',
      vars: [
        { sym: '판독 농도', text: 'QX Manager가 준 copies/µL (반응 1 µL당)' },
        { sym: '만든 반응 부피', text: '주형까지 섞어 만든 전체 부피 (예: 22 µL). 카트리지에 넣은 양이 아니다' },
        { sym: '넣은 주형 부피', text: '그 반응에 넣은 주형 µL' },
        { sym: '넣은 주형의 농도', text: '반응에 넣은 주형 용액 1 µL당 copies. 시료를 미리 희석했다면 희석 배수를 곱해야 원래 시료의 농도가 된다' },
      ],
      example: 'Bio-Rad 예: 시료 10 µL + supermix 12.5 µL + assay 2.5 µL로 25 µL를 만들고 20 µL를 넣었다. 판독이 8 copies/µL이면 시료는 8 × 25 ÷ 10 = 20 copies/µL다. 이 장의 계산 예처럼 22 µL에 주형 2 µL를 넣었다면 판독값에 22 ÷ 2 = 11을 곱한다. 넣은 양 20 µL로 계산하면(× 10) 약 9% 낮게 나온다.',
      cite: ['mf:appguide@Ch.3 p.51', 'mf:reader@Sec 3.3.3 p.19', 'paper:dmiqe2020@PDF p11 C = (λ/Vp) × D'],
    },

    // ───────────────────────── 주형 양
    { type: 'h', text: '주형은 얼마나 넣나', id: 'template' },
    {
      type: 'list',
      items: [
        { text: '**사람 gDNA**: 자르지 않은 DNA는 20 µL당 66 ng 이하로 넣는다. 더 넣으려면 amplicon을 자르지 않는 제한효소로 먼저 자른다. QG도 같다.', cite: ['mf:dg-revc@Sec 2.1 p.5', 'mf:eg-insert@Recommendations for Optimal Results', 'lab:QG@2-1(2)'] },
        { text: '**정량 범위**: 응용 가이드는 시스템의 권장 범위를 20 µL 반응에 1–120,000 copies로 적었다. 절대 정량(ABS) 실험에서는 최종 반응 1 µL당 5,000 copies(20 µL에 100,000 copies)를 넘기지 않는다.', cite: ['mf:appguide@Ch.2 p.16', 'mf:appguide@Ch.3 p.49'] },
        { text: '**농도를 모를 때**: 10배 희석 4단계를 함께 돌려 맞는 범위를 찾는다.', cite: ['mf:appguide@Ch.2 p.16'] },
        { text: '**제한효소를 반응에 넣을 때**: 효소 설명서의 희석액으로 묽혀 1 µL(20 µL당 2–5 U)를 넣는다. 염이 많은 효소 buffer는 피한다. QG도 제한효소를 쓸 때는 supermix 설명서(insert)의 조건을 따르라고 한다.', cite: ['mf:eg-insert@p.2 Digestion in ddPCR Reaction', 'lab:QG@2-1(3)'] },
        { text: '**따로 자른 DNA**: 염을 낮추려면 절단액이 최종 반응에서 최소 10배 묽어지게 한다. 예를 들어 1x 절단액은 가능하면 20 µL 반응에 2 µL 이하로 넣는다.', cite: ['mf:appguide@Ch.4 p.62'] },
        { text: '**cDNA**: 제한효소로 자를 필요가 없다.', cite: ['mf:appguide@Ch.2 p.17'] },
      ],
    },
    {
      type: 'callout',
      kind: 'lab',
      title: 'TS의 시작값',
      text: 'TS는 DNA 주형이면 첫 실험을 약 5–10 ng으로 시작하라고 한다. 최대는 66 ng이다. RNA라면 real-time PCR Ct가 약 30인 양을 쓴다. FFPE 시료를 20 µL에 5 µL 넣었다가 PCR이 억제되어 2 µL로 줄인 사례도 있다. 이 시작값은 제조사 자료에는 없는 TS의 기준이다.',
      cite: ['lab:TS@3-20', 'lab:TS@3-20 FFPE p.14'],
    },

    // ───────────────────────── 계산기
    { type: 'h', text: '반응액 계산기', id: 'calc' },
    {
      type: 'p',
      text: '반응액 종류, 반응 수, 여유분, 반응당 주형 부피를 넣으면 성분별 µL가 나온다. **반응 수에는 시료와 대조군(NTC, 양성 대조)을 모두 넣고, buffer control 칸은 넣지 않는다.** 주형은 master mix에 넣지 않고 각 tube에 따로 넣는다. **시료 tube에는 주형을, NTC tube에는 같은 부피의 물을** 넣는다.',
      cite: ['mf:eg-insert@Reaction Setup 3', 'mf:appguide@Ch.2 p.18', 'paper:dmiqe2020@PDF p9 Experimental controls'],
    },
    { type: 'calc', id: 'mastermix' },
    {
      type: 'callout',
      kind: 'tip',
      title: '계산기 숫자 읽는 법',
      text: '반응당 부피는 22 µL 기준이다. 여유분은 master mix를 여러 tube에 나눌 때 생기는 손실을 메운다. 물 칸이 모자라다는 경고가 나오면 주형이 너무 많은 것이다. 주형을 진하게 만들거나 희석 배수를 다시 정한다. 주형을 많이 넣으면 그 속의 염과 억제물질도 함께 들어간다.',
      cite: ['mf:appguide@Ch.2 p.17', 'mf:appguide@Ch.4 p.62', 'lab:TS@3-20 FFPE p.14'],
    },

    // ───────────────────────── 계산 예
    { type: 'h', text: '계산 예: 반응 8개 + 여유 10%', id: 'example' },
    {
      type: 'p',
      text: '예: 시료 6개, NTC 1개, 양성 대조 1개로 **반응 8개**다. 카트리지 하나를 꼭 채운다. 반응마다 22 µL(표 1의 20 µL 조성 × 1.1)를 만들고 주형은 2 µL씩 넣는다. master mix는 8개에 10%를 더해 **8.8개 분량**을 만든다.',
      cite: ['mf:appguide@Ch.2 pp.17–18'],
    },
    {
      type: 'table',
      caption: '표 4. 반응 8개 + 여유 10% (×8.8), 주형 2 µL/반응, 단위 µL',
      head: ['성분', 'Probe 반응당', 'Probe ×8.8', 'EvaGreen 반응당', 'EvaGreen ×8.8'],
      rows: [
        ['2x supermix', '11', '96.8', '11', '96.8'],
        ['FAM·HEX primer·probe 6가지 (각각)', '0.55', '4.84', '–', '–'],
        ['20x primer 혼합액', '–', '–', '1.1', '9.7'],
        ['물', '5.7', '50.16', '7.9', '69.5'],
        ['**master mix 합계**', '**20**', '**176**', '**20**', '**176**'],
        ['주형 (tube마다 따로)', '2', '–', '2', '–'],
      ],
      cite: ['mf:appguide@Ch.2 p.17', 'mf:eg-insert@Table 1', 'paper:dmiqe2020@PDF p9 Experimental controls'],
      note: 'EvaGreen 쪽은 9.68을 9.7로, 69.52를 69.5로 반올림했다. Probe 쪽 primer·probe는 6가지를 각각 4.84 µL씩 넣는다. master mix를 tube 8개에 20 µL씩 나누고 주형 2 µL를 넣으면 22 µL가 된다. 그중 20 µL를 카트리지에 넣는다. NTC에는 주형 대신 물 2 µL를 넣는다.',
    },
    {
      type: 'steps',
      items: [
        { title: '시약 녹이기', text: 'supermix와 assay를 실온에서 녹인다. supermix는 충분히 vortex하고 짧게 원심한다. -20 °C 보관 중에 농도 차가 생기기 때문이다.', cite: ['mf:dg-revc@Sec 2.1 p.5', 'mf:eg-insert@Reaction Setup 1'] },
        { title: '주형 먼저 맞추기', text: '시료를 원하는 농도로 미리 희석해 둔다. 칼럼 섬유나 bead 같은 입자가 있으면 10,000\u00a0×\u00a0g에서 1분 원심해 윗물만 쓴다.', cite: ['mf:eg-insert@Reaction Setup 2', 'mf:appguide@Ch.10 p.115'] },
        { title: 'master mix', text: '주형을 뺀 성분을 tube 하나에 8.8개 분량으로 섞는다. 짧게 vortex하고 원심한다.', cite: ['mf:eg-insert@Reaction Setup 3', 'mf:dg-revc@Sec 2.1 p.5'] },
        { title: '나누기', text: '8-strip(tube 8개 한 줄)이나 96-well plate 한 열에 20 µL씩 나눈다. 제조사 설명서는 plate에 만들면 8채널 피펫으로 카트리지에 넣을 수 있다고 한다. 8-strip도 간격이 같아 8채널 피펫으로 넣을 수 있다. 어느 쪽이든 시료에는 20 µL 피펫과 20 µL 필터 팁을 쓴다. 3D 실습은 단일 피펫으로 한 칸씩 넣는다.', cite: ['mf:dg-revc@Sec 2.1 p.5', 'mf:dg@p.29', 'mf:dg@Appendix B Table 16 p.40', 'ep:manual@p.39-40', 'lab:TS@3-11 p.9'] },
        { title: '주형 넣기', text: '주형을 마지막에 2 µL씩 넣는다. NTC에는 주형 대신 같은 부피의 물을 넣고, NTC 튜브를 먼저 채운다. TS는 오염을 줄이려 NTC를 먼저 넣으라고 한다.', cite: ['lab:QG@2-1(3)', 'lab:TS@3-1 p.5', 'paper:dmiqe2020@PDF p9 Experimental controls'] },
        { title: '섞고 원심', text: '반응액 부피의 90%로 10번 피펫팅하거나, 15초 pulse vortex 후 짧게 원심한다.', cite: ['mf:appguide@Ch.10 p.116'] },
        { title: '실온에 두기', text: '얼음 위에서 만들었다면 실온에서 약 3분 둔 뒤 카트리지 시료 칸에 20 µL를 넣는다. 3D 실습은 1번 튜브(NTC)부터 한 칸씩, 칸마다 새 20 µL 필터 팁으로 넣는다. 팁을 약 15° 기울여 벽을 따라 내리고, 칸 바닥 가장자리에 댄 채 천천히 내보낸다. 절반쯤 내보낸 뒤에는 팁을 천천히 올리며 나머지를 내보낸다. 피펫은 첫 번째 멈춤까지만 누른다. 자세한 동작은 4장에서 익힌다.', cite: ['mf:eg-insert@Reaction Setup 4–5', 'mf:dg-revc@Sec 2.1 p.5', 'lab:TS@3-1 p.5', 'mf:dg-revc@Sec 2.2 p.7'] },
      ],
    },
    {
      type: 'callout',
      kind: 'warn',
      title: '생물위해 물질은 droplet generator에 넣지 않는다',
      text: 'Bio-Rad는 droplet generator에 생물위해(biohazard) 물질을 쓰지 말라고 한다. Bio-Rad master mix로 만든 droplet은 항균성이 있지만, 그래도 미생물이 자랄 수 있다고 적었다. 장비는 교육받은 사람만 다룬다. 미생물 시료라면 무엇을 반응액에 넣어도 되는지 장비 담당자와 먼저 정한다.',
      cite: ['mf:dg-revc@Sec 3.2 p.14', 'mf:dg@p.23', 'mf:dg@pp.7-14 Safety'],
    },
    { type: 'figure3d', station: 'dg', text: '3D 실습: 카트리지에 반응액과 오일 넣어 보기' },

    // ───────────────────────── 섞기·온도
    { type: 'h', text: '섞기, 원심, 온도', id: 'handling' },
    {
      type: 'p',
      text: '**반응액은 실온에서 만드는 것이 기본이다.** EvaGreen supermix 설명서는 중합효소가 hot-start형이라 실온에서 droplet을 만드는 동안 작동하지 않는다고 적었다. 열에 약한 시료라면 얼음 위에서 만들어도 된다. 다만 카트리지에 넣기 전에 실온에서 약 3분 맞춘다. One-Step RT-ddPCR Advanced 키트는 다르다. 모든 성분을 얼음에서 30분 녹이고 얼음 위에서 섞는다. droplet을 만들기 전 실온에 두는 시간은 10분을 넘기지 않는다.',
      cite: ['mf:eg-insert@Description', 'mf:dg-revc@Sec 2.1 p.5', 'mf:onestep@Reaction Setup pp.1–2'],
    },
    {
      type: 'callout',
      kind: 'lab',
      title: '섞는 횟수: TS와 제조사',
      text: 'TS는 피펫팅 5회나 vortex로 충분히 섞고, 카트리지 안에서 섞지 말라고 한다. 제조사 응용 가이드는 완성한 반응액을 부피의 90%로 **10번** 피펫팅하거나, 15초 pulse vortex한 뒤 짧게 원심하라고 한다. supermix 원액 tube를 섞을 때는 제조사도 5번 넘게 피펫팅하라고 적었다. 반복 well끼리 값이 어긋나는 흔한 원인이 덜 섞인 반응액이므로, 완성한 반응액은 제조사 기준으로 섞는다.',
      cite: ['lab:TS@3-4', 'lab:TS@3-2', 'mf:appguide@Ch.10 p.116', 'mf:dg-revc@Sec 2.1 p.5'],
    },
    {
      type: 'list',
      items: [
        { text: '**깨끗한 곳에서**: 장갑을 끼고 PCR 후드에서 만든다. 단백질이 덜 붙는(low protein binding) tube를 쓴다.', cite: ['mf:dg-revc@Sec 2.1 p.5'] },
        { text: '**구역 나누기**: master mix는 주형이 없는 곳에서 만든다. 주형 넣기와 droplet 생성은 증폭산물이 없는 곳에서 하고, 판독은 다른 방에서 한다.', cite: ['mf:appguide@Ch.10 p.113'] },
        { text: '**액면에서 따기**: 시약은 짧게 원심한 뒤 액면 가까이에서 딴다. bead 정제 뒤 남은 입자는 미세 유로를 막는다.', cite: ['core:hku@p.3'] },
      ],
    },
    {
      type: 'callout',
      kind: 'tip',
      title: '시약 보관',
      text: 'EvaGreen supermix는 -20 °C에 둔다. 한 번 녹이면 4 °C에서 2주까지 쓸 수 있고, 얼렸다 녹이기를 반복하지 않는다. droplet 생성 오일은 25 °C(실온)에 일정하게 두면 12개월 안정하다.',
      cite: ['mf:eg-insert@Storage and Stability', 'mf:oil-probes@p.1', 'mf:oil-eg@p.1'],
    },

    // ───────────────────────── 오일 짝
    { type: 'h', text: '오일과 buffer control 짝 맞추기', id: 'oil' },
    {
      type: 'p',
      text: '**supermix를 정하면 오일과 buffer control도 정해진다.** Probe 계열 supermix에는 Probe용 오일과 Probe용 buffer control을 쓴다. EvaGreen supermix에는 EvaGreen용을 쓴다. 판독기에 채우는 Droplet Reader Oil은 둘 다 같다. 오일 칸마다 70 µL를 넣고, 시약 통(trough)에는 8칸이면 700 µL를 붓는다.',
      cite: ['mf:dg-revc@Table 1.2 p.3', 'mf:reader@Sec 1.4 p.4', 'mf:dg-revc@Sec 2.2 pp.6–8', 'mf:dg-revc@Table 2.1 p.7'],
    },
    {
      type: 'table',
      caption: '표 5. supermix와 짝이 되는 시약 (카탈로그 번호)',
      head: ['supermix', 'droplet 생성 오일', 'buffer control', '판독기 오일'],
      rows: [
        ['Supermix for Probes (No dUTP) 186-3023/3024/3025', 'Oil for Probes 186-3005', 'Probes용 186-3052', 'Reader Oil 186-3004'],
        ['Supermix for Probes 186-3010/3026/3027/3028', 'Oil for Probes 186-3005', 'Probes용 186-3052', 'Reader Oil 186-3004'],
        ['One-Step RT-ddPCR Kit for Probes 186-3021/3022 (Advanced 1864021/1864022)', 'Oil for Probes 186-3005', 'Probes용 186-3052', 'Reader Oil 186-3004'],
        ['QX200 EvaGreen Supermix 186-4033~4036', 'Oil for EvaGreen 186-4005/4006', 'EvaGreen용 186-4052', 'Reader Oil 186-3004'],
      ],
      cite: ['mf:dg-revc@Table 1.2 p.3', 'mf:dg-revc@App A pp.15–16', 'mf:oil-probes@p.1', 'mf:oil-eg@p.1', 'mf:reader@Table 1.2 p.3', 'mf:appguide@App A pp.124–126'],
      note: '새 자료는 번호를 하이픈 없이 적는다(예: 판독기 오일 1863004, Probe용 오일 1863005). buffer control 키트는 2x 농도로 온다.',
    },
    {
      type: 'callout',
      kind: 'warn',
      title: '오일을 바꿔 쓰지 않는다',
      text: 'Probe용 오일은 Probe 계열 supermix와 One-Step 키트에만 쓴다. EvaGreen용 오일은 EvaGreen supermix에만 쓴다. 다른 supermix와 쓰면 결과가 나빠지고 판독기가 상할 수 있다. 판독기 오일 병을 새로 갈면 QX Manager의 System 탭 → Tools에서 Prime과 Flush를 한 번 이상 해 관을 새 오일로 채운다.',
      cite: ['mf:oil-probes@p.1', 'mf:oil-eg@p.1', 'mf:qxm@App.B pp.218, 226', 'mf:reader@Sec 4.2.2 p.25', 'lab:QG@4-2(2)'],
    },

    // ───────────────────────── buffer control
    { type: 'h', text: '빈 칸은 buffer control로 채운다', id: 'buffer' },
    {
      type: 'p',
      text: '**카트리지 시료 칸 8개는 모두 채운다.** 시료가 모자라면 남는 칸에 1x buffer control을 20 µL 넣고, 오일 칸 8개에는 모두 오일을 넣는다. 칸이 비거나 양이 모자라면 장비의 상태 불이 주황색으로 깜박인다. buffer control 키트는 2x로 온다. TS처럼 같은 부피의 물과 섞어 1x로 쓴다(예: 10 µL + 물 10 µL).',
      cite: ['mf:dg-revc@Sec 2.2 p.6', 'mf:appguide@Ch.2 p.18', 'mf:dg-revc@Table 2.2 p.9', 'mf:dg-revc@App A p.16', 'lab:TS@3-10'],
    },
    {
      type: 'callout',
      kind: 'warn',
      title: '물만 20 µL 넣지 않는다',
      text: '빈 칸에 증류수만 넣지 않는다. buffer control은 supermix에 맞춰 Probe용과 EvaGreen용을 고른다.',
      cite: ['lab:TS@3-10', 'mf:dg-revc@Table 1.2 p.3'],
    },
    {
      type: 'callout',
      kind: 'lab',
      title: '빈 칸 채우기: QG·TS와 제조사',
      text: 'QG는 **1X buffer control 20 µL**를 넣는다. TS는 **2X buffer control + 물** 또는 **2X supermix + 물**로 채운다. 제조사 설명서는 **1x buffer control**만 적었고, supermix로 채우는 방법은 없다. 기본은 제조사와 같은 1x buffer control이다.',
      cite: ['lab:QG@2-2(2)', 'lab:TS@3-10', 'mf:dg-revc@Sec 2.2 p.6', 'mf:appguide@Ch.2 p.18'],
    },

    // ───────────────────────── 배치
    { type: 'h', text: '시료 8개 배치 계획', id: 'layout' },
    {
      type: 'p',
      text: '**카트리지 하나가 plate 한 열이다.** 카트리지에는 시료 칸이 8개 있고, droplet은 plate의 한 열(A–H)로 옮긴다. 그래서 배치도는 열 단위로 짠다. 시료가 8개면 NTC와 양성 대조를 더해 **반응 10개**가 되고 카트리지 2개가 든다. 남는 6칸은 시료 반복(technical replicate)이나 대조군을 더 넣는 데 먼저 쓰고, 그래도 남으면 1x buffer control로 채운다.',
      cite: ['mf:appguide@Ch.2 p.18', 'mf:dg-revc@Sec 2.3 p.10', 'paper:dmiqe2020@PDF p12–15'],
    },
    {
      type: 'table',
      caption: '표 6. 시료 8개 배치 예 (plate 1열과 2열 = 카트리지 2개)',
      head: ['칸', '1열 (카트리지 1)', '2열 (카트리지 2)'],
      rows: [
        ['A', 'NTC', '시료 8'],
        ['B', '시료 1', '양성 대조'],
        ['C', '시료 2', '1x buffer control'],
        ['D', '시료 3', '1x buffer control'],
        ['E', '시료 4', '1x buffer control'],
        ['F', '시료 5', '1x buffer control'],
        ['G', '시료 6', '1x buffer control'],
        ['H', '시료 7', '1x buffer control'],
      ],
      cite: ['mf:appguide@Ch.2 p.18', 'mf:dg-revc@Sec 2.2 p.6', 'lab:TS@3-1 p.5'],
      note: '이 배치면 계산기 반응 수는 10이다. NTC는 첫 카트리지의 A칸에 두고 튜브를 먼저 채운다. 카트리지에는 8채널로 한 열을 함께 넣으므로 NTC만 먼저 넣을 수는 없다. buffer control 6칸은 master mix에 넣지 않는다. 2열의 빈 칸을 반복으로 바꾸면 그만큼 반응 수를 늘린다.',
    },
    {
      type: 'callout',
      kind: 'tip',
      title: 'NTC는 몇 개, 어디에',
      text: '아주 적은 표적을 잴 때는 NTC를 여러 개 두고 시료 사이에 흩어 놓는다. 물 대조를 2개씩 넣은 논문도 있다. TS는 오염을 줄이려 NTC를 먼저 넣으라고 한다.',
      cite: ['paper:dmiqe2020@PDF p9 Experimental controls', 'paper:jones2014@Results 3.1', 'lab:TS@3-1 p.5'],
    },
    {
      type: 'callout',
      kind: 'warn',
      title: '세균 16S를 잰다면 NTC를 더 넣는다',
      text: '세균 16S처럼 흔한 표적은 시약에서도 신호가 나올 수 있다. 한 논문에서는 물 NTC에서도 16S가 약 1–2 copies/µL 나왔다. 이 논문이 쓴 supermix는 Supermix for Probes (No dUTP)(1863023)다. 저자들이 문의하자 제조사는 이 supermix에 제조 과정의 대장균 DNA가 미량 남아 있다고 답했다. 논문은 이 배경값을 빼거나 잔류 DNA 정량용 supermix를 쓰는 방법을 제안했다.',
      cite: ['paper:huang2026@Results Specificity; Fig 2', 'paper:huang2026@Methods'],
    },
    {
      type: 'callout',
      kind: 'why',
      title: 'QX Manager에도 실제 쓴 supermix를 고른다',
      text: 'Plate Information 탭의 supermix는 꼭 넣어야 하고, 데이터를 모은 뒤에는 바꿀 수 없다. TS에는 반응에 쓴 supermix와 프로그램에 고른 supermix가 달라 농도가 튀고 threshold가 어긋난 사례가 있다. supermix가 바뀌면 droplet 크기도 바뀐다. 한 논문이 QX100 세대의 같은 DG8 생성기로 재 보니 EvaGreen droplet은 0.778 nL, Probes (No dUTP) droplet은 0.715 nL였다. 그래서 화학이 다른 결과의 절대 농도를 바로 비교하지 않는다.',
      cite: ['mf:qxm@pp.55, 58', 'mf:qxm@p.206', 'lab:TS@3-7', 'paper:kosir2017@Table 1; Results; Fig. 2'],
    },

    // ───────────────────────── 비교
    { type: 'h', text: '국문 가이드(QG·TS)와 제조사 자료가 다른 곳', id: 'labdiff' },
    {
      type: 'table',
      caption: '표 7. 반응액 준비에서 QG·TS와 제조사 자료 비교',
      head: ['항목', 'QG·TS', '제조사'],
      rows: [
        ['well당 만드는 양', 'QG 20 µL 기준', '22–25 µL'],
        ['EvaGreen 역방향 primer', 'QG 100 nM', '100–250 nM'],
        ['완성 반응액 섞기', 'TS 피펫팅 5회 또는 vortex', '90% 부피로 10회, 또는 15초 vortex'],
        ['빈 시료 칸', 'QG 1X buffer control, TS 2X buffer control+물 또는 2X supermix+물', '1x buffer control'],
        ['probe 원액 용매', 'TS 증류수 (TE 대신), -20 °C', '10 mM Tris pH 8.0–8.5, -20 °C'],
        ['첫 DNA 양', 'TS 5–10 ng (최대 66 ng)', '자르지 않은 사람 gDNA ≤66 ng'],
        ['One-Step RT 키트', '자료에 없음', 'Supermix 5 µL, RT 2 µL, DTT 1 µL (20 µL 기준)'],
      ],
      cite: ['lab:QG@2-1(3)', 'lab:TS@3-4', 'lab:TS@3-10', 'lab:TS@3-22', 'lab:TS@3-20', 'mf:eg-insert@Table 1', 'mf:appguide@Ch.2 p.17', 'mf:appguide@Ch.10 pp.114–116', 'mf:dg-revc@Sec 2.1 p.5', 'mf:dg-revc@Sec 2.2 p.6', 'mf:onestep@Table 2 p.1'],
    },
    {
      type: 'callout',
      kind: 'lab',
      title: '어느 쪽을 따를까',
      text: '제조사 자료가 기본이다. QG·TS의 방식이 제조사 범위 안에 있으면 그대로 써도 된다. 범위 밖의 방식, 예를 들어 supermix로 빈 칸 채우기나 probe를 물에 녹이기는 실험 전에 정하고 노트에 적는다. Bio-Rad 응용 가이드는 완충되지 않은 물에 4 °C로 오래 둔 probe가 효소 없이도 분해될 수 있다고 적었다.',
      cite: ['mf:appguide@Ch.2 p.17', 'lab:TS@3-10', 'lab:TS@3-22', 'mf:appguide@Ch.10 p.114'],
    },

    { type: 'papers', tags: ['probe-vs-evagreen', 'template-digestion'], text: 'Probe와 EvaGreen 선택, 주형 준비를 다룬 논문' },
  ],
};
