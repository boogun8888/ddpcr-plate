// 2장. 실험 설계 — 목적(절대 정량·희귀 변이·CNV·RNA·멀티플렉스)에 맞춰 화학, 주형 양, 제한효소, 대조군을 고르는 법
// 근거: Bio-Rad 설명서(Applications Guide 6407, EvaGreen insert, DG·Reader 매뉴얼, Tips 7183), 국문 퀵가이드(QG)·TS, 논문 기록(_work/research/read_*.json + verify_*.json 정정 반영)
export default {
  id: 'design',
  no: 2,
  title: '실험 설계: 목적에 맞게 고르기',
  lead: '무엇을 재고 싶은지 정하면 검출 화학, 넣을 주형 양, 제한효소 처리, 대조군이 차례로 정해진다. 이 장은 그 순서대로 고르는 법과 자주 하는 실수를 정리했다.',
  blocks: [
    // ── 1. 목적
    { type: 'h', text: '먼저 목적을 정한다', id: 'purpose' },
    {
      type: 'p',
      text: '실험을 짜기 전에 **무엇을 재고 싶은지**부터 한 줄로 적는다. 목적에 따라 대조군, 시료 준비, 넣을 DNA·RNA 양, 분석 방법이 모두 달라진다. Bio-Rad 설명서도 설계의 첫 단계로 이것을 꼽는다.',
      cite: ['mf:appguide@Ch.2 p.11'],
    },
    {
      type: 'table',
      caption: '목적에 따라 달라지는 것',
      head: ['목적', '예', '반응 구성', '실험 종류', '결과'],
      rows: [
        ['절대 정량', '세균 유전자, plasmid 농도', 'assay 1개 (Probe 또는 EvaGreen)', 'DQ (QuantaSoft의 ABS)', 'copies/µL'],
        ['희귀 변이 검출', '종양 속 0.01% 변이, SNP', 'primer 1쌍 + 경쟁 probe 2개', 'RED', '변이 비율'],
        ['복제수(CNV)', '유전자 copy 수, plasmid copy 수', '표적(FAM) + 기준(HEX/VIC)', 'CNV', 'genome당 copy 수'],
        ['유전자 발현', 'mRNA 양', 'one-step RT 또는 cDNA', 'GEX 또는 DQ', 'copies/µL, 비율'],
        ['멀티플렉스', '두 표적 동시 측정', 'FAM + HEX/VIC', '목적에 따라', '표적별 copies/µL'],
      ],
      cite: ['mf:appguide@Ch.5 Fig 5.1 p.66', 'mf:appguide@Ch.4 pp.59–60', 'mf:appguide@Ch.6 pp.84–85', 'mf:reader@Sec 3.1.2 p.12', 'lab:QG@4-2(5)', 'paper:plotka2017@Fig 1D', 'mf:appguide@Ch.2 p.35', 'mf:reader-revd@Sec 3.1.2', 'mf:qxm@Table 14 p.64'],
      note: '실험 종류(Experiment Type)는 QX Manager의 Well Information 탭에서 고른다. QX Manager에는 DQ·CNV·MUT·RED·DOF·GEX·RDQ가 있다. 예전 QuantaSoft는 절대 정량을 ABS라고 불렀고, 설명서 Ver H에는 ABS·RED·CNV만 있었다. 0.01%는 Bio-Rad 설명서가 든 종양 시료 예다.',
    },

    // ── 2. 화학
    { type: 'h', text: 'Probe인가 EvaGreen인가', id: 'chemistry' },
    {
      type: 'p',
      text: '결론부터 말한다. **한 염기 차이를 가리거나 두 표적을 한 well에서 따로 세야 하면 보통 hydrolysis probe(TaqMan)**를 쓴다. **표적 하나를 primer만으로 세려면 EvaGreen**으로도 충분하다. QX200은 두 화학을 모두 읽는다. SYBR Green은 QX200에서 쓸 수 없다.',
      cite: ['mf:appguide@Ch.2 p.12'],
    },
    {
      type: 'callout',
      kind: 'why',
      title: 'Probe가 더 특이한 이유',
      text: 'Probe는 두 primer 사이에 붙었다가 중합효소에 잘려야 빛난다. 증폭에 더해 서열을 한 번 더 확인하는 셈이다. EvaGreen은 이중가닥 DNA(dsDNA)라면 무엇에든 붙고, 단일가닥에도 약하게 붙는다. 그래서 primer-dimer나 비특이 산물도 어두운 양성 droplet으로 보일 수 있다. 대신 EvaGreen은 primer만 있으면 되어 간편하고 비용이 적다.',
      cite: ['mf:appguide@Ch.2 pp.12–13', 'mf:appguide@Ch.2 p.44', 'mf:appguide@Ch.10 p.120'],
    },
    {
      type: 'decision',
      question: '어떤 화학을 고를까?',
      options: [
        {
          label: 'Probe (FAM · HEX/VIC)',
          when: '한 염기 차이(SNP, 희귀 변이)를 가려야 할 때. 표적과 기준 유전자를 한 well에서 함께 재야 할 때(CNV, 발현 비율). 주형에 표적이 아닌 DNA가 많이 섞일 때.',
          then: 'ddPCR Supermix for Probes에 primer 900 nM, probe 250 nM으로 시작한다. 표적은 FAM, 기준은 HEX나 VIC로 단다. 희귀 변이는 primer 1쌍에 색이 다른 경쟁 probe 2개를 쓴다.',
          cite: ['mf:appguide@Ch.2 p.12', 'mf:appguide@Ch.10 p.115', 'mf:appguide@Ch.10 p.120', 'mf:appguide@Ch.4 p.60', 'mf:appguide@Ch.5 p.68', 'paper:whale2016@Sec 2; Table 1'],
        },
        {
          label: 'EvaGreen',
          when: '표적이 하나이고 primer 쌍만 있을 때. 길이가 다른 두 산물을 한 채널에서 밝기로 나눌 때(예: plasmid 유전자와 염색체 유전자).',
          then: 'QX200 ddPCR EvaGreen Supermix에 forward·reverse primer를 각각 100–250 nM 넣는다. 주형은 20 µL에 100 ng까지다. NTC로 primer-dimer를 꼭 확인한다.',
          cite: ['mf:eg-insert@Table 1', 'mf:appguide@Ch.2 pp.44–47', 'paper:whale2016@Sec 2.4', 'paper:miotke2014@Fig 3B', 'paper:plotka2017@Fig 2'],
        },
        {
          label: 'RNA를 바로 넣을 때',
          when: 'RNA 표적을 cDNA 단계 없이 한 반응에서 재고 싶을 때.',
          then: 'One-Step RT-ddPCR Advanced Kit for Probes를 쓴다. 이 키트는 probe로 검출한다. EvaGreen으로 RNA를 재려면 cDNA를 먼저 따로 만든다.',
          cite: ['mf:appguide@Ch.6 p.84', 'mf:appguide@Ch.2 p.46', 'core:hku@p.3'],
        },
      ],
    },
    {
      type: 'p',
      text: 'EvaGreen으로도 정밀한 결과를 낸 논문이 있다. Miotke 등은 60 bp와 66 bp 산물을 한 well에서 네 무리로 나눴다. 또 allele마다 길이가 다른 꼬리를 단 primer로 BRAF V600E 변이 비율을 쟀는데, probe assay와 거의 같았다(HT29 세포주 25.38% 대 25.68%). Plotka 등은 E. coli의 plasmid 유전자(bla, 69 bp)와 염색체 유전자(dxs, 160 bp)를 길이로 나눠 plasmid copy 수를 쟀다. 긴 산물일수록 dye가 많이 붙어 droplet이 밝기 때문이다.',
      cite: ['paper:miotke2014@Results, Copy Number Determination; Fig 3B', 'paper:miotke2014@Table 2', 'paper:plotka2017@Table 1B; Fig 2A–B', 'mf:appguide@Ch.2 p.44'],
    },
    {
      type: 'p',
      text: 'Probe supermix는 dUTP가 든 것과 없는 것(No dUTP) 두 가지다. dUTP가 든 ddPCR Supermix for Probes를 쓰면 heat-labile UNG를 20 µL당 0.05 U 따로 넣고, droplet을 만들어 밀봉한 뒤 cycling 앞에 37 °C 30분 단계를 더해 이전 증폭산물 오염을 없앨 수 있다. UNG는 dUTP로 만든 산물만 없애고 시료에서 온 주형은 건드리지 않는다. No dUTP 제품은 희귀 표적 DNA와 NGS 라이브러리용으로 최적화됐다.',
      cite: ['mf:appguide@Ch.10 pp.113–114', 'mf:appguide@Ch.8 p.101'],
    },
    {
      type: 'callout',
      kind: 'warn',
      title: '화학을 바꾸면 같이 바꿀 것',
      text: 'droplet 생성 오일과 빈 칸용 buffer control은 Probe용과 EvaGreen용이 따로 있다. QX Manager의 Plate Information에서도 실제로 쓴 supermix를 고른다. 이 선택은 판독한 뒤에는 바꿀 수 없다. troubleshooting guide(TS)에는 supermix를 잘못 골라 농도가 튀고 threshold이 어긋난 사례가 있다.',
      cite: ['mf:dg-revc@Table 1.2 p.3', 'mf:appguide@Appendix A p.126', 'mf:qxm@p.58', 'mf:qxm@p.206', 'lab:TS@3-7'],
    },
    {
      type: 'callout',
      kind: 'tip',
      title: '한 연구 안에서는 supermix를 바꾸지 않는다',
      text: 'Košir 등이 droplet 부피를 직접 재 보니, 같은 장비에서도 EvaGreen Supermix는 0.778 nL, Supermix for Probes (No dUTP)는 0.715 nL였다. 분석 프로그램은 미리 정한 droplet 부피 하나로 농도를 계산한다(이 논문의 QuantaSoft는 0.85 nL). 그래서 화학이 다른 결과끼리 절대 농도를 그대로 맞대지 않는다.',
      cite: ['paper:kosir2017@Table 1; Fig 2', 'paper:kosir2017@Introduction'],
    },

    // ── 3. primer·probe 설계와 농도
    { type: 'h', text: 'primer·probe 설계와 농도', id: 'assay' },
    {
      type: 'p',
      text: 'qPCR 설계 규칙이 Probe와 EvaGreen 모두에 그대로 적용된다. ddPCR에서는 **산물을 짧게** 잡고, **양성과 음성이 멀리 떨어지게** 만드는 것이 목표다. 간격이 넓을수록 rain(양성과 음성 사이에 낀 droplet)이 줄어 판정이 쉬워진다.',
      cite: ['mf:appguide@Ch.2 p.11', 'paper:dmiqe2020@Assay design and optimization, p.1015'],
    },
    {
      type: 'table',
      caption: 'Bio-Rad 설계 기준',
      head: ['항목', '기준'],
      rows: [
        ['산물(amplicon) 길이', '60–200 bp (Tips 자료 50–200 bp)'],
        ['EvaGreen 산물 길이', '80–250 bp'],
        ['표적 영역 GC', '40–60%'],
        ['primer GC', '50–60% (Tips 자료 40–60%)'],
        ['primer Tm', '50–65 °C (Tips 자료 약 60 °C)'],
        ['primer 3′ 끝', '가능하면 G나 C로 끝낸다. 두 primer의 3′ 끝끼리 상보적이지 않게'],
        ['연속 염기', 'G나 C가 3개 넘게 잇지 않기'],
        ['probe 자리', '두 primer 사이, 겹치지 않게'],
        ['probe Tm', 'primer보다 3–10 °C 높게 (Tips 64–67 °C)'],
        ['probe 길이', '30 nt 미만. 필요한 Tm이 안 나오면 더 길게 하거나 Tm enhancer를 쓴다'],
        ['probe 염기', 'probe 서열에 C가 G보다 많게'],
        ['probe 5′ 끝', 'G 금지'],
        ['quencher', '비형광 quencher (BHQ 등)'],
      ],
      cite: ['mf:appguide@Ch.2 pp.11–13', 'mf:tips@p.1', 'mf:eg-insert@Table 1', 'paper:dmiqe2020@Assay design and optimization, p.1015'],
      note: '5′ 끝의 G는 probe가 잘린 뒤에도 형광을 줄인다. SNP 검출용으로 Tips 자료는 primer Tm 55 °C, probe Tm 56 °C를 따로 제시한다. dMIQE 2020은 150 bp 미만 산물이 바람직하다고 본다.',
    },
    {
      type: 'list',
      items: [
        { text: 'BLAST나 Primer-BLAST로 primer가 표적에만 맞는지 본다.', cite: ['mf:appguide@Ch.2 p.15'] },
        { text: 'primer 자리에 흔한 SNP가 없는지 본다. 세균이라면 균주 사이의 서열 차이도 같은 문제를 만든다.', cite: ['mf:appguide@Ch.2 p.15'] },
        { text: 'mfold로 산물의 2차 구조를 보고, annealing 온도에서 primer 자리가 풀려 있는지 확인한다.', cite: ['mf:appguide@Ch.2 p.15'] },
        { text: '비슷한 서열(유사유전자, 같은 유전자 집안)이 있으면 In-Silico PCR로 다른 산물이 나오지 않는지 본다.', cite: ['mf:appguide@Ch.4 p.60'] },
        { text: 'Primer3Plus를 쓴다면 2가 양이온 3.8, dNTP 0.8, 열역학 표와 염 보정은 SantaLucia 1998로 둔다.', cite: ['mf:appguide@Ch.2 p.14', 'mf:tips@p.1'] },
      ],
    },
    {
      type: 'table',
      caption: 'supermix별 시작 농도 (20 µL 반응)',
      head: ['supermix', 'primer', 'probe', '주형 상한'],
      rows: [
        ['ddPCR Supermix for Probes', '900 nM', '250 nM', '330 ng'],
        ['ddPCR Supermix for Probes (No dUTP)', '900 nM', '250 nM', '330 ng'],
        ['QX200 ddPCR EvaGreen Supermix', '각 100–250 nM', '없음', '100 ng'],
        ['One-Step RT-ddPCR Advanced Kit for Probes', '900 nM', '250 nM', 'RNA 100 fg–100 ng'],
      ],
      cite: ['lab:QG@2-1(3)', 'core:hku@p.3', 'mf:appguide@Ch.10 p.115', 'mf:eg-insert@Table 1', 'mf:appguide@Ch.2 p.18', 'mf:dg-revc@Sec 2.1 p.5', 'mf:onestep@Table 2 p.1'],
      note: '위 세 supermix(Probe 두 가지, EvaGreen)는 2x이고, 20 µL 반응에 10 µL를 넣어 최종 1x로 맞춘다. 1x가 아니면 droplet이 제대로 생기지 않고 정량도 틀린다. One-Step 키트는 supermix 5 µL에 RT와 DTT를 따로 넣으므로 이 규칙과 다르다. 조성은 아래 「유전자 발현과 RNA」의 One-Step 표를 따른다. Probe supermix의 주형 상한 330 ng은 국문 퀵가이드(QG)와 HKU 공용시설 문서의 값이다(Bio-Rad 제품 설명서 원문은 확인 필요).',
    },
    {
      type: 'callout',
      kind: 'lab',
      title: 'QG와 제조사 설명서가 다른 점',
      text: '국문 퀵가이드(QG)의 EvaGreen 표에는 forward primer가 100–250 nM, reverse primer가 100 nM으로 적혀 있다. EvaGreen 제품 설명서는 두 primer 모두 100–250 nM이다. 설명서대로 두 primer를 이 범위 안에서 정한다. 또 QG는 이미 쓰던 primer·probe의 최종 농도를 그대로 쓰라고 적었다. Probe 반응에 Bio-Rad는 primer 900 nM, probe 250 nM을 권하고, 이보다 적으면 droplet 수가 줄 수 있다고 한다. 새 assay는 Bio-Rad 농도에서 시작한다.',
      cite: ['lab:QG@2-1(3)', 'mf:eg-insert@Table 1', 'mf:appguide@Ch.10 p.115'],
    },
    {
      type: 'callout',
      kind: 'warn',
      title: 'qPCR 농도를 그대로 옮기지 않는다',
      text: 'Jones 등의 HIV assay에서는 qPCR 최적값이던 probe 500 nM이 ddPCR에서 가장 나빴다. 33,000 copies를 넣었는데 15,258 copies만 나왔고, 물 대조의 위양성도 가장 많았다. 125–250 nM에서는 물 대조의 위양성이 거의 사라졌다. troubleshooting guide(TS)도 양성·음성 분리가 나쁘면 probe를 250 nM으로 쓰라고 한다.',
      cite: ['paper:jones2014@Results 3.1; Fig 1c–e', 'lab:TS@3-18'],
    },
    {
      type: 'callout',
      kind: 'warn',
      title: 'EvaGreen은 primer 양이 곧 배경이다',
      text: 'EvaGreen 제품 설명서는 primer마다 100–250 nM을 쓰라고 한다. Applications Guide는 합친 농도로 75–250 nM, 가장 좋게는 100–200 nM을 권한다. 900 nM을 넣으면 음성 droplet까지 밝아진다. primer-dimer는 NTC에서 어두운 양성 droplet으로 보이고, annealing 온도가 낮을수록 늘어난다. 두 primer의 3′ 끝이 서로 붙지 않게 설계하고, plate마다 NTC를 넣는다. dimer가 표적보다 확실히 어두우면 threshold를 그 위에 두어 표적만 셀 수 있다. 표적이 아닌 산물이 계속 나오면 gradient로 온도를 다시 잡거나 primer를 다시 설계한다.',
      cite: ['mf:eg-insert@Table 1', 'mf:appguide@Ch.10 p.120', 'mf:appguide@Ch.2 p.12', 'mf:appguide@Ch.2 p.44', 'lab:TS@3-21'],
    },
    {
      type: 'p',
      text: 'annealing 온도는 **gradient PCR**로 정한다. 새 assay는 65–55 °C처럼 약 10 °C 폭으로 돌린다. 양성과 음성이 가장 멀리 떨어지고 rain이 가장 적은 온도를 고른다. 온도마다 농도가 예상대로인지도 함께 본다. duplex라면 두 assay가 모두 잘 되는 온도를 찾는다.',
      cite: ['mf:appguide@Ch.2 p.43', 'mf:appguide@Ch.4 p.63', 'mf:tips@p.1', 'lab:TS@1'],
    },
    {
      type: 'callout',
      kind: 'warn',
      title: 'T100으로 gradient를 돌릴 때',
      text: 'T100은 gradient 단계에 ramp rate를 넣을 수 없고, gradient 폭은 1–25 °C 안에서 정한다. Witte 등은 C1000 Touch로 gradient를 돌렸을 때 rain이 평소보다 강했고, 바꿀 수 없는 ramp rate를 원인으로 추정했다. 그래서 gradient로는 온도만 고른다. 고른 온도는 모든 단계에 ramp 2 °C/s를 넣은 보통 프로그램으로 한 번 더 확인한다.',
      cite: ['mf:t100@Ch.2 pp.8–9', 'paper:witte2016@Results; Fig 5a', 'lab:QG@3-2(1)'],
    },
    {
      type: 'callout',
      kind: 'lab',
      title: 'probe를 무엇에 녹이나',
      text: 'troubleshooting guide(TS)는 NTC 신호가 높을 때 probe를 TE 대신 증류수(DW)에 녹이고 −20 °C에 두라고 한다. Bio-Rad는 완충되지 않은 물에 녹여 4 °C에 오래 두면 probe가 저절로 분해된다고 한다. 그래서 10 mM Tris(pH 8.0–8.5)에 녹여 −20 °C에 두라고 권한다. −20 °C 보관은 두 자료가 같다. 녹이는 용액은 제조사 기준을 먼저 따르고, 바꾸려면 NTC로 비교한 뒤 정한다.',
      cite: ['lab:TS@3-22', 'mf:appguide@Ch.10 p.114'],
    },

    // ── 4. 주형 양과 희석
    { type: 'h', text: '주형 양과 희석 계획', id: 'input' },
    {
      type: 'p',
      text: '결론: 장비의 권장 dynamic range는 **20 µL 반응 하나에 표적 1–120,000 copies**다. 절대 정량에서는 최종 반응 농도가 **5,000 copies/µL(20 µL에 100,000 copies)를 넘지 않게** 맞춘다. 표적이 10 copies 미만이거나 120,000 copies를 넘는 양 끝에서는, 읽힌 droplet이 적을 때 오차 막대가 더 커진다.',
      cite: ['mf:appguide@Ch.2 p.16', 'mf:appguide@Ch.3 pp.49–50'],
    },
    {
      type: 'formula',
      expr: 'm = n × 1.096 × 10⁻²¹ g/bp  →  1 ng 속 genome 수 = 10⁻⁹ g ÷ m',
      vars: [
        { sym: 'm', text: 'genome 한 벌의 무게(g)' },
        { sym: 'n', text: 'genome 크기(bp)' },
      ],
      example: '사람 haploid genome(3.0 × 10⁹ bp)은 3.3 pg이다. 그래서 사람 DNA 400 ng에는 단일 copy 표적이 약 120,000 copies 있다. 세균은 genome이 작아서 같은 무게에 genome이 훨씬 많다. Listeria monocytogenes는 1 ng이 약 3.1 × 10⁵ genome이었다.',
      cite: ['mf:appguide@Ch.2 p.16', 'paper:witte2016@M&M DNA standard'],
    },
    {
      type: 'table',
      caption: '반응 하나(20 µL)에 든 표적 수에 따른 결과',
      head: ['반응당 표적', '설명서·논문에서 본 결과'],
      rows: [
        ['10 copies 미만', '오차 막대가 커지기 쉽다'],
        ['약 37 copies', '불확도 약 30%'],
        ['약 2,200–33,000 copies', '불확도가 가장 작았다 (4.6–6.0%)'],
        ['약 37,400 copies', 'Poisson 오차만 따질 때 신뢰구간이 가장 좁은 지점 (droplet당 약 1.6 copies, droplet 0.85 nL 가정)'],
        ['약 60,000 copies 넘음', '한 QX200 실험에서 포화 영향이 보였다'],
        ['최종 5,000 copies/µL 넘음', 'Bio-Rad가 넘기지 말라는 선'],
        ['모든 droplet 양성', '계산할 수 없다. 희석해 다시 한다'],
      ],
      cite: ['mf:appguide@Ch.3 pp.49–50', 'paper:pinheiro2012@Fig 3b', 'paper:lievens2016@Fig 7A', 'paper:dmiqe2020@Fig 4B, p.1021', 'mf:appguide@Ch.10 p.114'],
      note: '불확도 값은 Pinheiro 등이 같은 투입량을 반복 측정해 추정한 원액 농도의 relative expanded uncertainty다. 논문 값은 그 논문의 assay와 장비에서 얻은 것이다. 계획을 세울 때 눈금으로만 쓴다.',
    },
    {
      type: 'steps',
      items: [
        { title: '농도 재기', text: 'A260으로 DNA 농도를 잰다. A260은 조각난 DNA와 온전한 DNA를 구별하지 못하므로 추정값이다.', cite: ['mf:appguide@Ch.2 p.17'] },
        { title: 'copy 수로 바꾸기', text: '위 식으로 ng을 genome 수로 바꾸고 genome당 표적 copy 수를 곱한다. 16S rRNA 유전자처럼 genome에 여러 개 있는 표적은 그만큼 많아진다.', cite: ['mf:appguide@Ch.2 p.16', 'paper:huang2026@Results, Sensitivity of the 16S assay'] },
        { title: '넣을 양 정하기', text: '반응당 표적이 위 표의 가운데 구간에 오도록 주형 부피나 희석 배수를 정한다. 원액 농도를 거꾸로 계산할 수 있게 희석은 모두 적어 둔다.', cite: ['mf:appguide@Ch.3 p.48'] },
        { title: '모르면 희석 계열', text: '표적 수를 짐작할 수 없으면 예상 구간 위아래로 10배 희석 4단계를 돌린다. 그러면 그중 하나는 범위 안에 들어온다.', cite: ['mf:appguide@Ch.2 p.16'] },
        { title: '포화면 다시', text: '거의 모든 droplet이 양성이고 NTC가 정상이면 주형이 너무 많은 것이다. 희석해 다시 한다. Witte 등의 실험에서는 1.5 × 10⁶ copies를 넣자 11,220개 droplet이 모두 양성이었다.', cite: ['lab:TS@3-16', 'paper:witte2016@Fig 6'] },
        { title: '원래 농도로 되돌리기', text: '결과는 최종 반응의 copies/µL다. 시료 10 µL를 넣어 반응액 25 µL를 만들고 그중 20 µL를 로딩해 8 copies/µL가 나왔다면, 원래 시료는 8 × 25 ÷ 10 = 20 copies/µL다.', cite: ['mf:appguide@Ch.3 p.51'] },
      ],
    },
    {
      type: 'table',
      caption: '20 µL 반응당 DNA 무게 상한과 처음 시작량',
      head: ['조건', '값', '출처'],
      rows: [
        ['자르지 않은 사람 gDNA', '66 ng 이하', 'Bio-Rad, QG'],
        ['제한효소로 자른 DNA', '1 µg 이하 (문제 해결 장은 1,500 ng)', 'Bio-Rad'],
        ['Probe supermix 표', '330 ng까지', 'QG, HKU 공용시설'],
        ['EvaGreen 반응', '100 ng까지 (130 ng 넘으면 분리 나빠짐)', 'Bio-Rad'],
        ['처음 실험의 DNA 시작량 (상한 아님)', '약 5–10 ng', 'TS'],
        ['처음 실험의 RNA 시작량', 'qPCR Ct 약 30인 양', 'TS'],
      ],
      cite: ['mf:dg-revc@Sec 2.1 p.5', 'lab:QG@2-1(2)', 'mf:appguide@Ch.2 p.17', 'mf:appguide@Ch.10 p.116', 'lab:QG@2-1(3)', 'core:hku@p.3', 'mf:eg-insert@Table 1', 'mf:appguide@Ch.10 p.120', 'lab:TS@3-20', 'mf:appguide@Ch.5 p.68', 'mf:appguide@Ch.3 p.49', 'mf:appguide@Ch.5 p.76'],
      note: '66 ng은 사람 gDNA로 정한 값이다. 무게 상한과 copy 수 상한은 따로 지킨다. 사람 gDNA 1 µg은 약 300,000 haploid genome이라, 단일 copy 표적이면 20 µL에 약 15,000 copies/µL가 되어 권장 상한 5,000 copies/µL를 넘는다. 자른 DNA 1 µg은 응용 가이드가 well 하나에 넣을 수 있다고 한 무게다. 같은 쪽에서 copy 수는 well당 5,000–6,000 copies/µL를 권장 상한으로 두고, 사람 DNA로 25,000분의 1보다 낮은 비율을 찾으려면 같은 시료를 여러 well에 나눠 돌리라고 한다. 그래서 아래 희귀 변이 표도 1.0 µg을 well 4개로 나눈다. 세균 gDNA의 무게 상한은 읽은 Bio-Rad 자료에 따로 없다(확인 필요). 같은 무게라도 세균은 genome 수가 훨씬 많으니 copy 수 상한도 함께 확인한다.',
    },
    {
      type: 'formula',
      expr: 'genome 하나의 질량 m = n × 1.096 × 10⁻²¹ g/bp      ng당 genome 수 = 10⁻⁹ g ÷ m',
      vars: [
        { sym: 'n', text: 'haploid genome 크기 (bp)' },
        { sym: 'm', text: 'genome 하나의 질량 (g)' },
      ],
      example: '사람(3.0 × 10⁹ bp)은 m = 3.3 pg라 1 ng에 약 300 genome이다. 식물이나 세균 시료는 자기 genome 크기로 다시 계산한다. host DNA가 많은 시료(식물 조직, 토양 속 뿌리)는 전체 DNA 무게가 상한에 먼저 걸릴 수 있으므로, 표적 copy 수와 DNA 무게를 둘 다 계산해 낮은 쪽에 맞춘다.',
      cite: ['mf:appguide@Ch.2 p.16', 'mf:appguide@Ch.2 p.17', 'mf:appguide@Ch.3 p.49'],
    },
    {
      type: 'callout',
      kind: 'warn',
      title: '반응액에 들어가면 안 되는 것',
      text: '정제 column의 섬유나 bead 같은 입자는 카트리지의 미세 통로를 막는다. 시료를 10,000 × g에서 1분 돌려 위의 맑은 액만 쓴다. bead로 정제한 시료는 특히 조심한다. 시료를 60 °C 넘게 데워 손상시키지 않는다.',
      cite: ['mf:appguide@Ch.10 p.115', 'core:hku@p.3', 'mf:appguide@Ch.2 p.15'],
    },

    // ── 5. 제한효소
    { type: 'h', text: '제한효소 처리: 언제, 어떻게', id: 'digest' },
    {
      type: 'p',
      text: '결론: **gDNA로 절대 정량이나 CNV를 할 때는 기본으로 자른다.** 자르지 않은 DNA가 3 ng/µL(20 µL에 60 ng)를 넘으면 특히 필요하다. 자르면 이어 붙은 copy가 서로 다른 droplet으로 흩어지고, 반응액 점도가 낮아지고, primer가 표적에 잘 닿는다. cDNA는 자를 필요가 없다. 이미 조각난 DNA(FFPE 등)는 안 잘라도 될 수 있지만 assay에 따라 다르다. dMIQE 2020은 조각난 DNA를 또 자르면 신호가 줄 수 있다고 경고한다.',
      cite: ['mf:appguide@Ch.2 p.17', 'mf:appguide@Ch.4 p.61', 'mf:eg-insert@p.2 DNA Digestion', 'paper:dmiqe2020@Template, pp.1016–1019'],
    },
    {
      type: 'list',
      items: [
        { text: '**표적과 기준 산물 안을 자르지 않는** 효소를 고른다. RestrictionMapper 같은 도구로 자르는 자리를 확인한다.', cite: ['mf:appguide@Ch.2 p.16', 'mf:appguide@Ch.4 p.62'] },
        { text: '**methylation에 둔감한** 효소를 고른다. 그래야 methylation 때문에 덜 잘리는 일을 피한다.', cite: ['mf:appguide@Ch.2 p.16'] },
        { text: '4염기 인식 효소와 high-fidelity 효소가 무난하다. 반응 안에서 잘 된 효소로 HaeIII, MseI, AluI, HindIII, CviQI가 나온다.', cite: ['mf:eg-insert@p.2 DNA Digestion', 'mf:appguide@Ch.4 Tables 4.2–4.3 p.63'] },
        { text: '염이 많은 buffer(NEBuffer 3, 3.1)는 피한다. 효소 buffer가 반응의 염 농도를 바꿀 수 있다.', cite: ['mf:appguide@Ch.4 p.62', 'mf:appguide@Ch.2 p.16'] },
        { text: '조각 크기는 대부분 5 kb 이하면 되지만, 500 bp 미만이어야 하는 assay도 있다.', cite: ['mf:appguide@Ch.4 p.62'] },
      ],
    },
    {
      type: 'table',
      caption: '두 가지 처리 방법',
      head: ['', '반응 안에서 자르기', '미리 자르기'],
      rows: [
        ['효소 양', '20 µL 반응당 2–5 U', 'DNA 1 µg당 5–10 U (gDNA 10–20 U)'],
        ['넣는 법', '제조사 희석액으로 묽혀 1 µL', '효소 온도에서 1시간 반응'],
        ['뒤처리', '없음', '정제 불필요, 열 불활성화는 선택(65 °C 이하)'],
        ['반응에 넣을 때', '—', '10배 이상 희석 (1x digest는 20 µL당 2 µL 이하)'],
      ],
      cite: ['mf:eg-insert@p.2 Digestion in ddPCR Reaction', 'mf:eg-insert@p.2 Digestion Prior to ddPCR', 'mf:appguide@Ch.4 p.62', 'lab:QG@2-1(3)'],
      note: '미리 잘랐으면 반응액에 효소를 또 넣지 않는다. 자른 DNA는 −20 °C 이하에 둔다. 국문 퀵가이드(QG)는 효소별 insert sheet 조건을 따르라고 한다.',
    },
    {
      type: 'callout',
      kind: 'warn',
      title: '자른 뒤 양성이 하나도 없으면',
      text: '효소가 표적 안을 잘랐을 수 있다. 다른 효소로 자른 DNA와 자르지 않은 DNA를 같이 돌려 비교한다. troubleshooting guide(TS)에도 맞지 않는 효소를 써서 실패한 희귀 변이 plate 사례가 있다.',
      cite: ['mf:appguide@Ch.10 p.115', 'lab:TS@3-8'],
    },

    // ── 6. 절대 정량
    { type: 'h', text: '절대 정량: 세균 유전자, plasmid', id: 'abs' },
    {
      type: 'p',
      text: '절대 정량(absolute quantification, ABS)은 표준곡선 없이 반응 1 µL에 든 표적 copy 수를 낸다. 모든 ddPCR 실험의 바탕이다. QX Manager에서는 실험 종류를 DQ(Direct quantification)로 둔다. 예전 QuantaSoft에서는\u00a0ABS라고 불렀다.',
      cite: ['mf:appguide@Ch.3 pp.48–49', 'mf:qxm@Table 14 p.64'],
    },
    {
      type: 'list',
      items: [
        { text: 'gDNA는 표적을 자르지 않는 효소로 처리한다. 자른 DNA는 진하게 두어 반응액에서 차지하는 부피를 작게 한다.', cite: ['mf:appguide@Ch.3 p.48'] },
        { text: '최종 농도가 5,000 copies/µL를 넘지 않게 희석한다. 새 assay는 온도 gradient로 먼저 최적화한다.', cite: ['mf:appguide@Ch.3 p.49'] },
        { text: '**copies는 세포 수가 아니다.** Huang 등이 쓴 S. aureus gDNA는 genome당 16S rRNA 유전자가 6 copy였다. 세포 수에 가깝게 바꾸려면 genome당 copy 수로 나눈다.', cite: ['paper:huang2026@Results, Sensitivity of the 16S assay'] },
        { text: 'QX Manager 값은 반응액 기준이다. 시료 1 mL당이나 1 g당 값으로 바꾸려면 주형 부피, 용출 부피, 추출에 쓴 양을 거꾸로 계산해야 한다. 이 식을 실험 전에 노트에 적어 둔다.', cite: ['mf:appguide@Ch.3 p.51', 'paper:hayden2013@M&M ddPCR', 'paper:dmiqe2020@p.1022'] },
      ],
    },
    {
      type: 'callout',
      kind: 'warn',
      title: '원형 plasmid는 적게 센다',
      text: 'plasmid를 표준이나 양성 대조로 쓸 때는 먼저 선형화(linearization)한다. Dong 등의 QX100 실험에서 자르지 않은 plasmid는 1.08 × 10⁸ copies/µL로, 자른 plasmid(2.34 × 10⁸)의 절반도 안 나왔다. 양성과 음성 사이에 번진 droplet도 자른 뒤 크게 줄었다. 자르는 효소는 산물 안을 자르지 않아야 한다.',
      cite: ['paper:dong2015@Table 1; Fig 3c–d', 'mf:appguide@Ch.10 p.119', 'paper:dmiqe2020@Template, pp.1016–1019'],
    },
    {
      type: 'callout',
      kind: 'tip',
      title: 'plasmid copy 수는 비율로, 추출법은 고정해서',
      text: 'plasmid에 하나뿐인 유전자와 염색체에 하나뿐인 유전자를 함께 재서 나눈다. 표준곡선은 필요 없다. 다만 DNA 추출법이 답을 바꾼다. Plotka 등은 같은 E. coli 균주에서 column 추출로 20.5, bead-beating으로 7.3 copies/염색체를 얻었다. 저자들은 column이 염색체 DNA는 약 46.5%, plasmid DNA는 약 87.4% 회수한 것이 원인일 수 있다고 보았다. 배양 시기와 배지도 값을 바꿨다(LB 대수기 6.9, 정지기 14.5, qPCR 측정). 비교할 시료끼리는 추출법, 배지, OD를 맞춘다.',
      cite: ['paper:plotka2017@Fig 1D', 'paper:plotka2017@Fig 4', 'paper:plotka2017@Table 3'],
    },

    // ── 7. 희귀 변이
    { type: 'h', text: '희귀 변이·대립유전자 검출', id: 'rare' },
    {
      type: 'p',
      text: '희귀 변이 검출(rare mutation detection, RMD)은 **primer 1쌍과 서로 경쟁하는 probe 2개**로 한다. 변이형 probe와 야생형 probe에 다른 색을 단다. 검출 한계는 주로 **분석한 배경(야생형) 분자 수**가 정하고, assay의 위양성률도 영향을 준다.',
      cite: ['mf:appguide@Ch.5 p.68', 'mf:appguide@Ch.5 p.71', 'paper:milbury2014@Sec 4.2.1', 'paper:milbury2014@Sec 4.1.1'],
    },
    {
      type: 'list',
      items: [
        { text: 'primer Tm은 약 60 °C로, 두 primer 차이는 2 °C 안에 둔다.', cite: ['mf:appguide@Ch.5 p.66'] },
        { text: 'probe Tm은 primer보다 3–10 °C 높게 한다. 변이 염기는 probe 가운데쯤에 둔다. LNA 같은 Tm 강화제를 쓰면 probe를 짧게 만들 수 있다.', cite: ['mf:appguide@Ch.5 p.66', 'mf:appguide@Ch.2 p.13'] },
        { text: '자르지 않은 사람 gDNA는 20 µL에 66 ng(약 20,000 genome)을 넘으면 정확도가 떨어진다. 제한효소로 자르면 1 µg을 넘겨도 정량에 영향이 없었다.', cite: ['mf:appguide@Ch.5 p.66'] },
        { text: '반응을 섞을 때는 vortex나 plate 원심 대신 전체 부피로 10–12번 피펫팅한다. 실링 필름을 뗄 때 DNA가 튀어 옆 칸을 오염시킬 수 있다.', cite: ['mf:appguide@Ch.5 p.76'] },
      ],
    },
    {
      type: 'table',
      caption: '찾고 싶은 비율별로 필요한 사람 DNA 양 (위양성 0 가정)',
      head: ['검출 한계', '분석할 copy 수', 'DNA 양', 'well 수'],
      rows: [
        ['1/1,000', '3,000', '0.010 µg', '1'],
        ['1/10,000', '30,000', '0.10 µg', '1'],
        ['1/25,000', '75,000', '0.25 µg', '1'],
        ['1/100,000', '300,000', '1.0 µg', '4'],
      ],
      cite: ['mf:appguide@Ch.5 Table 5.1 p.72', 'mf:appguide@Ch.5 p.71', 'paper:milbury2014@Sec 4.4'],
      note: '검출 한계가 N개 중 1개라면 배경 분자를 3N개 분석한다는 계산이다. 실제 assay는 위양성이 있어 더 많이 필요하다. Milbury 등이 본 assay들은 위양성 수준이 서로 크게 달랐다. 1.0 µg은 well 4개를 합친 양이다.',
    },
    {
      type: 'steps',
      items: [
        { title: '온도 gradient', text: '자른 야생형 DNA만 넣은 줄(2,000–5,000 copies/µL)과, 같은 야생형에 변이형 50–200 copies/µL를 섞은 줄을 함께 gradient로 돌린다.', cite: ['mf:appguide@Ch.5 p.68'] },
        { title: '온도 고르기', text: '야생형만 든 칸에 위양성이 없고, 두 무리가 가장 멀리 떨어지고, probe 교차 반응이 적은 온도를 고른다. 그 온도에서 농도가 예상대로인지도 본다.', cite: ['mf:appguide@Ch.5 p.68'] },
        { title: '2D plot 확인', text: '야생형만 든 칸의 2D plot에서 이중 양성 쪽으로 튀는 droplet(spray)이 없어야 한다. 이 대조 칸에는 시료 중 가장 많은 양과 같은 DNA를 넣는다.', cite: ['mf:appguide@Ch.5 p.69'] },
        { title: '농도 계열', text: '온도를 정한 뒤 야생형 DNA 양을 단계별로 바꾸고 변이형을 조금씩 섞어(spike-in) 돌린다. 야생형이 많아져도 변이형을 따로 가려내는지 본다.', cite: ['mf:appguide@Ch.5 p.68'] },
      ],
    },
    {
      type: 'callout',
      kind: 'why',
      title: '이 표대로 넣으면 검출 한계 근처에서 약 42%를 놓친다',
      text: '위 표는 변이 분자가 **평균** 3개 들어가도록 잡은 양이다. 실제로 들어가는 수는 Poisson 분포를 따라 0개, 1개, 2개일 수도 있다. 평균이 3일 때 2개 이하가 들어갈 확률은 약 42%다. 그런데 아래의 판정 규칙은 양성 droplet 3개 이상을 요구한다. 그래서 표의 양을 넣고 이 규칙으로 판정하면, 넣은 표적이 모두 읽힌다고 해도 검출 한계 비율의 변이를 약 42% 놓친다. 놓치는 비율을 5% 아래로 줄이려면 같은 규칙에서 실제로 읽힌 droplet 안에 평균 약 6.3개가 있어야 한다. 표의 계산은 넣은 표적이 모두 분석된다고 가정하지만, 실제로는 droplet 일부만 읽히고(약 20,000개 중 보통 12,000–16,000개) 증폭되지 않는 DNA도 있다. 그래서 DNA를 표의 2배보다 넉넉히 넣거나 well을 더 합친다.',
      cite: ['mf:appguide@Ch.5 Table 5.1 p.72', 'mf:appguide@Ch.5 p.75', 'paper:milbury2014@Sec 4.2.1; Table 6', 'mf:appguide@Ch.3 p.50', 'mf:appguide@Ch.5 p.76'],
    },
    {
      type: 'callout',
      kind: 'warn',
      title: '양성 droplet 1–2개로 "검출"이라 하지 않는다',
      text: '음성 대조 한 칸의 양성이 0개였다면, 시료를 양성으로 부를 때 **실제로 관측한** 양성 droplet을 3개 이상 요구한다. 음성 대조로 plate 하나를 다 채워 0개였다면 1개로 부르는 방법도 있지만, 취급이나 오염을 통제하기 어려워 Bio-Rad는 보통 권하지 않는다. 여러 칸에 나눠 돌렸다면 양성 수를 합치고, 음성 대조도 비슷한 수의 칸을 돌린다. 이 기준은 NTC도 0개라는 전제다. NTC에 양성이 있으면 그 위양성률을 따져서 판정한다.',
      cite: ['mf:appguide@Ch.5 p.75'],
    },

    // ── 8. CNV
    { type: 'h', text: '복제수 변이(CNV)', id: 'cnv' },
    {
      type: 'p',
      text: '복제수 변이(copy number variation, CNV)는 표적과 기준(reference) 유전자를 **한 well에서 duplex로** 재서 비율로 구한다. 기준 유전자는 copy 수가 변하지 않아야 하고, 넓은 온도 범위에서 잘 증폭돼야 한다. 사람 시료에서는 RPP30이 예로 나온다.',
      cite: ['mf:appguide@Ch.4 pp.59–60'],
    },
    {
      type: 'formula',
      expr: 'CN = (A ÷ B) × N_B',
      vars: [
        { sym: 'A', text: '표적 농도 (copies/µL)' },
        { sym: 'B', text: '기준 유전자 농도 (copies/µL)' },
        { sym: 'N_B', text: 'genome당 기준 유전자 copy 수. 사람은 diploid genome 기준으로 보통 2 (RPP30 등)' },
      ],
      example: 'Plotka 등의 E. coli 결과: plasmid 유전자 bla 242 copies/µL, 염색체 유전자 dxs 12 copies/µL. dxs는 염색체당 1 copy이므로 242 ÷ 12 × 1 ≈ 20 copies/염색체다. 사람 예(숫자는 설명용): 표적 330, RPP30 220 copies/µL면 330 ÷ 220 × 2 = 3.0이다. 정수로 부를지는 6장의 신뢰구간 설명을 따른다.',
      cite: ['mf:appguide@Ch.4 p.59', 'mf:appguide@Ch.4 pp.59–60', 'paper:plotka2017@Results, Single colour multiplex ddPCR'],
    },
    {
      type: 'list',
      items: [
        { text: '**gDNA는 꼭 자른다.** 한 DNA 조각에 이어 붙은 copy(tandem copy)는 한 droplet에 같이 들어가 하나로 세어진다. 자르면 각 copy가 따로 나뉜다.', cite: ['mf:appguide@Ch.4 p.61', 'paper:whale2016@Sec 1.2; Sec 4.1', 'paper:hindson2011@Results and Discussion, CNV'] },
        { text: '**산물 길이를 비슷하게 맞춘다.** 조각난 시료(FFPE 등)에서 특히 중요하다. 한쪽 자리가 덜 남아 있으면 비율이 정수에서 벗어난다.', cite: ['mf:appguide@Ch.4 p.60'] },
        { text: '**넣는 양**: 사람 gDNA라면 droplet당 기준 copy가 약 0.2–1.0개 되도록 well에 10–66 ng을 넣는다. 표적 copy가 10을 넘으면 15 ng 미만으로 줄인다.', cite: ['mf:appguide@Ch.4 p.64'] },
        { text: '**QX Manager에서 실험 종류를 CNV로 두고** 기준 copy 수(Reference Copies)를 지정한다. 기본값 2는 diploid당 2 copy다. 기준 assay의 Target Type은 Reference로 둔다.', cite: ['mf:appguide@Ch.4 p.61', 'mf:qxm@Table 30 p.121', 'mf:qxm@p.149', 'mf:qxm@p.206'] },
      ],
    },
    {
      type: 'callout',
      kind: 'why',
      title: '왜 한 well에서 재나',
      text: '표적과 기준이 같은 droplet을 나눠 쓰므로 droplet 부피 오차가 비율에서 상쇄된다. Pinheiro 등은 duplex 비율의 불확도를 2.8%까지 낮췄다. Košir 등도 droplet 부피 가정을 바꿔도 비율은 그대로였다고 보고했다.',
      cite: ['paper:pinheiro2012@Table 1', 'paper:kosir2017@Results, GM%'],
    },

    // ── 9. RNA
    { type: 'h', text: '유전자 발현과 RNA', id: 'rna' },
    {
      type: 'p',
      text: 'RNA는 cDNA로 바꿔야 PCR이 된다. 방법은 둘이다. **One-step**은 역전사(RT)와 PCR을 한 반응에서 하므로 옮기는 단계가 없어 오염 위험이 적다. **Two-step**은 cDNA를 먼저 만들어 한 RNA에서 여러 유전자를 잴 수 있다.',
      cite: ['mf:appguide@Ch.6 p.83'],
    },
    {
      type: 'table',
      caption: 'One-step과 two-step 비교',
      head: ['', 'One-step RT-ddPCR', 'Two-step (cDNA)'],
      rows: [
        ['시약', 'One-Step RT-ddPCR Advanced Kit for Probes', 'cDNA 합성 키트 + Probe 또는 EvaGreen supermix'],
        ['넣는 것', 'RNA를 바로 droplet에 나눔', 'RNA 환산 약 0.2 ng/µL cDNA를 5 µL'],
        ['RT 온도', '42–50 °C 60분 (키트 설명서). Guide는 55–60 °C', 'cDNA 키트 설명서대로'],
        ['장점', '오염 위험이 적다', '한 RNA로 여러 유전자'],
        ['주의', '멀티플렉스와 priming 선택이 제한된다', '분해된 RNA면 RT 반응액을 10 µL까지'],
      ],
      cite: ['mf:appguide@Ch.6 pp.83–85', 'mf:appguide@Ch.2 p.46', 'mf:onestep@Table 3 p.2'],
      note: 'RNA는 0.1x TE에 100 ng/µL로 −80 °C에 보관하라고 한다. RT 온도는 Guide와 키트 설명서가 다르다. 실제로는 아래 키트 설명서 값을 따른다.',
    },
    {
      type: 'table',
      caption: 'One-Step RT-ddPCR Advanced Kit for Probes 반응 조성 (20 µL 기준)',
      head: ['성분', '부피', '최종 농도'],
      rows: [
        ['Supermix', '5 µL', '1x'],
        ['Reverse transcriptase', '2 µL', '20 U/µL'],
        ['300 mM DTT', '1 µL', '15 mM'],
        ['표적 primer·probe', '필요한 만큼', '900 nM / 250 nM'],
        ['RNase·DNase 없는 물', '필요한 만큼', '—'],
        ['total RNA', '필요한 만큼', '반응당 100 fg–100 ng'],
      ],
      cite: ['mf:onestep@Table 2 p.1', 'mf:onestep@Recommendations p.1', 'mf:onestep@Reaction Setup pp.1–2', 'mf:oil-probes@p.1'],
      note: '모든 성분을 얼음에서 30분 녹이고 얼음 위에서 섞는다. 시료는 마지막에 넣는다. droplet을 만들기 전 실온에 두는 시간은 10분을 넘기지 않는다. 오일은 Droplet Generation Oil for Probes를 쓴다. 22 µL로 만들라는 각주는 자동 droplet 생성기용이다.',
    },
    {
      type: 'table',
      caption: 'One-Step RT-ddPCR PCR 프로그램 (키트 설명서 Ver B)',
      head: ['단계', '온도', '시간', '횟수'],
      rows: [
        ['역전사', '42–50 °C', '60분', '1'],
        ['효소 활성화', '95 °C', '10분', '1'],
        ['변성', '95 °C', '30초', '40'],
        ['결합·연장', '55–65 °C', '1분', '40'],
        ['효소 비활성화', '98 °C', '10분', '1'],
        ['보관', '4 °C', '30분', '1'],
      ],
      cite: ['mf:onestep@Table 3 p.2', 'mf:oil-probes@p.1', 'mf:t100-guide@p.10'],
      note: 'ramp rate는 약 2 °C/s로 맞춘다. 마지막 4 °C 30분을 빼고 단계 시간만 더해도 약 2시간 20분이다(온도를 바꾸는 시간 제외). 이전 판(Ver C)은 마지막 4 °C를 계속 유지(선택)로 적었다. 설명서의 뚜껑 105 °C, 부피 40 µL 각주는 C1000 Touch와 PTC Tempo 기준이다. T100에서는 GOTO X에 39를 넣어 40 cycle을 만든다.',
    },
    {
      type: 'list',
      items: [
        { text: 'cDNA는 제한효소 처리가 필요 없다.', cite: ['mf:appguide@Ch.2 p.17'] },
        { text: '**No-RT 대조군**을 둔다. RT 효소를 뺀 반응에서 신호가 나오면 남은 gDNA 같은 DNA 오염을 의심한다.', cite: ['mf:appguide@Ch.2 p.46', 'paper:dmiqe2020@Reverse transcription, p.1025'] },
        { text: '처음 넣을 RNA 양은 real-time PCR에서 Ct 약 30이 나오는 양으로 하라고 troubleshooting guide(TS)가 적었다.', cite: ['lab:TS@3-20'] },
        { text: '발현 비율은 FAM 표적과 HEX/VIC 기준을 duplex로 돌려 QX Manager의 Ratio로 본다(실험 종류 GEX). ddPCR에서도 기준 유전자 정규화는 권장된다.', cite: ['mf:appguide@Ch.6 p.85', 'mf:qxm@Table 14 p.64', 'mf:qxm@p.102', 'paper:taylor2017@Discussion'] },
        { text: 'Taylor 등은 표적이 적거나(qPCR Cq 29 이상) 시료마다 오염 정도가 다를 때 ddPCR이 더 재현성 있다고 결론냈다. 표적이 많고 시료가 깨끗하면 qPCR로도 비슷한 결과가 나온다.', cite: ['paper:taylor2017@Abstract; Discussion'] },
      ],
    },
    {
      type: 'callout',
      kind: 'warn',
      title: 'cDNA 부피는 시료마다 같게',
      text: 'RT 반응액 자체가 PCR을 방해한다. Taylor 등은 20 µL 반응에 RT 반응액을 5 µL 넣자 qPCR 효율이 67.1%로 떨어졌다. ddPCR 농도는 거의 그대로였지만 양성과 음성 사이 droplet(rain)이 늘었다. 그래서 시료마다 넣는 cDNA 부피를 같게 하고, 되도록 적게 넣는다.',
      cite: ['paper:taylor2017@Fig 2'],
    },

    // ── 10. 멀티플렉스
    { type: 'h', text: '멀티플렉스: 한 well에 여러 표적', id: 'multiplex' },
    {
      type: 'p',
      text: 'QX200은 두 채널을 읽는다. 채널 1은 FAM(또는 EvaGreen), 채널 2는 HEX나 VIC다. 그래서 기본은 색마다 표적 하나씩, **두 표적을 재는 duplex**다. 밝기나 두 색의 비율로 표적을 더 나누는 방법은 아래에 있다.',
      cite: ['mf:appguide@Ch.2 p.13', 'mf:reader@Sec 1.3 p.4'],
    },
    {
      type: 'table',
      caption: 'duplex의 세 가지 꼴',
      head: ['꼴', '구성', '2D plot 모양', '예'],
      rows: [
        ['비경쟁(non-competing)', 'primer 2쌍 + probe 2개', '네 무리가 사각형', 'CNV 표적 + 기준'],
        ['경쟁(competing)', 'primer 1쌍 + 같은 자리 probe 2개', '이중 양성 무리가 호(arc) 모양', 'SNP, 희귀 변이'],
        ['drop-off(hybrid)', 'primer 1쌍 + 다른 자리 probe 2개', '무리가 세 개', '—'],
      ],
      cite: ['paper:whale2016@Sec 2; Table 1; Fig 1'],
      note: '내 assay가 어느 꼴인지 알아야 2D plot의 무리를 바르게 나눌 수 있다.',
    },
    {
      type: 'steps',
      items: [
        { title: '따로 먼저', text: '두 assay를 처음 합칠 때는 같은 시료로 각각 singleplex를 먼저 돌려 서로 방해하지 않는지 본다.', cite: ['mf:appguide@Ch.10 p.118'] },
        { title: '공통 온도', text: 'gradient로 두 assay가 모두 잘 되는 annealing 온도를 찾는다.', cite: ['mf:appguide@Ch.2 p.43'] },
        { title: '검증용 시료', text: 'SNV duplex라면 야생형만, 변이형만 든 시료를 droplet의 약 절반이 양성인 농도(λ 약 0.7)로 duplex와 singleplex 모두에서 돌린다. 둘을 50:50으로 섞되 섞은 뒤에도 각 표적이 λ 약 0.7이 되게 만든 시료는 duplex로 돌린다. 그다음 λ 0.05 미만(섞은 시료는 각 0.025 미만)으로 묽혀 낮은 농도에서도 본다.', cite: ['paper:whale2016@Sec 4.5; Table 2'] },
        { title: '2D로 분석', text: 'duplex는 2D plot에서 threshold를 잡는다. 1D만 보면 교차 반응(cross-reactivity)이나 경쟁이 있어도 알아채지 못한다.', cite: ['mf:appguide@Ch.2 pp.21–22', 'lab:TS@2', 'lab:TS@3-19'] },
        { title: '채널 색 확인', text: 'QX Manager의 Well Information에서 target마다 Signal Ch1(FAM 또는 EvaGreen)과 Ch2(HEX 또는 VIC)를 실제 probe 색에 맞추고, 쓰지 않는 채널은 None으로 둔다. 예전 QuantaSoft 때의 TS 사례에서는 run에서 dye set을 잘못 골라 음성 아래에 띠가 하나 더 생겼고, 다시 실험해야 했다.', cite: ['mf:qxm@Table 17 p.70', 'lab:TS@3-9'] },
      ],
    },
    {
      type: 'callout',
      kind: 'warn',
      title: '무리가 기울거나 처지면',
      text: '단일 양성 무리가 다른 채널 쪽으로 기울면(lean) probe 교차 결합이나 형광 번짐(bleed-through)이다. 이중 양성 무리가 한쪽으로 처지면 한 산물이 다른 산물을 이기고 있다는 뜻이다. singleplex와 duplex 대조를 비교해 원인을 가린다.',
      cite: ['paper:whale2016@Sec 4.2–4.3; Fig 3', 'paper:dmiqe2020@Multiplex assays, p.1016'],
    },
    {
      type: 'p',
      text: '표적 세 개 이상도 가능하지만 최적화가 많이 든다. 한 색 probe의 농도를 달리해 밝기로 나누는 방법(amplitude multiplex)과, 한 표적의 probe를 두 색에 나눠 다는 방법(ratio-based)이 있다. QX Manager도 amplitude multiplex를 well당 4개 표적까지 지원하지만, 이때는 threshold를 자동으로 정해 주지 않는다. 응용 가이드는 한 채널에 assay 두 개를 넣을 때 한 assay의 농도를 표준 1x의 절반이나 두 배로 바꾸는 것을 출발점으로 든다. 같은 쪽의 희석 예에서는 assay를 1/4까지 묽혀도 밝기로 무리가 나뉘었다.',
      cite: ['paper:whale2016@Sec 3.1–3.3; Fig 2', 'mf:appguide@Ch.2 pp.35–36', 'mf:appguide@Ch.9 p.108; Fig 9.5', 'mf:qxm@Table 15 p.68', 'mf:qxm@p.207'],
    },
    {
      type: 'table',
      caption: 'QX Manager에서 표적 3–4개를 나누는 방식',
      head: ['방식', '채널 1', '채널 2', '표적 수', '분석'],
      rows: [
        ['Amplitude multiplex', 'FAM Hi, FAM Lo (또는 EvaGreen Hi, Lo)', 'HEX Hi, HEX Lo (또는 VIC)', '최대 4', '자동 threshold 없음. 2D에서 직접 나눔'],
        ['Probe mix triplex', 'FAM 표적 1', 'HEX/VIC 표적 1', '3 (셋째는 두 색 모두)', '직선 threshold 없음. 2D cluster 도구'],
      ],
      cite: ['mf:qxm@Table 15 p.68', 'mf:qxm@Table 17 p.70', 'mf:qxm@p.207', 'mf:qxm@p.210', 'mf:appguide@Ch.9 p.108'],
      note: '채널마다 free dye equivalents가 750 nM을 넘지 않게 한다. QX Manager 설명서에는 Hi와 Lo를 만드는 농도가 없다. 응용 가이드의 출발점(assay 농도를 1x의 절반이나 두 배로)에서 시작한다. 새 조합은 표적마다 singleplex와 함께 돌려 무리 위치를 먼저 확인한다.',
    },
    {
      type: 'callout',
      kind: 'tip',
      title: '밝기로 나누는 설계는 조건에 민감하다',
      text: 'EvaGreen은 길이나 최적 annealing 온도가 다른 두 산물을 밝기로 나눈다. 길이로 나눌 때는 최적 annealing 온도에서 돌려야 한다. Miotke 등의 실험에서 밝기는 약 500 bp까지만 길이에 따라 커졌고, 더 길면 오히려 어두워지고 rain이 늘었다. Huang 등은 master mix를 바꾸자 두 FAM 표적의 밝기가 반대로 움직여 두 무리가 합쳐졌다. 시약이나 온도를 바꾸면 다시 검증한다.',
      cite: ['mf:appguide@Ch.2 p.47', 'paper:miotke2014@Fig 2', 'paper:huang2026@Results, Master mix comparison; Fig 6'],
    },

    // ── 11. 대조군
    { type: 'h', text: '대조군 설계', id: 'controls' },
    {
      type: 'p',
      text: '결론: **primer·probe 세트마다 NTC(비주형 대조군, no-template control)를 넣고**, 목적에 맞는 양성·음성 대조를 더한다. 대조군 없이는 양성 droplet 몇 개가 진짜인지 판정할 수 없다.',
      cite: ['mf:tips@p.1', 'paper:dmiqe2020@Experimental controls and calibration, p.1020'],
    },
    {
      type: 'table',
      caption: '대조군 종류',
      head: ['대조군', '넣는 것', '보는 것'],
      rows: [
        ['NTC', '주형 대신 물', '오염, primer-dimer'],
        ['양성 대조', '표적이 확실히 든 DNA', 'assay 작동, threshold 위치'],
        ['음성(배경) 대조', '표적만 없는 같은 종류 DNA', '위양성, 검출 한계'],
        ['No-RT 대조', 'RT 효소를 뺀 RNA 반응', '남은 gDNA'],
        ['억제 확인 대조(NIC)', '물에 같은 양의 표적', '시료의 억제 정도'],
        ['buffer control', '빈 칸을 채우는 1x buffer', '대조 아님, 장비 작동용'],
      ],
      cite: ['mf:appguide@Ch.5 p.72', 'mf:appguide@Ch.2 p.46', 'paper:dmiqe2020@Experimental controls and calibration, p.1020', 'paper:racki2014@M&M, Evaluation of inhibition', 'mf:appguide@Ch.2 p.18'],
    },
    {
      type: 'list',
      items: [
        { text: '**희귀 변이**: NTC, 야생형만 든 음성 대조(시료 중 가장 많은 투입량과 같은 양), 이중 양성 무리가 100개 넘게 나오는 양성 대조를 둔다.', cite: ['mf:appguide@Ch.5 p.72'] },
        { text: '**저농도 검출**: NTC를 여러 칸 두고 시료 사이에 흩어 놓는다. 위양성을 잡을 확률이 높아진다.', cite: ['paper:dmiqe2020@Experimental controls and calibration, p.1020'] },
        { text: '**양성 대조**는 복잡도, 순도, 농도가 실제 시료와 비슷할수록 좋다. 임상 진단처럼 음성 판정이 중요하면 내부 양성 대조(internal positive control)로 음성 결과가 진짜인지 확인한다.', cite: ['paper:dmiqe2020@Experimental controls and calibration, p.1020'] },
        { text: '양성 droplet이 아주 적은 시료는 threshold를 정하기 어렵다. 더 진한 양성 대조에서 threshold를 정해 옮긴다.', cite: ['paper:dmiqe2020@Experimental controls and calibration, p.1020'] },
        { text: 'NTC에 시료와 같은 밝기의 양성이 나오면 대개 주형이나 증폭산물 오염이다. 반응액은 주형이 없는 곳에서, 시료 넣기와 droplet 만들기는 증폭산물이 없는 곳에서 한다. TS는 NTC를 가장 먼저 넣으라고 한다.', cite: ['mf:appguide@Ch.10 p.113', 'lab:TS@3-1'] },
      ],
    },
    {
      type: 'callout',
      kind: 'warn',
      title: '세균 16S는 NTC가 0이 아닐 수 있다',
      text: 'Huang 등은 물 NTC에서도 16S가 약 1–2 copies/µL 나왔다. Bio-Rad 기술지원은 Supermix for Probes에 제조 과정의 E. coli DNA가 미량 남아 있다고 답했다. Sze 등의 폐 조직 16S 실험에서도 ddPCR NTC가 0.55 ± 0.28 copies/µL였다. 세균 보편 표적은 NTC와 함께 표적이 없는 DNA(Huang 등은 곰팡이·사람 DNA)로 만든 음성 시료를 여러 칸 넣고, 여러 번 돌린 값으로 배경 수준인 LoB(공시료 한계)를 정한다. 새 시약 lot도 NTC로 먼저 확인한다. Huang 등은 이 assay로 RPP30 primer·probe 한 lot이 세균 DNA에 오염된 것을 찾아냈다.',
      cite: ['paper:huang2026@Results, Specificity; Fig 2', 'paper:huang2026@M&M, Analytic specificity and sensitivity', 'paper:sze2014@Results; Fig 2A', 'paper:huang2026@Results, Other potential applications'],
    },
    {
      type: 'callout',
      kind: 'warn',
      title: 'NTC가 깨끗해도 검출 한계는 따로 잰다',
      text: 'Milbury 등의 실험에서 NTC는 위양성이 0이었다. 그런데 야생형 DNA만 넣은 음성 시료에서는 변이 신호가 꾸준히 나왔다. 그래서 위양성 수준(LoB)은 물이 아니라, 실제와 같은 배경 DNA를 넣은 음성 시료로 잰다. LoD는 여기에 저농도 양성 시료의 반복 측정이나 Poisson 같은 확률 모형을 더해 정한다. 이 논문은 임상 지침 CLSI EP17이 이런 음성 시료를 60개 이상 권한다고 소개한다.',
      cite: ['paper:milbury2014@Sec 4.1.1', 'paper:milbury2014@Sec 3.4', 'paper:milbury2014@Sec 3.5', 'mf:tips@p.2'],
    },
    {
      type: 'formula',
      expr: 'LoB = 공시료 평균 + 1.645 × 공시료 SD ;  LoD = LoB + 1.645 × 저농도 시료 SD',
      vars: [
        { sym: 'LoB', text: '공시료 한계(limit of blank). 표적 없는 시료를 반복해 잴 때 나올 것으로 보는 가장 높은 값(보통 공시료 측정값의 5%만 이 값을 넘게 정함)' },
        { sym: 'LoD', text: '검출 한계(limit of detection). 믿고 검출할 수 있는 가장 낮은 농도' },
        { sym: 'LoQ', text: '정량 한계. LoD와 같거나 더 높고, 더 낮을 수는 없다' },
      ],
      example: 'Milbury 등은 위 식 대신 Poisson 모형으로 LoB와 LoD를 계산했다. 그 표로는 위양성이 0개인 assay라도 LoB는 0, LoD는 3이다. 반응에 진짜 표적이 **평균 3개 들어 있어야** 하나도 못 보고 지나칠 확률(위음성)이 5% 아래로 내려간다는 뜻이다. 앞의 Bio-Rad 기준(관측한 양성 droplet 3개 이상)은 실제로 본 개수로 양성을 부르는 규칙이다. 숫자는 같지만 서로 다른 기준이다.',
      cite: ['mf:tips@p.2', 'paper:milbury2014@Sec 3.5; Table 6', 'paper:milbury2014@Sec 4.2.1', 'mf:appguide@Ch.5 p.75'],
    },
    {
      type: 'callout',
      kind: 'lab',
      title: '빈 칸 채우기: QG·TS도 서로 다르다',
      text: 'Bio-Rad는 카트리지의 빈 시료 칸을 1x ddPCR buffer control로 채우라고 한다. 국문 퀵가이드(QG)도 1X buffer control 20 µL를 넣는다. TS는 2X supermix + DW 또는 2X buffer control + DW로 채워도 된다고 적었다. "2X supermix + DW"는 읽은 Bio-Rad 자료에 없는 방법이다. 다만 Witte 등도 QX100 droplet generator에서 Master Mix 10 µL와 물 10 µL로 채웠다. 물만 20 µL 넣지는 않는다. buffer control은 화학에 맞는 것(Probe용 186-3052, EvaGreen용 186-4052)을 쓴다.',
      cite: ['mf:appguide@Ch.2 p.18', 'mf:dg-revc@Sec 2.2 p.6', 'lab:QG@2-2(2)', 'lab:TS@3-10', 'paper:witte2016@M&M ddPCR', 'mf:dg-revc@Table 1.2 p.3'],
    },

    // ── 12. 반복
    { type: 'h', text: '반복 측정과 well 합치기', id: 'replicates' },
    {
      type: 'p',
      text: '결론: **같은 반응액을 나눈 기술 반복(technical replicate)**과 **추출부터 다시 한 반복**을 구별해 계획한다. Poisson 오차는 well 하나로도 계산되지만, 피펫팅과 시료 나누기에서 오는 오차는 담지 못한다.',
      cite: ['mf:appguide@Ch.3 p.56', 'paper:dmiqe2020@pp.1023–1024'],
    },
    {
      type: 'list',
      items: [
        { text: 'QX Manager는 기본으로 Poisson 95% 오차를 보여 주고, 반복 well을 합치면 total error 값(TotalConfMax·TotalConfMin 열)도 낸다. Bio-Rad 응용 가이드는 대부분 total error를 보고하라고 한다.', cite: ['mf:appguide@Ch.3 p.56', 'mf:qxm@p.144', 'mf:qxm@Table 30 p.120'] },
        { text: '기술 반복끼리는 95%의 경우 Poisson 오차 막대 안에서 맞아야 한다. 안 맞으면 대개 덜 섞였거나 PCR 기기의 온도가 고르지 않은 것이다.', cite: ['mf:appguide@Ch.10 p.116'] },
        { text: 'Lievens 등은 Poisson 신뢰구간이 표적이 많을 때 실제 변동을 크게 과소평가했다고 보고했다. 시료를 둘로 나눠 각각 추출하고, 각각 duplicate로 재서 결과 4개로 SD를 구하라고 제안한다.', cite: ['paper:lievens2016@Fig 9–10; An improved strategy for dPCR confidence intervals'] },
        { text: '논문마다 반복 수는 다르다. Plotka 등은 배양 2개 × well 2개, Rački 등은 시료당 최소 3 well을 썼다. Hayden 등은 droplet 생성·판독 실패로 9개 반복 중 7–8개만 남은 경우가 있었다. 칸을 여유 있게 잡는다.', cite: ['paper:plotka2017@Fig 1D', 'paper:racki2014@M&M, RT-ddPCR', 'paper:hayden2013@Table 1 footnote c'] },
      ],
    },
    {
      type: 'p',
      text: '**merged well(합친 well)**은 여러 칸의 droplet을 하나로 합쳐 분석한다. 예전 QuantaSoft는 Sample Name, Experiment, Target Name, Target Type, Supermix가 대소문자까지 모두 같아야 합쳤다. QX Manager 설명서는 well 설정이 서로 같아야 합칠 수 있다고 적었다. 어느 칸까지 같아야 하는지는 **확인 필요**이니, 반복 칸은 이름과 설정을 똑같이 적어 둔다. merge는 희귀 변이처럼 droplet이 더 필요할 때 검출 한계를 낮추는 데 쓴다. Lievens 등도 merge가 아주 희귀한 표적의 검출에는 쓸 만하지만, 표적이 많을 때는 결과의 신뢰도를 과대평가하게 할 수 있다고 했다.',
      cite: ['mf:reader@Sec 3.1.2 p.12', 'mf:qxm@Table 35 p.143', 'mf:appguide@Ch.5 p.72', 'paper:lievens2016@Fig 9; S6 Fig'],
    },

    // ── 13. 억제물질
    { type: 'h', text: '억제물질 고려', id: 'inhibitors' },
    {
      type: 'p',
      text: '결론: ddPCR은 억제물질에 qPCR보다 강한 경우가 많지만 **면역은 아니다.** 억제물질은 정제 단계에서 최대한 없애고, 알려진 억제물질을 쉽게 없앨 수 없으면 시료를 1:10으로 희석하는 것을 고려한다.',
      cite: ['mf:appguide@Ch.2 p.15', 'paper:dmiqe2020@Experimental controls and calibration, p.1020'],
    },
    {
      type: 'table',
      caption: '논문에서 본 억제물질별 영향',
      head: ['억제물질', 'ddPCR 결과', '논문'],
      rows: [
        ['SDS, heparin', 'qPCR보다 IC50가 0.5 log 넘게 높았다', 'Dingle 2013'],
        ['EDTA', 'qPCR과 차이 없음', 'Dingle 2013'],
        ['녹색 잎 추출물', 'RT-qPCR만 억제됨', 'Rački 2014'],
        ['tannic acid, 종자 추출물', 'ddPCR도 크게 억제됨 (종자 추출물은 qPCR과 비슷한 정도)', 'Rački 2014'],
        ['humic acid, 토양 추출물(고농도)', '농도가 오히려 높게 나옴', 'Rački 2014'],
        ['RT 반응액 5 µL/20 µL', '농도는 거의 같고 rain 증가', 'Taylor 2017'],
      ],
      cite: ['paper:dingle2013@body paragraph 4', 'paper:racki2014@Fig 4–5; Discussion', 'paper:taylor2017@Fig 2'],
      note: 'IC50가 높다는 것은 억제물질이 더 많아야 반응이 절반으로 준다는 뜻이다. Dingle 등은 억제물질을 반응에 직접 넣은 QX100 실험이라 그대로 한계값으로 쓰지 않는다.',
    },
    {
      type: 'list',
      items: [
        { text: '부분 억제는 양성 droplet이 음성 쪽으로 내려온 중간 밝기 droplet으로 보인다. 결과표만 보지 말고 칸마다 1D plot을 본다.', cite: ['paper:dingle2013@Fig 1'] },
        { text: '물에 같은 양의 표적을 넣은 억제 확인 대조(NIC)를 두면 억제 정도를 %로 비교할 수 있다.', cite: ['paper:racki2014@M&M, Evaluation of inhibition'] },
        { text: '시료 자체의 형광은 음성 무리를 위로 올려 자동 threshold를 틀리게 할 수 있다. Rački 등은 종자 추출물이 FAM 채널에서 내는 형광을 원인으로 추정했다.', cite: ['paper:racki2014@Results; Fig S2'] },
        { text: '토양, 하수 같은 환경 시료는 억제가 없다고 가정하지 않는다. 위 표처럼 농도가 높게 나올 수도 있다. 원액과 희석액을 같이 넣어 희석한 만큼 값이 줄어드는지 본다.', cite: ['paper:racki2014@Fig 4C; Discussion', 'mf:appguide@Ch.2 p.15'] },
        { text: 'TS의 FFPE 사례에서는 20 µL 반응에 주형 5 µL가 PCR을 억제해 2 µL로 줄였다.', cite: ['lab:TS@3-20 (FFPE-RMD, p.14)'] },
      ],
    },

    {
      type: 'callout',
      kind: 'tip',
      title: '환경·식물 시료: 억제, 추출, host DNA를 따로 확인한다',
      text: '**억제**: 시료에 아는 양의 대조 표적을 넣고(spike), 같은 well의 둘째 assay로 잰 값이 물에 같은 양을 넣은 대조와 맞는지 본다. Bio-Rad도 억제와 시료 준비 실패를 이렇게 확인하라고 한다. **추출**: 추출 단계의 오염은 시료 없이 추출 과정만 똑같이 거친 대조(extraction blank)로 본다. 이 대조는 읽은 Bio-Rad 자료에 따로 나오지 않는다. Huang 등은 두 추출 키트를 비교하면서 extraction control을 NTC와 따로 돌려 보고했지만, 무엇을 넣었는지는 적지 않았다(확인 필요). 추출법은 표적마다 회수율이 달라서(Plotka 등: 염색체 DNA 약 46.5%, plasmid DNA 약 87.4%), 비교할 시료는 같은 방법으로 추출한다. dMIQE 2020은 추출부터 되풀이한 반복이 무작위 오차를 가장 잘 보여 준다고 한다. **host DNA**: 식물 조직처럼 host DNA가 많은 시료는 DNA 무게 상한에 먼저 걸릴 수 있다. 「주형 양과 희석 계획」의 genome 질량 식으로 표적 copy 수와 DNA 무게를 둘 다 계산한다.',
      cite: ['mf:appguide@Ch.5 p.79', 'paper:racki2014@M&M, Evaluation of inhibition', 'paper:huang2026@Table 1', 'paper:plotka2017@Results, The effect of DNA isolation method', 'paper:dmiqe2020@p.1020', 'mf:appguide@Ch.2 p.16'],
    },

    // ── 14. dMIQE
    { type: 'h', text: 'dMIQE 기준으로 기록하기', id: 'report' },
    {
      type: 'p',
      text: '결론: 설계 단계부터 **dMIQE 2020 체크리스트**를 실험 노트 양식으로 쓴다. dMIQE는 디지털 PCR 결과를 보고할 때 꼭 넣을 정보를 정리한 지침이다. 이 순서로 적어 두면 다시 실험하거나 논문을 쓸 때 빠지는 것이 없다.',
      cite: ['paper:dmiqe2020@The Digital MIQE 2020 Guidelines, p.1024'],
    },
    {
      type: 'list',
      items: [
        { text: '시료 채취·보관, 추출 키트, 실제로 쓴 부피와 용출 buffer. "제조사 방법대로"만 적으면 부족하다.', cite: ['paper:dmiqe2020@pp.1024–1025'] },
        { text: '핵산 정량법과 보관 조건, 제한효소 처리, RT 조건.', cite: ['paper:dmiqe2020@pp.1024–1025'] },
        { text: '표적과 산물 위치, primer·probe 서열(상용 assay처럼 서열을 알 수 없으면 amplicon context sequence), 반응 조성과 부피, 주형이 차지한 비율, cycling 조건.', cite: ['paper:dmiqe2020@pp.1024–1025'] },
        { text: '대조군 결과, well당 droplet 수의 평균과 범위.', cite: ['paper:dmiqe2020@Data analysis, p.1026'] },
        { text: 'threshold를 어떻게 정했는지와 대조군 plot.', cite: ['paper:dmiqe2020@Classification of the partitions, p.1022'] },
        { text: '계산에 쓴 droplet 부피 값과 QX Manager 판.', cite: ['paper:dmiqe2020@Impact of partition volume, p.1023'] },
        { text: '희석 배수와 원래 시료 단위로 바꾼 농도. 비율로 보고해도 표적별 농도를 함께 적는다.', cite: ['paper:dmiqe2020@p.1022', 'paper:dmiqe2020@Data analysis, p.1026'] },
        { text: '원자료(run 파일)를 보관하고, 가능하면 RDML 형식으로 내보낸다.', cite: ['paper:dmiqe2020@p.1024'] },
      ],
    },

    // ── 15. 체크리스트
    { type: 'h', text: '설계 체크리스트', id: 'checklist' },
    {
      type: 'list',
      ordered: true,
      items: [
        { text: '목적과 결과 단위(copies/µL, 비율, copy 수)를 정했다.' },
        { text: '화학을 골랐고, 오일·buffer control·QX Manager의 supermix도 그 화학에 맞췄다.' },
        { text: 'primer·probe를 규칙대로 설계하고 BLAST로 확인했다.' },
        { text: '반응당 표적 copy 수를 계산했고, 최종 농도가 5,000 copies/µL를 넘지 않는다.', cite: ['mf:appguide@Ch.3 p.49'] },
        { text: 'gDNA는 표적을 자르지 않는 효소로 처리하기로 했다.' },
        { text: 'NTC, 양성, 음성(배경) 대조와 필요하면 No-RT·NIC 대조를 plate 배치에 넣었다.' },
        { text: '반복 칸 수와 merge할 이름을 정했다.' },
        { text: '새 assay는 gradient로 온도를 정했다.' },
        { text: 'dMIQE 항목대로 기록할 양식을 준비했다.' },
      ],
    },
    { type: 'papers', tags: ['probe-vs-evagreen', 'controls-lod', 'template-digestion', 'multiplex', 'inhibitors', 'cnv', 'rna', 'guidelines'], text: '이 장의 근거 논문과 관련 논문' },
  ],
};
