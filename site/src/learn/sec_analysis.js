// 6장. 데이터 해석 — QX Manager 결과를 droplet 수, 그래프, threshold, 농도, 대조군 순서로 읽고 원래 시료 단위로 보고하기
export default {
  id: 'analysis',
  no: 6,
  title: '데이터 해석',
  lead: 'QX Manager 결과는 droplet 수, 그래프, threshold, 농도, 대조군 순서로 확인한다. 화면의 농도는 반응액 기준이므로 원래 시료 단위로 바꾸고, 판정 근거와 함께 보고한다.',
  // 계산기 기본 droplet 부피: QuantaSoft 1.6.6.0320 이후와 QX Manager 1.2 이하의 값 (출처: 본문 formula 블록, Košir 등 2017, QX Manager 설명서 p.147)
  droplet_nl: 0.85,
  blocks: [
    // ───────────────────────── 개요
    { type: 'h', text: '분석은 이 순서로', id: 'overview' },
    {
      type: 'p',
      text: '자동 분석 결과를 그대로 받아 적지 않는다. **droplet 수 확인 → 그래프에서 양성·음성 나누기 → 농도 읽기 → 대조군과 비교 → 원래 시료 단위로 환산** 순서로 본다. Bio-Rad도 소프트웨어가 자동으로 그은 threshold을 연구자가 직접 검토하고 필요하면 고치라고 권한다.',
      cite: ['mf:reader@Sec 3.3.1 Tip p.16', 'mf:appguide@Ch.2 p.20'],
    },
    {
      type: 'steps',
      items: [
        { title: '결과 열기', text: 'run이 끝나면 결과가 .ddpcr 파일로 저장되고, QX Manager의 Analysis 화면에서 연다. 예전 QuantaSoft 파일(.qlp)도 열 수 있다.', cite: ['mf:qxm@Ch.7 p.74', 'mf:qxm@Table 13 p.50'] },
        { title: 'Status 보기', text: '결과표의 Status 칸을 본다. OK는 자동 분석 성공, CHECK는 자동 분석 실패나 droplet 10,000개 미만, Multi는 여러 well을 함께 자동 분석한 결과, Manual은 사람이 threshold를 정한 well이다. CHECK의 이유는 Status Reason 칸에 나온다.', cite: ['mf:qxm@Table 30 p.119'] },
        { title: 'droplet 수', text: '결과표의 Accepted Droplets 칸이나 Event Counts 차트에서 well마다 droplet 수를 본다.', cite: ['mf:qxm@Table 30 p.120', 'mf:qxm@p.102', 'mf:appguide@Ch.10 p.115'] },
        { title: '그래프와 threshold', text: '1D Amplitude(채널별 형광 세기)나 2D Amplitude(채널 1 대 채널 2) 차트에서 양성과 음성이 잘 갈렸는지, threshold가 제자리인지 본다.', cite: ['mf:qxm@p.102', 'mf:qxm@pp.137–141'] },
        { title: '농도', text: 'Concentration 차트에서 copies/µL와 오차 막대를 읽는다. CNV라면 Copy Number, 두 표적의 비율은 Ratio 차트를 본다.', cite: ['mf:qxm@p.102', 'mf:qxm@p.144'] },
        { title: '대조군', text: '비주형 대조군(no template control, NTC)과 양성 대조군이 예상대로 나왔는지 보고 시료를 판정한다.', cite: ['mf:appguide@Ch.5 pp.73–75'] },
        { title: '환산과 기록', text: '반응액 농도를 원래 시료 단위로 바꾸고, 판정에 쓴 값과 방법을 함께 적는다.', cite: ['mf:appguide@Ch.3 p.51', 'paper:dmiqe2020@p.1022'] },
      ],
    },
    { type: 'figure3d', station: 'analysis', text: '3D 실습: QX Manager 분석 화면에서 결과 읽어 보기' },
    {
      type: 'decision',
      question: '실험 목적에 따라 무엇을 보고하나',
      options: [
        {
          label: '절대정량',
          when: '시료 속 표적의 양이 궁금할 때 (예: 균 수, 바이러스 양, 유전자 copy 수)',
          then: 'copies/µL를 원래 시료 단위(주형 µL당, 시료당, g당)로 환산한다. 반복 well 사이의 변동을 함께 낸다.',
          cite: ['mf:appguide@Ch.3 pp.49–51', 'paper:dmiqe2020@p.1022–1023'],
        },
        {
          label: '검출 여부 판정',
          when: '병원체나 희귀 표적이 있는지 없는지만 판정할 때',
          then: 'NTC와 음성 대조의 거짓 양성 수를 기준으로 판정한다. 양성 droplet 3개 규칙이나 LoB(공시료 한계)와 검출 한계(LoD)를 쓴다.',
          cite: ['mf:appguide@Ch.5 p.75', 'paper:milbury2014@Sec 3.5; Table 6'],
        },
        {
          label: '비율',
          when: 'CNV, plasmid copy 수, 변이 비율처럼 표적이 기준 유전자의 몇 배인지 궁금할 때',
          then: '한 well에서 표적과 기준 유전자를 함께 재고 비율을 낸다. 비율로 보고해도 각 표적의 λ(droplet당 copies)와 copies/µL를 같이 적는다.',
          cite: ['mf:appguide@Ch.4 p.59', 'paper:dmiqe2020@p.1026', 'paper:plotka2017@Introduction'],
        },
      ],
    },

    // ───────────────────────── 1. droplet 수
    { type: 'h', text: '1. droplet 수부터 확인', id: 'qc' },
    {
      type: 'p',
      text: '**well마다 인정된(accepted) droplet이 10,000개 이상인지** 먼저 본다. 이보다 적은 well은 농도를 그대로 믿지 않는다. QX Manager는 이런 well의 Status를 Check로 표시하고 threshold를 자동으로 긋지 않는다. Bio-Rad는 희귀 변이 분석에서 이런 well을 빼라고 한다. 이때 손으로 threshold를 정하면 농도가 계산되지만, 먼저 원인을 찾는다.',
      cite: ['mf:qxm@Table 30 p.119', 'mf:qxm@p.137', 'mf:appguide@Ch.3 p.49', 'mf:appguide@Ch.5 p.73', 'mf:appguide@Ch.10 p.119'],
    },
    {
      type: 'p',
      text: '20 µL 반응액은 약 20,000개 droplet이 된다. 하지만 옮기는 과정과 판독기의 크기·모양 검사에서 일부가 빠져, 보통 12,000–16,000개가 계산에 쓰인다. 농도는 빈 droplet의 비율로 계산하므로 일부만 읽혀도 값은 같다. 다만 well당 표적이 10개 미만이거나 120,000개를 넘는 양 끝에서는 읽힌 droplet이 적을수록 오차 막대가 조금 커진다.',
      cite: ['mf:appguide@Ch.3 p.50', 'mf:appguide@Ch.2 p.20'],
    },
    {
      type: 'table',
      caption: 'droplet 수 기준 비교',
      head: ['출처', '기준', '그보다 적으면'],
      rows: [
        ['Bio-Rad Applications Guide', '10,000개', 'No Call. 희귀 변이 분석에서는 well 제외'],
        ['Bio-Rad 판독기 설명서', '10,000개', '농도가 안 뜰 수 있음. 손으로 threshold'],
        ['HKU 공용시설 SOP', '8,000개', '미세유로 막힘 같은 문제 의심'],
        ['Košir 등 2017', '10,000개', '분석에서 제외'],
        ['Rački 등 2014', '8,000개', '분석에서 제외 (모두 양성인 well도 제외)'],
        ['Lievens 등 2016', '약 7,000개 / 약 11,800개', '1% / 0.5% 수준 표적까지 정량할 때 필요하다고 제안한 최소 (QX200 모의실험, 상대오차 25% 기준)'],
      ],
      cite: ['mf:appguide@Ch.3 p.49', 'mf:appguide@Ch.5 p.73', 'mf:reader@Sec 3.3 Note p.15', 'core:hku@p.12 step 8', 'paper:kosir2017@M&M Data analysis', 'paper:racki2014@M&M RT-ddPCR', 'paper:lievens2016@Results, Fraction of sample compartmentalized; Fig 8'],
      note: '이 장은 제조사 기준인 10,000개를 쓴다.',
    },
    {
      type: 'callout',
      kind: 'lab',
      title: 'TS에는 숫자 기준이 없다',
      text: 'troubleshooting guide(TS)는 PCR 기기 뚜껑을 덮지 않고 돌려 well당 droplet이 600개 미만으로 줄었던 사례를 적었다. 하지만 몇 개 이상이어야 하는지는 적지 않았다. 그래서 droplet 수 합격선은 제조사 기준 10,000개를 쓴다. 이 사례는 C1000 기기 기준이다.',
      cite: ['lab:TS@3-6', 'mf:appguide@Ch.5 p.73'],
    },
    {
      type: 'callout',
      kind: 'warn',
      title: '숫자가 충분해도 빼야 하는 well',
      text: '같은 assay의 well을 1D 그래프에 나란히 놓고 음성(double-negative) 띠의 높이를 비교한다. 다른 well들과 뚜렷하게 다른 well은 droplet이 잘못 만들어졌을 가능성이 커서 뺀다. 2D 그래프에서 droplet이 45° 방향으로 길게 뿌려진 well도 쓰지 않는다. troubleshooting guide(TS)는 한 well에 무리가 둘 이상 생기는 이상(bimodal)을 따로 적었다. 정상적인 양성 무리와 음성 무리를 말하는 것이 아니다. 예를 들어 **음성 무리 자체가 높이가 다른 두 띠로 갈라진** well이다. 이런 well은 빼고, 새 카트리지로 다시 하며 반응액을 충분히 섞는다. droplet 수가 적게 나온 원인은 문제 해결 장에서 다룬다.',
      cite: ['mf:appguide@Ch.5 pp.72–73', 'lab:TS@3-23'],
    },
    {
      type: 'callout',
      kind: 'lab',
      title: 'Flush는 실험 전 필수 단계가 아니다',
      text: 'troubleshooting guide(TS)는 bimodal 대처에 판독기 flush를 넣었고, 예전 QuantaSoft 기준으로 쓴 국문 퀵가이드(QG)는 실험 전마다 Flush를 누르라고 한다. QX Manager 설명서는 Flush를 오일병이나 폐액병을 갈 때 하는 일로 적었다(System 탭 → Tools). 그래서 이 장은 flush를 매번 하는 단계로 가르치지 않는다. 언제 flush할지는 장비 담당자에게 확인한다.',
      cite: ['lab:TS@3-23', 'lab:QG@4-2(2)', 'mf:qxm@Table 40 p.175', 'mf:qxm@App.B pp.218–219, 226, 229'],
    },

    // ───────────────────────── 2. 그래프 읽기
    { type: 'h', text: '2. 1D 그래프와 2D 그래프 읽기', id: 'plots' },
    {
      type: 'p',
      text: '1D 그래프는 가로축이 droplet 번호(event number), 세로축이 형광 세기(amplitude)다. threshold 위의 droplet은 양성(1), 아래는 음성(0)으로 센다. 옆의 히스토그램은 세기별 droplet 수라서 threshold 자리를 고를 때 도움이 된다. 음성 droplet도 형광이 0은 아니다. probe의 소광이 완전하지 않아 약한 기본 형광이 있어서, 음성 무리가 바닥보다 조금 위에 떠 있는 것이 정상이다.',
      cite: ['mf:appguide@Ch.1 p.5', 'mf:appguide@Ch.3 p.49', 'mf:reader@Fig. 17 p.17', 'paper:hindson2011@Results and Discussion, 1st para'],
    },
    {
      type: 'p',
      text: '2D 그래프는 세로축이 채널 1(FAM), 가로축이 채널 2(HEX 또는 VIC)다. 표적이 droplet에 무작위로 들어가므로 droplet은 네 무리로 나뉜다. 왼쪽 아래 회색은 둘 다 음성, 왼쪽 위 파랑은 FAM만 양성, 오른쪽 아래 초록은 HEX/VIC만 양성, 오른쪽 위 갈색은 둘 다 양성이다.',
      cite: ['mf:appguide@Ch.1 p.6', 'mf:appguide@Ch.2 p.22', 'mf:appguide@Ch.5 p.71', 'mf:reader@Sec 3.3.2 Fig. 19 p.18'],
    },
    {
      type: 'decision',
      question: '1D와 2D 중 어디서 threshold를 정하나',
      options: [
        {
          label: '1D Amplitude',
          when: '한 well에 표적이 하나(singleplex)이거나, annealing 온도 gradient 실험일 때',
          then: '채널마다 1D 그래프에서 threshold를 정한다. 양성과 음성이 얼마나 깨끗이 갈리는지도 여기서 본다.',
          cite: ['mf:appguide@Ch.2 p.21', 'lab:TS@2'],
        },
        {
          label: '2D Amplitude',
          when: 'FAM과 HEX/VIC로 두 표적을 함께 볼 때(duplex)',
          then: '2D 그래프에서 십자선(crosshair)이나 올가미(lasso)로 네 무리를 나눈다. probe가 다른 표적에도 반응하면 무리가 옆이나 위로 밀린다. 이 모습은 1D에서는 알아보기 어렵다. troubleshooting guide(TS)도 multiplex는 1D만 보지 말고 2D로 확인하라고 한다.',
          cite: ['mf:appguide@Ch.2 p.21', 'mf:appguide@Ch.10 pp.110–111', 'lab:TS@2', 'lab:TS@3-19'],
        },
      ],
    },
    {
      type: 'callout',
      kind: 'tip',
      title: '2D 무리 모양으로 assay 상태 알아보기',
      text: '표적마다 primer 쌍이 따로 있는 duplex(예: CNV의 표적과 기준 유전자)는 네 무리가 직사각형을 이룬다. primer 한 쌍에 probe 두 개가 경쟁하는 변이 검출 assay는 둘 다 양성인 무리가 활 모양으로 휜다. 한쪽 양성 무리가 기울거나 들려 보이면 probe의 교차 결합이나 채널 사이 형광 번짐(bleed-through)을 의심한다.',
      cite: ['paper:whale2016@Table 1; Fig. 1; Sec 2.1–2.3', 'paper:whale2016@Sec 4.2', 'paper:dmiqe2020@p.1016 Multiplex assays'],
    },

    // ───────────────────────── 3. threshold
    { type: 'h', text: '3. threshold 정하기', id: 'threshold' },
    {
      type: 'p',
      text: '**자동 threshold를 먼저 보고, 맞지 않으면 손으로 옮긴다.** 손으로 고친 well은 Status가 Manual로 바뀐다. QX Manager에서는 Auto를 누르면 자동 threshold로 돌아가고, Auto with Tilt를 고르면 tilt correction을 더한다. 예전 QuantaSoft에서는 Auto Analyze 단추였다.',
      cite: ['mf:reader@Sec 3.3.1 Tip p.16', 'mf:reader@Fig. 18 p.17'],
    },
    {
      type: 'steps',
      items: [
        { title: '한 well만', text: '1D 그래프에서 single-well 도구를 고르고 원하는 높이를 누른다. 분홍 선이 threshold다. 그래프 아래 Set Threshold 칸에 숫자를 넣어도 된다.', cite: ['mf:reader@Sec 3.3.1 p.16'] },
        { title: '여러 well 함께', text: 'well을 여러 개 고르고 multi-well 도구로 누르면 고른 well 모두에 같은 threshold가 걸린다. 노란 세로선은 well 사이의 경계다.', cite: ['mf:reader@Sec 3.3.1 p.16'] },
        { title: '2D에서', text: '십자선으로 전체를 네 구역으로 나누거나, 타원·사각형·올가미 도구로 무리를 직접 고른다. 먼저 working cluster에서 어느 무리로 칠할지 정한다. heat map 보기에서는 이 도구가 꺼진다.', cite: ['mf:reader@Sec 3.3.2 p.18'] },
        { title: '되돌리기', text: 'QX Manager에서는 Auto를 누르면 자동 threshold로 돌아간다(QuantaSoft에서는 Auto Analyze).', cite: ['mf:qxm@p.139', 'mf:reader@Sec 3.3.1 p.16'] },
      ],
    },
    {
      type: 'p',
      text: '**threshold는 음성 무리 바로 위에 둔다.** 공용시설 SOP는 threshold를 음성 무리 위로 끌어올리라고 한다. Lievens 등은 음성 무리의 위쪽 끝 바로 위, 합리적으로 가능한 만큼 음성에 가깝게 두라고 권했다. rain droplet에 진짜 표적이 들어 있을 가능성이 높기 때문이다. 다른 방법도 아래 표처럼 쓰인다.',
      cite: ['core:hku@p.13 step 9', 'paper:lievens2016@M&M Eq 7; Conclusion'],
    },
    {
      type: 'table',
      caption: 'threshold 자리를 정하는 방법',
      head: ['방법', 'threshold 위치', '출처'],
      rows: [
        ['음성 무리 위', '음성 무리 바로 위', 'HKU 공용시설 SOP'],
        ['음성 경계 기준', '음성 무리 위쪽 경계 바로 위. rain은 양성으로 셈', 'Lievens 등 2016'],
        ['중간값', '양성 평균 세기와 음성 평균 세기의 한가운데', 'Pinheiro 등 2012'],
        ['대조 well 기준', '농도를 아는 대조 well로 두 무리를 나누고, 그 사이 rain은 계산에서 뺌 (definetherain)', 'Jones 등 2014'],
        ['진한 양성 대조 기준', '양성 대조에서 정한 값을 같은 assay의 모든 well에 똑같이 적용 (probe lot 등이 바뀌면 다시 정함)', 'dMIQE 그룹 2020, Milbury 등 2014'],
      ],
      cite: ['core:hku@p.13 step 9', 'paper:lievens2016@M&M Eq 7', 'paper:pinheiro2012@Experimental Section; Fig. 1C', 'paper:jones2014@Methods 2.4; Fig. 3', 'paper:dmiqe2020@p.1020; Fig. 4 p.1021', 'paper:milbury2014@Methods 2.5'],
    },
    {
      type: 'callout',
      kind: 'why',
      title: '잘 갈린 assay는 threshold 자리에 둔감하다',
      text: 'Bio-Rad 예시에서 반복 well 8개에 threshold를 낮게, 중간, 높게 그어도 농도는 ±5% 안에서 같았다. rain이 많은 assay는 다르다. Witte 등의 Listeria prfA assay는 threshold 위치에 따라 농도가 약 10% 달라졌다. PCR 조건을 최적화한 뒤에는 rain이 양성 droplet의 1% 미만으로 줄었다고 저자들은 적었다. threshold를 이리저리 옮기기 전에 assay부터 고치는 이유다.',
      cite: ['mf:appguide@Ch.1 p.9', 'paper:witte2016@Results, Occurrence of droplet rain; Fig 1 legend', 'paper:witte2016@Fig 6 legend'],
    },
    {
      type: 'callout',
      kind: 'warn',
      title: '양성이 몇 개뿐인 well은 그 well만 보고 정하지 않는다',
      text: '저농도 시료는 양성 droplet이 너무 적어 양성 무리의 위치를 알 수 없다. 이럴 때는 더 진한 양성 대조에서 threshold를 정해 옮긴다. Jones 등은 QuantaSoft 자동 threshold가 음성 무리 가까이 걸려 rain 대부분을 양성으로 센다고 보고했다. 그 영향은 표적이 적을수록 컸다.',
      cite: ['paper:dmiqe2020@p.1020', 'paper:jones2014@Results 3.2; Fig. 2'],
    },
    {
      type: 'callout',
      kind: 'lab',
      title: 'TS는 NTC를 보고 threshold를 잡는다',
      text: 'troubleshooting guide(TS)는 1D 그래프에서 NTC를 보고 threshold를 정하라고 한다. 제조사 설명서는 자동 threshold를 검토하고 필요하면 고치라고만 한다. 논문들은 NTC와 음성 대조로 거짓 양성을 보고, 진한 양성 대조로 양성 무리 위치를 보라고 한다. 이 장의 기준은 이렇다. 자동 threshold를 본 뒤, 그 선이 NTC의 음성 무리보다 위이고 양성 대조의 양성 무리보다 아래인지 확인한다. 그 값을 같은 assay의 모든 well에 똑같이 쓰고, 값과 정한 방법을 기록한다. probe lot 등이 바뀌어 분리가 달라지면 다시 정한다.',
      cite: ['lab:TS@2', 'mf:reader@Sec 3.3.1 Tip p.16', 'mf:appguide@Ch.5 pp.73–74', 'paper:dmiqe2020@p.1020', 'paper:dmiqe2020@p.1022', 'paper:dmiqe2020@p.1025', 'paper:whale2016@Sec 4.4'],
    },

    // ───────────────────────── rain
    { type: 'h', text: 'rain: 양성과 음성 사이의 droplet', id: 'rain' },
    {
      type: 'p',
      text: '양성 무리와 음성 무리 사이에 흩어진 중간 세기 droplet을 rain이라 한다. 몇몇 논문은 "음성 평균 + 3SD"와 "양성 평균 − 3SD" 사이에 있는 droplet으로 정의했다. 증폭 효율이 떨어져 생기는 경우가 많고, 원인으로는 주형 접근성, 맞지 않는 annealing 온도, PCR 저해물질, assay와 표적 서열의 불일치가 꼽힌다.',
      cite: ['paper:jones2014@Methods 2.4', 'paper:racki2014@M&M Evaluation of inhibition', 'paper:dmiqe2020@p.1022 Rain'],
    },
    {
      type: 'p',
      text: '**rain은 지우기 전에 원인부터 찾는다.** rain droplet에는 진짜 표적이 들어 있을 가능성이 크다. dMIQE 지침의 EvaGreen 예시에서 threshold를 올려 rain을 빼자 copy 수가 17% 낮게 나왔다. Whale 등도 rain은 양성이나 음성 중 하나로 분류해야 하고, 계산에서 아예 빼는 것은 아주 드문 경우에만 정당하다고 했다.',
      cite: ['paper:lievens2016@Results, Percentage of rain', 'paper:dmiqe2020@p.1022; Fig. 5 p.1023', 'paper:whale2016@Sec 4.4'],
    },
    {
      type: 'decision',
      question: 'rain을 어느 쪽으로 셀까 — 실험 목적에 따라 다르다',
      options: [
        {
          label: '일반 절대정량',
          when: '표적 양을 정확히 재는 것이 목적일 때',
          then: 'threshold를 음성 무리 바로 위에 두어 rain 대부분을 양성으로 센다. rain을 빼면 양이 낮게 나오기 쉽다.',
          cite: ['paper:lievens2016@Conclusion', 'paper:dmiqe2020@p.1022–1023'],
        },
        {
          label: '희귀 표적 검출 (특이도 우선)',
          when: '아주 적은 표적이 있는지 없는지를 판정할 때',
          then: 'threshold를 조금 올려 rain을 음성 쪽으로 보낼 수 있다. 거짓 양성은 줄지만 민감도도 줄어든다. 표적이 없는 음성 시료를 보고 정한다.',
          cite: ['paper:whale2016@Sec 4.4', 'mf:appguide@Ch.5 pp.74–75 Fig. 5.11'],
        },
        {
          label: '저해물질이 든 시료',
          when: '양성 무리가 통째로 아래로 내려와 음성 쪽에 가까워졌을 때',
          then: 'threshold를 낮춰 덜 증폭된 droplet까지 양성에 넣는다. Dingle 등과 Rački 등은 이렇게 해서 부분 억제된 droplet을 양성으로 셌다.',
          cite: ['paper:dingle2013@Fig. 1; body para 3', 'paper:racki2014@M&M RT-ddPCR; Discussion'],
        },
        {
          label: '따로 뭉친 세 번째 무리',
          when: '중간 droplet이 고르게 흩어지지 않고 한 덩어리로 모였을 때',
          then: 'rain이 아니라 비특이 산물이나 서열 변이일 수 있다. annealing 온도를 바꿔 보거나 primer를 다시 설계한다. 그 무리를 셀지 말지에 따라 threshold를 그 아래나 위에 둔다.',
          cite: ['paper:lievens2016@Fig 1; Results, Single amplification product', 'mf:appguide@Ch.10 pp.111–112'],
        },
      ],
    },
    {
      type: 'steps',
      items: [
        { title: 'annealing 온도', text: 'gradient를 돌려 양성과 음성 간격이 가장 크고 비특이 증폭이 없는 온도를 고른다. troubleshooting guide(TS)도 가장 먼저 이 방법을 든다.', cite: ['lab:TS@1', 'lab:TS@3-18', 'mf:appguide@Ch.2 p.43'] },
        { title: '온도 프로그램', text: 'ramp rate를 2 °C/s 이하로 두고, 변성과 결합·신장 시간을 늘리고, cycle 수를 늘린다. Witte 등의 assay에서는 시약 조성을 바꿔도 소용없었고 이런 조건이 효과가 있었다.', cite: ['paper:witte2016@Fig 4; Results, Variation of physical parameters', 'paper:witte2016@Fig 2–3'] },
        { title: 'probe 농도', text: 'qPCR 농도를 그대로 옮기지 않는다. Jones 등의 실험에서 qPCR에서 쓰던 500 nM probe는 물 대조에도 거짓 양성을 냈고, 125–250 nM에서는 거의 없어졌다. 넣은 양에 가장 가까운 값은 125 nM에서 나왔다. troubleshooting guide(TS)도 분리가 나쁘면 250 nM을 쓰라고 한다.', cite: ['paper:jones2014@Results 3.1; Fig. 1c–e', 'lab:TS@3-18'] },
        { title: '주형 손보기', text: '원형 plasmid는 제한효소로 선형화하고, 2차 구조가 심한 DNA도 자른다. 선형화하지 않은 plasmid는 양성과 음성 사이에 번진 띠를 만들었다.', cite: ['mf:appguide@Ch.10 p.119', 'paper:dong2015@Fig. 3c,d'] },
        { title: 'primer 재설계', text: '그래도 안 되면 primer를 다시 설계한다. Lievens 등은 이것이 rain을 줄이는 가장 효과적인 방법일 수 있다고 보았다.', cite: ['paper:lievens2016@Results, Avoiding and removing Rain', 'paper:lievens2016@Conclusion'] },
      ],
    },
    {
      type: 'formula',
      expr: 'Rs = 2 × (t양성 − t음성) ÷ (w양성 + w음성)',
      vars: [
        { sym: 'Rs', text: '분리도(resolution). 양성과 음성이 얼마나 떨어져 있는지' },
        { sym: 't', text: '형광 세기 분포에서 각 무리의 봉우리 위치' },
        { sym: 'w', text: '각 봉우리의 바닥 폭' },
      ],
      example: 'Lievens 등은 droplet 절반쯤이 양성인 농도(λ 약 0.7)에서 새 assay를 시험했다. 무리가 둘뿐이고, Rs ≥ 2.5이며, rain이 전체 droplet의 2.5% 미만이면 합격으로 보았다. Rs가 2면 두 무리가 완전히 갈린 것이고, 저해 시료에서 나빠질 여유를 두려고 2.5를 최소로 잡았다.',
      cite: ['paper:lievens2016@Eq 8; Results, Resolution; Conclusion', 'paper:whale2016@Sec 4.5; Table 2'],
    },
    {
      type: 'callout',
      kind: 'lab',
      title: 'TS의 rain 대처',
      text: 'troubleshooting guide(TS)는 양성 아래로 퍼지는 rain의 원인으로 꼬인 DNA, 2차 구조, 표적 접근성, 농도 차이를 든다. 대처로 DNA 주형은 66 ng까지 쓸 수 있고 처음에는 5–10 ng을 권한다. RNA 주형은 real-time PCR Ct가 약 30인 양을 쓰라고 한다. 제조사도 자르지 않은 DNA를 well당 66 ng 이하로 넣으라고 해서 두 자료가 맞는다.',
      cite: ['lab:TS@3-20 Assay rain', 'mf:appguide@Ch.10 p.116'],
    },
    { type: 'papers', tags: ['threshold-rain'], text: 'threshold와 rain을 다룬 논문' },

    // ───────────────────────── EvaGreen
    { type: 'h', text: 'EvaGreen 결과 읽기', id: 'evagreen' },
    {
      type: 'p',
      text: '**EvaGreen은 채널 1 하나만 본다.** QX Manager의 Plate Information에서 supermix를 EvaGreen Supermix로 고르고, target의 Signal Ch1을 EvaGreen으로 둔다. 1D 그래프에서 자동 threshold를 확인하고 필요하면 손으로 정한다. 결과는 probe와 같이 1× 반응액의 copies/µL다.',
      cite: ['mf:eg-insert@Data Acquisition and Analysis steps 4–8', 'mf:qxm@p.58', 'mf:qxm@Table 17 p.70'],
    },
    {
      type: 'p',
      text: 'EvaGreen은 이중가닥 DNA에 붙는 염료라서 양성 droplet의 세기가 산물 길이와 PCR 효율에 따라 달라진다. 긴 산물일수록 밝다. primer-dimer나 엉뚱한 산물은 세기가 낮은 droplet으로 나타나고 NTC에서도 보인다. 이때 threshold를 primer-dimer 무리 위에 두면 primer를 다시 설계하지 않고도 표적만 셀 수 있다. Miotke 등의 실험에서 세기는 산물이 약 500 bp가 될 때까지 길이와 함께 커졌고, 그보다 길면 오히려 어두워지고 중간 droplet이 늘었다. genomic DNA를 많이 넣으면 음성 droplet의 바탕 형광이 올라가 두 무리가 가까워졌다.',
      cite: ['mf:appguide@Ch.2 p.44 Fig. 2.36', 'paper:miotke2014@Fig. 2; Results', 'paper:miotke2014@Fig. S-1'],
    },
    {
      type: 'callout',
      kind: 'tip',
      title: 'NTC의 신호가 primer-dimer인지 오염인지',
      text: 'NTC에 보이는 droplet의 세기를 시료의 양성과 비교한다. 세기가 낮은 무리는 primer-dimer 쪽이다. 시료 양성과 같은 세기라면 주형이나 증폭산물 오염일 가능성이 높다. 산물 길이를 다르게 하면 EvaGreen 한 채널에서도 두 표적이 세기로 갈려 네 무리가 생긴다. Plotka 등은 이렇게 만든 네 무리를 2D 그래프에서 손으로 나눴다.',
      cite: ['mf:appguide@Ch.2 p.44', 'mf:appguide@Ch.10 p.113', 'paper:miotke2014@Fig. 1; Fig. 3B', 'paper:plotka2017@Results, multiplex section; Fig 2B'],
    },
    {
      type: 'callout',
      kind: 'lab',
      title: 'TS의 EvaGreen 사례',
      text: 'troubleshooting guide(TS)는 EvaGreen에서 표적이 아닌 산물이 증폭되어 한 열이 포화된 사례를 적었다. 대처는 gradient로 annealing 온도를 맞추고 primer를 다시 설계하는 것이다. 제조사 안내처럼 primer-dimer 위에 threshold를 두는 방법도 함께 시도해 볼 수 있다.',
      cite: ['lab:TS@3-21', 'mf:appguide@Ch.2 p.44'],
    },

    // ───────────────────────── 4. 농도 계산
    { type: 'h', text: '4. 농도는 이렇게 계산된다', id: 'conc' },
    {
      type: 'p',
      text: '**화면의 농도는 1× 반응액 1 µL에 든 copies다.** 원래 시료의 농도가 아니다. 그래서 보고하기 전에 반드시 환산한다.',
      cite: ['mf:appguide@Ch.2 p.20', 'mf:appguide@Ch.3 p.49'],
    },
    {
      type: 'formula',
      expr: 'λ = −ln(1 − p) = −ln(N음성 ÷ N)      농도(copies/µL) = λ ÷ V(droplet)',
      vars: [
        { sym: 'p', text: '양성 droplet 비율 = 양성 수 ÷ 인정된 전체 droplet 수' },
        { sym: 'λ', text: 'droplet 하나에 든 평균 표적 수 (copies per droplet, CPD)' },
        { sym: 'N음성, N', text: '음성 droplet 수, 인정된 전체 droplet 수' },
        { sym: 'V(droplet)', text: 'droplet 하나의 부피. µL로 바꿔 넣는다 (1 nL = 0.001 µL)' },
      ],
      example: 'λ는 빈 droplet 비율에서 나온다. 그래서 한 droplet에 표적이 2개 이상 들어도 Poisson 분포로 보정된다. 두 경우를 나눠 본다. 빈 droplet이 하나도 없으면(N음성 = 0) 로그를 취할 수 없어 유한한 농도가 나오지 않는다. 빈 droplet이 조금이라도 남아 있으면 식으로 값은 나온다. 하지만 권장 상한을 넘으면 오차가 커진다. Bio-Rad 응용 가이드(QuantaSoft 기준)는 양성이 너무 많은 well에 No Call이 나온다고 적었다. Bio-Rad 예로 권장 상한인 droplet당 5 copies에서도 20,000개 중 빈 droplet이 약 134개 남는다. 빈 droplet이 거의 사라지는 것은 droplet당 약 8 copies 근처다.',
      cite: ['mf:appguide@Ch.1 p.7', 'mf:appguide@Ch.3 p.49', 'mf:appguide@Ch.3 p.54', 'mf:appguide@Ch.3 pp.52–55', 'mf:appguide@App. B pp.127–130'],
    },
    {
      type: 'formula',
      expr: 'V(droplet) = 0.85 nL = 0.00085 µL   (QuantaSoft 1.6.6.0320 이후, QX Manager 1.2 이하의 값)',
      vars: [
        { sym: '0.91 nL', text: 'QuantaSoft 1.3.2.0이 쓰던 설정값' },
        { sym: '0.85 nL', text: 'QuantaSoft 1.6.6.0320 이후 판(1.7.4 포함)과 QX Manager 1.2 이하가 쓰는 값. 이 장 계산기의 기본값' },
        { sym: '0.795 nL', text: 'QX Manager 2.0이 쓰는 값. 2.1부터는 0.85 nL와 둘 중 고른다(11절)' },
        { sym: '0.89 nL', text: 'Bio-Rad가 잰 값 (논문에 개인 교신으로 인용)' },
        { sym: '0.868 nL', text: '초기 시제품 generator에서 잰 값 (Pinheiro 등)' },
        { sym: '0.837 nL', text: 'QX100에서 잰 값. 이전 추정은 0.846 nL (Dong 등)' },
        { sym: '0.715–0.720 nL', text: 'QX100의 DG8 수동 generator, Supermix for Probes (no dUTP) (Košir 등)' },
        { sym: '0.739 nL', text: '자동 generator(AutoDG)에서 잰 값 (Košir 등)' },
        { sym: '0.778 nL', text: 'DG8, EvaGreen Supermix에서 잰 값 (Košir 등)' },
      ],
      example: 'Bio-Rad 설명 자료는 계산을 쉽게 보이려고 droplet을 약 1 nL로 어림한다. 실제 계산에는 제조사가 소프트웨어에 미리 넣어 둔 평균값이 쓰인다. 위 실측값은 모두 다른 연구의 장비에서 잰 값이라, 쓰는 장비의 droplet 부피와 같다고 볼 수 없다.',
      cite: ['paper:kosir2017@Introduction; Results, Droplet generators have an effect on droplet volume; Table 1; Fig. 2; Conclusions', 'paper:pinheiro2012@Results, Accuracy (droplet volume)', 'paper:pinheiro2012@Experimental Section (factory preset droplet volume)', 'paper:dong2015@Results, Evaluation of measurement uncertainty; Comparison of accuracy', 'mf:appguide@Ch.3 pp.50–51', 'paper:dmiqe2020@pp.1022–1023', 'mf:qxm@p.147'],
    },
    {
      type: 'callout',
      kind: 'warn',
      title: 'droplet 부피 가정이 절대 농도를 바꾼다',
      text: '농도는 droplet 부피에 반비례한다. 고정값이 실제보다 크면 농도는 낮게 나온다. Košir 등의 실험에서 0.85 nL 고정값으로 계산한 copy 수는 실측 부피로 계산한 값보다 약 13–16% 낮았다(DG8 15.9%, AutoDG 13.1%). 또 같은 generator에서도 EvaGreen droplet이 Probe droplet보다 컸다. 그래서 한 연구 안에서는 같은 프로그램 판과 같은 supermix로 비교한다. 쓰는 PC의 QX Manager 판과 droplet 부피 설정(System → System Settings → Instrument 탭의 Preferred Droplet Volume)을 확인해 기록한다(결과 파일로 확인하는 법은 11절). QuantaSoft 판마다 쓰는 droplet 부피는 Bio-Rad 공개 문서에서 찾지 못했으므로, 판 번호를 확인해 결과와 함께 기록한다.',
      cite: ['paper:dong2015@Introduction Eq 1', 'paper:kosir2017@Abstract; Results, Differences in copy-number determination; Table 2; Results, Supermix effect', 'paper:dmiqe2020@p.1023', 'mf:qxm@p.147'],
    },
    {
      type: 'callout',
      kind: 'warn',
      title: '농도가 너무 높으면 희석해서 다시',
      text: '반응액 1 µL당 5,000 copies를 넘기지 않는다. droplet당 약 5 copies가 권장 상한이다. 모든 droplet이 양성이면 Poisson 보정을 할 수 없어 농도를 낼 수 없다. troubleshooting guide(TS)도 거의 모든 droplet이 양성이면 처음 주형이 너무 많은 것이니 농도를 다시 맞추라고 한다. 다만 NTC의 음성 droplet까지 밝다면 주형이 아니라 probe 분해나 assay 성분끼리의 반응을 의심한다.',
      cite: ['mf:appguide@Ch.3 p.49 Note', 'mf:appguide@Ch.3 p.54', 'mf:appguide@Ch.10 p.114', 'lab:TS@3-16'],
    },
    { type: 'calc', id: 'conc' },
    {
      type: 'p',
      text: '계산기의 95% 범위는 양성 droplet 비율의 정확 이항 구간(Clopper–Pearson)을 농도로 바꾼 값이다. droplet 수에서 오는 오차만 들어 있고 피펫·추출 오차는 빠져 있다. QX Manager가 신뢰구간을 내는 정확한 식은 확인하지 못했으므로 화면 값과 조금 다를 수 있다. 양성이 0개여도 95% 범위의 상한은 0이 아니다. 아래 6절의 Milbury 식을 참고한다.',
      cite: ['mf:appguide@Ch.3 p.56', 'mf:appguide@App. B pp.127–130', 'paper:milbury2014@Sec 3.3; Table 5'],
    },

    // ───────────────────────── 5. 환산
    { type: 'h', text: '5. 원래 시료 단위로 바꾸기', id: 'backcalc' },
    {
      type: 'p',
      text: '**반응액 농도에 "주형을 섞어 만든 총부피 ÷ 넣은 주형 부피"를 곱하면 주형 1 µL당 copies가 된다.** 여기에 DNA를 녹여 낸 부피와 시료 무게를 넣으면 시료 전체나 1 g당 값으로 넓힐 수 있다. dMIQE 지침도 결과를 추출물 단위 부피당 농도로 보고하기를 권하고, 체액 부피 같은 다른 분모도 쓸 수 있다고 한다.',
      cite: ['mf:appguide@Ch.3 p.51', 'paper:dmiqe2020@p.1022 Eq 3', 'paper:dmiqe2020@p.1020'],
    },
    {
      type: 'formula',
      expr: 'C(주형, copies/µL) = C(반응, copies/µL) × V(만든 총부피) ÷ V(주형)',
      vars: [
        { sym: 'C(반응)', text: 'QX Manager가 보여 준 농도' },
        { sym: 'V(만든 총부피)', text: '주형까지 섞어 실제로 만든 반응액의 총부피 (µL). 카트리지에 넣은 양이 아니다' },
        { sym: 'V(주형)', text: '그 총부피 안에 넣은 주형 부피 (µL)' },
        { sym: 'C(주형)', text: '반응에 넣은 주형 용액의 농도. 주형을 희석해 넣었다면 희석액의 농도이고, 원액 농도는 희석배수를 더 곱해야 나온다' },
      ],
      example: 'Bio-Rad 예: 시료 10 µL + supermix 12.5 µL + assay 2.5 µL = 25 µL를 만들고 20 µL를 카트리지에 넣었다. 화면 값이 8 copies/µL면 원래 시료는 8 × 25 ÷ 10 = 20 copies/µL이고, 시료 10 µL 전체에는 200 copies가 있었다.',
      cite: ['mf:appguide@Ch.3 p.51', 'mf:appguide@Ch.3 p.49 Note'],
    },
    {
      type: 'callout',
      kind: 'tip',
      title: '총부피는 실제로 만든 양, 카트리지 부피는 넣지 않는다',
      text: '총부피와 주형 부피는 **같은 반응액에서** 짝지어 쓴다. 3장 예처럼 master mix 20 µL에 주형 2 µL를 넣어 22 µL를 만들었다면 22 ÷ 2를 곱한다. 이때 20 ÷ 2를 곱하면 원래 농도가 낮게 나온다. 모든 성분을 1.1배로 늘릴 때 주형도 1.1배 늘렸다면 비율이 그대로라 20 µL 조성으로 계산해도 같다. V(주형)에는 실제로 넣은 주형 부피를 쓴다. 카트리지에 넣은 20 µL는 계산에 들어가지 않는다. 위 Bio-Rad 예에서도 그랬다. 결과표의 well당 copies 칸(열 이름 Copies/20µLWell)은 농도에 20 µL를 곱한 값이다. 이것은 반응액 20 µL 안의 양이지 원래 시료의 양이 아니고, 합친 well에는 나오지 않는다.',
      cite: ['mf:appguide@Ch.2 p.17', 'mf:appguide@Ch.3 p.51', 'mf:reader@Sec 3.3.3 p.19'],
    },
    {
      type: 'formula',
      expr: 'copies/g = C(주형) × D × V(용출) ÷ m(시료)',
      vars: [
        { sym: 'D', text: '주형을 희석해서 넣었다면 그 희석배수 (희석하지 않았으면 1)' },
        { sym: 'V(용출)', text: 'DNA나 RNA를 녹여 낸 전체 부피 (µL)' },
        { sym: 'm(시료)', text: '추출에 쓴 시료 무게 (g). 부피로 받은 시료면 mL를 넣어 copies/mL로 낸다' },
      ],
      example: '단위만 따라가면 된다. copies/µL × µL = copies이고, copies ÷ g = copies/g이다. C(주형) × D × V(용출)까지가 시료 하나에서 얻은 전체 copies다.',
      cite: ['paper:dmiqe2020@p.1022 Eq 3', 'paper:pinheiro2012@Experimental Section eqs 1–3', 'mf:appguide@Ch.3 p.51'],
    },
    {
      type: 'callout',
      kind: 'warn',
      title: '1 g당 값은 추출로 다 회수했다고 가정한 값이다',
      text: '추출에서 DNA가 다 회수되지는 않는다. Plotka 등이 양을 아는 염색체 DNA와 plasmid DNA를 각각 실리카 칼럼에 넣어 보니, 염색체 DNA는 45.4–48.7%, plasmid는 81.37–92.27%가 회수되었다. 대장균 DNA를 두 방법으로 추출해 잰 plasmid copy 수(염색체당)는 칼럼 추출에서 약 20.5, bead-beating 추출에서 약 7.3이었다. 저자들은 이 회수율 차이가 원인일 수 있다고 보았다. 그래서 추출 키트, 시료 양, 용출 부피를 결과와 함께 적고, 비교는 같은 추출법끼리 한다.',
      cite: ['paper:plotka2017@Results, effect of DNA isolation method; Fig 4', 'paper:plotka2017@Results, PCN determination; Fig 1D', 'paper:dmiqe2020@pp.1024–1025'],
    },

    // ───────────────────────── 6. 오차와 신뢰구간
    { type: 'h', text: '6. 오차와 신뢰구간', id: 'ci' },
    {
      type: 'p',
      text: '**오차 막대는 기본으로 95% 신뢰구간(confidence interval, CI)이다.** 오차는 두 가지다. technical error(Poisson error)는 한 well이나 합친 well의 droplet 수만으로 계산한 이론 오차다. total error는 technical error와 반복 well 평균의 표준오차(SEM) 중 큰 값이다. QX Manager는 기본으로 Poisson 95%를 보여 주고, 차트에서 오차 모델과 신뢰수준(95% 또는 68%)을 바꿀 수 있다. Bio-Rad 응용 가이드는 오차를 작게 잡지 않도록 대부분 total error를 보고하라고 권한다.',
      cite: ['mf:appguide@Ch.3 p.56', 'mf:qxm@p.144', 'mf:qxm@Table 30 p.120'],
    },
    {
      type: 'formula',
      expr: 'SD = √M      CV = 1 ÷ √M',
      vars: [
        { sym: 'M', text: '반응에 든 표적 분자 수의 기댓값' },
        { sym: 'CV', text: '변동계수 (coefficient of variation)' },
      ],
      example: '큰 시료에서 일부만 떠 올 때 생기는 subsampling 오차다. Bio-Rad 예: 혈액 5 L에 100,000 copies가 있으면 5 mL에는 평균 100 copies가 담긴다. 5 mL씩 100번 떠내면 약 16%는 90개 미만, 약 16%는 110개를 넘는다. 이 오차는 표적이 적을 때 크고, droplet을 더 만들어도 줄지 않는다. 표적이 많을 때는 droplet에 나누는 데서 오는 partitioning 오차가 커진다. droplet 10,000개 기준으로 CV가 2.5% 아래인 구간은 droplet당 0.17–5.1 copies다.',
      cite: ['mf:appguide@App. B pp.127–130'],
    },
    {
      type: 'callout',
      kind: 'why',
      title: 'Poisson 신뢰구간만 믿으면 안 되는 이유',
      text: 'Poisson 오차에는 피펫, 희석, 추출에서 생기는 변동이 들어 있지 않다. Lievens 등은 같은 시료를 48번 따로 희석해 쟀다. 표적이 많을 때 Poisson 신뢰구간이 48개 측정값의 중앙값을 포함한 비율은 25%뿐이었다. 반복 측정의 SD로 구간을 잡으면 93.75%가 포함했다. Bio-Rad도 같은 시료의 반복 well은 95%가 Poisson 오차 막대 안에서 맞아야 하며, 그렇지 않으면 혼합 부족이나 PCR 기기의 온도 불균일을 의심하라고 한다.',
      cite: ['paper:dmiqe2020@p.1023', 'paper:lievens2016@Results, On the usefulness of Poisson confidence intervals; S6 Fig; Fig 10', 'mf:appguide@Ch.10 p.116'],
    },
    {
      type: 'callout',
      kind: 'tip',
      title: '반복은 추출부터',
      text: 'Lievens 등은 시료를 둘로 나눠 각각 추출하고, 추출물마다 두 번씩 재서 결과 네 개를 얻으라고 했다. 구간은 평균 ± 1.96 × SD로 잡는다. 저자들도 어림으로 잡은 구간이라고 했지만, 분석 과정 전체의 변동은 Poisson 구간보다 잘 담는다고 보았다. dMIQE 지침도 가능하면 추출부터 반복해 무작위 오차를 보고하라고 권한다.',
      cite: ['paper:lievens2016@Results, An improved strategy for dPCR confidence intervals; Conclusion', 'paper:dmiqe2020@p.1020'],
    },
    {
      type: 'formula',
      expr: '95% 하한 = CHIINV(0.975, 2Np) ÷ 2      95% 상한 = CHIINV(0.025, 2Np + 2) ÷ 2',
      vars: [
        { sym: 'Np', text: '센 양성 droplet 수' },
      ],
      example: 'Milbury 등은 양성이 20개 미만으로 적을 때 정규 근사 대신 이 Poisson(카이제곱) 식을 Excel에서 쓰라고 했다. 양성이 20개를 넘고 양성 비율이 작으면 Np ± 1.96 × √Np로 어림할 수 있다. 이 식은 센 양성 수의 구간이다. **양성이 0개일 때는 하한을 0으로 따로 둔다.** 자유도가 0이라 Excel의 CHIINV가 계산되지 않기 때문이다. 상한은 식 그대로 구하며 0보다 크다. 그래서 양성이 0개여도 표적이 없다고 단정할 수 없다. 저자들은 이항분포를 쓰는 온라인 계산기도 소개했다.',
      cite: ['paper:milbury2014@Sec 3.3; Table 5'],
    },

    // ───────────────────────── 7. merge
    { type: 'h', text: '7. 여러 well 합치기(merge)', id: 'merge' },
    {
      type: 'p',
      text: '같은 시료를 여러 well에 나눠 돌렸다면 **Merge로 droplet을 합쳐 한 실험처럼 계산할 수 있다.** droplet이 많아져 신뢰구간이 좁아지고, 희귀 표적의 검출 한계를 낮출 때 쓴다. QX Manager 설명서는 well 설정이 서로 같아야 합칠 수 있다고 적었고, 차트 도구에서 Show merged, Show individual, Show both로 보기를 바꾼다. 어느 칸까지 같아야 하는지와 대소문자를 가리는지는 **확인 필요**다. 예전 QuantaSoft는 Sample Name, Experiment, Target Name, Target Type, Supermix가 대소문자까지 모두 같아야 합쳤고, 합친 결과는 채운 기호, 한 well 결과는 빈 기호로 그렸다. 희귀 표적 판정에서는 양성 droplet 수를 well 전체에서 더하고, 음성 대조 well도 비슷한 수만큼 돌린다.',
      cite: ['mf:appguide@Ch.2 p.22', 'mf:appguide@Ch.5 pp.72–75', 'mf:qxm@Table 35 p.143', 'mf:reader@Sec 3.1.2 p.12', 'mf:reader@Sec 3.1.1 step 2 p.11', 'mf:reader@Fig. 20 p.19', 'paper:hindson2011@Experimental, Quantitation of Cell-Free Fetal and Total DNA'],
    },
    {
      type: 'callout',
      kind: 'warn',
      title: '합치기 전에 well을 하나씩 본다',
      text: 'Merge는 well 사이의 차이를 가린다. Lievens 등의 희귀 표적 실험(독립 희석 48개)에서 well을 더 합칠수록 Poisson 신뢰구간이 측정값 중앙값을 포함하는 비율이 93.75%에서 81.25%, 75%, 70.83%로 떨어졌다. 그래서 각 well 값이 서로 오차 막대 안에서 맞는지 먼저 보고 합친다. 정량 결과에는 반복 well의 변동(total error)을 함께 적는다.',
      cite: ['paper:lievens2016@Fig 9; S6 Fig', 'mf:appguide@Ch.10 p.116', 'mf:appguide@Ch.3 p.56'],
    },

    // ───────────────────────── 8. 대조군과 검출 한계
    { type: 'h', text: '8. 대조군, NTC 양성, 검출 한계', id: 'controls' },
    {
      type: 'p',
      text: '**NTC에 양성 droplet이 몇 개 있다고 실험이 곧 실패는 아니다.** 그 수를 기록하고 시료 판정의 기준으로 쓴다. 반대로 저농도 시료에서 양성 droplet 1–2개만으로 "검출"이라고 하지 않는다. Pinheiro 등의 실험에서도 NTC에 양성 droplet이 두 실험에서 각각 약 3개, 약 2개 나왔고, 저자들은 반응액을 만들 때 생긴 낮은 수준의 오염일 수 있다고 보았다.',
      cite: ['mf:appguide@Ch.5 p.75', 'paper:milbury2014@Sec 4.2.1', 'paper:pinheiro2012@Experimental Section, Linearity and Precision; Comparison of DNA Concentration'],
    },
    {
      type: 'table',
      caption: '대조군 종류와 쓰임',
      head: ['대조군', '내용', '보는 것'],
      rows: [
        ['NTC (비주형 대조군)', '반응액과 primer·probe에 주형 대신 물', '시료 간 오염, 증폭산물 오염'],
        ['음성 대조', '표적만 없는 같은 종류의 DNA나 RNA', '특이도, 낮은 수준의 거짓 양성 빈도'],
        ['양성 대조', '실제 시료와 복잡도·농도가 비슷한 표적', '반응이 됐는지, threshold 위치'],
        ['내부 양성 대조 (IPC)', '시료와 같은 반응에 넣는 대조 표적', '음성 결과가 진짜인지 (억제·실패 배제)'],
        ['no-RT 대조', 'RNA 실험에서 역전사를 뺀 반응', 'DNA 오염'],
      ],
      cite: ['paper:dmiqe2020@p.1020', 'paper:dmiqe2020@p.1025', 'mf:appguide@Ch.5 p.72'],
      note: '저농도 분석일수록 NTC를 여러 개 두고 시료 사이에 무작위로 배치한다. 희귀 변이 분석의 음성 대조는 시료 중 가장 많이 넣은 양만큼의 야생형 DNA로 만든다.',
    },
    {
      type: 'p',
      text: 'Bio-Rad의 판정 기준은 이렇다. 음성 대조 well 하나에서 양성이 0개였다면, 시료를 양성이라 부르려면 실제로 **센** 양성 droplet이 **3개 이상**이어야 한다. 이 3개는 한 well에 있어도 되고 합친 well 전체에 있어도 된다. 이 규칙은 NTC도 0개라는 전제다. NTC가 0이 아니면 그 거짓 양성 비율을 판정에 반영해야 한다.',
      cite: ['mf:appguide@Ch.5 p.75'],
    },
    {
      type: 'callout',
      kind: 'why',
      title: '같은 "3개", 다른 뜻',
      text: 'Milbury 등도 3이라는 숫자를 썼지만 뜻이 다르다. 거짓 양성이 전혀 없는 assay라도 시료에 진짜 표적이 **평균** 3개 이상 들어 있어야, 하나도 못 보고 음성으로 판정할(위음성) 확률이 5% 아래가 된다는 계산이다. Bio-Rad의 3개는 실제로 센 양성 수로 판정하는 기준이다. Milbury 등의 3개는 시료에 들어 있는 표적 수의 평균이다. 평균이 3개여도 실제로 세는 양성은 0개, 1개, 2개일 수 있다.',
      cite: ['paper:milbury2014@Sec 4.2.1; Table 6', 'mf:appguide@Ch.5 p.75'],
    },
    {
      type: 'callout',
      kind: 'warn',
      title: '세균 16S처럼 흔한 표적은 시약에서도 신호가 난다',
      text: 'Huang 등은 16S 표적이 없는 반응(물 NTC, 진균·사람 DNA)에서도 16S 양성이 반응 1 µL당 약 1–2 copies 나왔고, LoB(공시료 한계)를 약 2 copies/µL로 잡았다. Bio-Rad 기술지원은 Supermix for Probes에 제조 과정에서 남은 대장균 DNA가 미량 들어 있다고 답했다. Sze 등의 실험에서도 물 NTC의 16S 값이 0.55 ± 0.28 copies/µL로 0이 아니었다. 16S나 세균 공통 유전자를 잴 때는 NTC 값을 따로 기록하고, LoB를 정해 시료와 비교한다.',
      cite: ['paper:huang2026@Results, Specificity; Fig 2 legend', 'paper:sze2014@Results; Fig 2A'],
    },
    {
      type: 'formula',
      expr: 'LoB = 평균(공시료) + 1.645 × SD(공시료)      LoD = LoB + 1.645 × SD(저농도 시료)',
      vars: [
        { sym: 'LoB', text: '공시료 한계(limit of blank). 표적 없는 시료를 반복했을 때 나올 것으로 보는 가장 높은 값(보통 공시료 측정값의 5%만 이 값을 넘게 정함)' },
        { sym: 'LoD', text: '검출 한계(limit of detection). 믿을 만하게 검출되는 가장 낮은 농도. 정량까지 된다는 보장은 없다' },
        { sym: 'LoQ', text: '정량 한계(limit of quantitation). 정해 둔 정밀도로 정량되는 가장 낮은 농도. LoD와 같거나 그보다 높다' },
      ],
      example: 'Bio-Rad 팁 자료가 소개한 CLSI EP17 방식이다. 공시료와 저농도 시료를 여러 번 반복해 잰 값으로 계산한다.',
      cite: ['mf:tips@p.2 Limit of Detection'],
    },
    {
      type: 'formula',
      expr: 'Λ = 0 → LoB 0, LoD 3   |   Λ 0–0.05 → LoB 1, LoD 5   |   Λ > 0.05 → LoB = Λ + 1.645√Λ + 0.8,  LoD = (1.645 + √(1.645² + 4 × LoB))² ÷ 4',
      vars: [
        { sym: 'Λ', text: '음성 대조 well 하나당 평균 거짓 양성 수. p값을 구할 때는 시료마다 그 시료의 야생형 DNA 양에 맞춰 다시 구한다' },
        { sym: 'LoB, LoD', text: 'LoB는 공시료 측정값으로 정한 판정 경계로, 센 양성 수가 이보다 많아야 양성이다. LoD는 측정값이 LoB를 95% 확률로 넘는 실제 평균 표적 수다. 정수가 아니면 올림한다' },
      ],
      example: 'Milbury 등의 방식이다. 시료가 음성 대조와 다른지는 Excel에서 p = 1 − POISSON.DIST(관측 양성 수 − 1, Λ, TRUE)로 본다. 예: 야생형 DNA 양에 맞춘 기대 거짓 양성 수 Λ가 39인 시료에서, 추정한 변이 분자 45개는 p = 0.17로 음성 대조와 구별되지 않았다. 다른 플랫폼(RainDance) 연구지만 통계 방법은 그대로 쓸 수 있다.',
      cite: ['paper:milbury2014@Sec 3.5; Fig 6; Table 6', 'paper:milbury2014@Sec 3.4; Eq 14; Table A5'],
    },
    {
      type: 'table',
      caption: '검출 한계를 정한 다른 방법',
      head: ['방법', '계산', '출처'],
      rows: [
        ['NTC 기반', 'LOD = NTC 평균 + 2.479 × NTC의 SD (99% 신뢰)', 'Hindson 등 2013'],
        ['희석 계열 기반', '음성 시료로 LoB를 정하고, 세 반복이 모두 음성과 구별되는 마지막 희석을 LoD로 잡음', 'Huang 등 2026'],
        ['음성 시료 수', 'CLSI EP17 권고대로 음성 시료 60개 이상을 기준으로 삼음', 'Milbury 등 2014'],
      ],
      cite: ['paper:hindson2013@Online Methods', 'paper:huang2026@Methods, Analytic specificity and sensitivity', 'paper:milbury2014@Sec 3.4', 'paper:milbury2014@Sec 4.1.1'],
      note: 'Milbury 등의 실험에서 NTC는 거짓 양성이 없었지만, 표적 없는 야생형 DNA 음성에서는 신호가 꾸준히 나왔다. 검출 한계를 주장하려면 NTC만이 아니라 실제 시료와 같은 배경의 음성 대조가 필요하다.',
    },
    {
      type: 'callout',
      kind: 'lab',
      title: 'NTC 양성 대처: TS와 제조사가 다른 점',
      text: 'troubleshooting guide(TS)는 NTC 양성의 원인으로 오염, 그리고 primer와 분해된 probe의 교차 반응을 든다. 대처로 새 probe를 쓰고, TE buffer 대신 증류수(D.W)로 녹여 −20 °C에 두라고 한다. Bio-Rad Applications Guide는 음성 droplet까지 밝아지는 문제의 원인으로, 완충되지 않은 물에 4 °C로 오래 둔 probe의 가수분해를 든다. 그래서 probe를 10 mM Tris(pH 8.0–8.5)로 녹여 −20 °C에 두라고 한다. 두 자료가 다르므로 probe 보관법은 **확인 필요**다. 오염 대처(앰플리콘 없는 곳에서 준비, 카트리지·gasket·팁 재사용 금지)는 두 자료가 같다.',
      cite: ['lab:TS@3-22', 'lab:TS@3-1', 'mf:appguide@Ch.10 p.114', 'mf:appguide@Ch.10 p.113'],
    },
    { type: 'papers', tags: ['controls-lod'], text: '대조군과 검출 한계를 다룬 논문' },

    // ───────────────────────── 9. CNV와 비율
    { type: 'h', text: '9. CNV와 비율(fractional abundance)', id: 'cnv' },
    {
      type: 'p',
      text: '**복제수 변이(copy number variation, CNV)는 표적(FAM)과 기준 유전자(HEX/VIC)를 한 well에서 함께 재고, 두 농도의 비에 기준 유전자의 copy 수를 곱한다.** QX Manager에서 Experiment Type을 CNV로 두어야 Copy Number 차트가 나온다. 이 설정은 데이터를 읽은 뒤에도 Analysis 화면에서 바꿀 수 있다. 기준 assay의 Target Type은 Reference로 두고, Reference Copies(기본 2)를 확인한다.',
      cite: ['mf:appguide@Ch.4 p.59', 'mf:appguide@Ch.4 p.61', 'mf:qxm@Table 14 p.64', 'mf:qxm@Table 30 p.121', 'mf:qxm@p.71', 'mf:qxm@p.149'],
    },
    {
      type: 'formula',
      expr: 'CN = (A ÷ B) × N(B)',
      vars: [
        { sym: 'A', text: '표적 농도' },
        { sym: 'B', text: '기준 유전자 농도' },
        { sym: 'N(B)', text: '유전체 하나에 든 기준 유전자 copy 수. 보통 2이고, QX Manager에서는 Reference Copies(기본 2)로 넣는다' },
      ],
      example: 'CN 오차 막대도 기본으로 95% 신뢰구간이다. 계산 예(숫자는 설명용): 표적 FAM 330 copies/µL, 기준 유전자 HEX 220 copies/µL, 기준이 diploid당 2 copy면 CN = 330 ÷ 220 × 2 = 3.0이다.',
      cite: ['mf:appguide@Ch.4 p.59', 'mf:appguide@Ch.4 p.61'],
    },
    {
      type: 'callout',
      kind: 'why',
      title: '이웃한 CN을 가르려면',
      text: '측정값은 3.0처럼 딱 떨어지지 않는다. CN 2와 3은 농도 차이가 50%라 가르기 쉽고, 5와 6은 20%뿐이라 어렵다. Bio-Rad 예에서는 ddPCR이 CN 5와 6을 되풀이해 갈랐고, 가를 수 있는 정도는 농도 차이와 well에 넣은 DNA 양에 달려 있다고 적었다. 그래서 CN 값과 함께 95% 신뢰구간 폭을 본다. 구간이 넓으면 well을 더 돌려 합치거나 DNA를 더 넣는다. 몇 이상을 몇 copy로 부를지는 assay마다 검증한 기준을 쓴다(확인 필요).',
      cite: ['mf:appguide@Ch.4 p.57', 'mf:appguide@Ch.4 Fig. 4.1–4.2 p.58', 'mf:appguide@Ch.4 p.61'],
    },
    {
      type: 'formula',
      expr: 'Ratio = a ÷ b      분획 비율(fractional abundance) = a ÷ (a + b)',
      vars: [
        { sym: 'a', text: '표적(Unknown) 농도. 두 채널이 모두 Unknown이면 채널 1' },
        { sym: 'b', text: '기준(Reference) 농도. 두 채널이 모두 Unknown이면 채널 2' },
      ],
      example: 'Ratio 탭과 Concentration 그래프의 보조 축(Y2)에서 볼 수 있고, duplex 반응에서만 나온다. 희귀 변이 분석에서는 2D의 네 무리를 바르게 나눠야 분획 비율이 맞는다.',
      cite: ['mf:reader@Sec 3.3.3 Fig. 20 p.19', 'mf:reader@Sec 3.3.5 p.20', 'mf:appguide@Ch.4 p.61', 'mf:appguide@Ch.5 p.73'],
    },
    {
      type: 'list',
      items: [
        { text: '**제한효소로 genomic DNA를 자른다.** 나란히 붙은 copy가 서로 다른 droplet에 들어가야 제대로 센다. 효소는 표적과 기준 산물 안을 자르지 않는 것으로 고른다.', cite: ['mf:appguide@Ch.4 p.61', 'mf:appguide@Ch.4 p.62', 'mf:appguide@Ch.3 p.48'] },
        { text: '**표적과 기준 산물 길이를 비슷하게 한다.** 조각난 시료에서 한쪽만 덜 잡히면 비가 정수에서 벗어난다.', cite: ['mf:appguide@Ch.4 p.60'] },
        { text: '**넣는 양을 맞춘다.** 사람 DNA에서 복제수가 10 이하면 기준 유전자가 droplet당 0.2–1.0 copies가 되도록 well당 10–66 ng을 넣는다. 복제수가 10을 넘으면 15 ng 미만으로 넣는다.', cite: ['mf:appguide@Ch.4 p.64'] },
        { text: '**같은 DNA 조각에 이어 붙은 표적은 Poisson 가정을 깬다.** 복제수가 낮게 나오거나 둘 다 양성인 droplet이 지나치게 많아진다.', cite: ['paper:whale2016@Sec 1.2; Sec 4.1'] },
      ],
    },
    {
      type: 'callout',
      kind: 'why',
      title: '비율은 droplet 부피 가정에 강하다',
      text: '두 표적을 같은 반응에서 재면 droplet 부피 가정이 두 값에 똑같이 들어가 비에서 상쇄된다. Košir 등의 실험에서 고정 부피와 실측 부피 중 무엇을 써도 비율은 같았고, Pinheiro 등의 duplex 비율 불확도는 2.8%였다. 다만 추출이 두 표적을 다르게 회수하면 비율도 달라진다. 미생물 예로 Plotka 등은 plasmid 유전자(bla)를 염색체 유전자(dxs)로 나눠 plasmid copy 수를 냈는데, 추출법에 따라 값이 크게 달랐다.',
      cite: ['paper:kosir2017@Results, GM% paragraph', 'paper:pinheiro2012@Table 1', 'paper:plotka2017@Introduction; Fig 1D', 'paper:plotka2017@Results, effect of DNA isolation method'],
    },

    // ───────────────────────── 10. 보고
    { type: 'h', text: '10. 결과에 적을 것', id: 'report' },
    {
      type: 'p',
      text: '**숫자 하나만 남기지 말고, 그 숫자를 믿을 근거를 같이 적는다.** dMIQE 지침이 dPCR 결과에 요구하는 최소 정보를 실험 기록 항목으로 옮겼다.',
      cite: ['paper:dmiqe2020@pp.1024–1026; Supplemental Table 1'],
    },
    {
      type: 'list',
      ordered: true,
      items: [
        { text: 'QX Manager 판과 계산에 쓴 droplet 부피', cite: ['paper:dmiqe2020@p.1023', 'mf:qxm@p.147'] },
        { text: 'well마다 인정된 droplet 수 (평균과 범위)', cite: ['paper:dmiqe2020@p.1026'] },
        { text: 'threshold 값과 정한 방법 (자동인지 손인지, 어떤 대조를 봤는지). 대조군 그래프와 threshold 화면을 저장한다.', cite: ['paper:dmiqe2020@p.1022'] },
        { text: '양성·음성·전체 droplet 수, copies/µL와 95% 신뢰구간. 이 농도가 반응액 기준임을 밝힌다.', cite: ['mf:appguide@Ch.2 p.20', 'mf:appguide@Ch.3 p.56'] },
        { text: '환산한 값(주형 µL당, 시료당, g당)과 계산에 쓴 부피, 희석배수, 추출 키트, 용출 부피', cite: ['paper:dmiqe2020@p.1022 Eq 3', 'paper:dmiqe2020@pp.1024–1025'] },
        { text: '반복 수와 반복 사이의 변동 (total error)', cite: ['mf:appguide@Ch.3 p.56', 'paper:dmiqe2020@p.1023'] },
        { text: 'NTC, 음성, 양성 대조 결과와 판정 기준 (양성 droplet 3개 규칙, LoB·LoD 등)', cite: ['mf:appguide@Ch.5 p.75', 'paper:dmiqe2020@p.1020'] },
        { text: '비율이나 분획 비율로 보고해도 각 표적의 λ(droplet당 copies)와 copies/µL를 같이 적는다.', cite: ['paper:dmiqe2020@p.1020', 'paper:dmiqe2020@p.1026'] },
        { text: '원자료를 보관한다. 결과 파일(.qlp)과 내보낸 표(.csv)를 함께 저장한다. Options의 Export Amplitude and Cluster Data로 droplet별 세기를 내보내 두면 나중에 다시 분석할 수 있다.', cite: ['mf:reader@Ch.3 intro p.9', 'mf:reader@Sec 3.1.3 p.13', 'paper:lievens2016@Data processing; S2 File', 'paper:dmiqe2020@p.1024'] },
      ],
    },


    // ───────────────────────── 11. 결과 파일
    { type: 'h', text: '11. 결과 파일(QX Manager CSV) 읽기', id: 'qxm' },
    {
      type: 'p',
      text: '**QX Manager 결과는 CSV로 내보내 읽는다.** 절대 정량 실험이면 Experiment 칸에 QuantaSoft의 ABS 대신 DQ(Direct quantification)가 적힌다. QX Manager는 QuantaSoft 1.4–1.7판에서 만든 ABS 실험을 DQ로 바꿔 읽고, QuantaSoft 파일(.qlp)을 열면 .ddpcr로 저장한다. 국문 퀵가이드(QG)와 논문, 예전 자료에는 QuantaSoft 이름이 남아 있어서 아래 표에 둘을 맞대어 두었다.',
      cite: ['mf:qxm@Table 14 p.64', 'mf:qxm@Table 13 p.50', 'mf:qxm@Table 30 p.119'],
    },
    {
      type: 'table',
      caption: 'QuantaSoft와 QX Manager에서 이름이 다른 것',
      head: ['항목', 'QuantaSoft', 'QX Manager'],
      rows: [
        ['절대 정량 실험', 'ABS', 'DQ'],
        ['결과 파일', '.qlp', '.ddpcr (.qlp도 열림)'],
        ['대조 표시', 'Well Editor의 Type (Ch1 NTC 등)', 'Sample Type: Unknown, NTC, Pos Ctrl, Neg Ctrl'],
        ['기준 유전자', 'Type을 Reference로', 'Target Type을 Reference로'],
        ['채널 2 색', 'Run에서 dye set을 FAM/HEX나 FAM/VIC로', '표적마다 Signal Ch2를 HEX나 VIC로'],
        ['양성 대조로 threshold 정하기', '양성 대조 well에서 정해 다른 well에 적용', 'Sample Type을 Pos Ctrl로 두면 자동 threshold의 Positive Control Wells 방식을 쓸 수 있음'],
      ],
      cite: ['mf:reader@Sec 3.1.1 p.11', 'mf:reader@Sec 3.2 p.13', 'mf:qxm@Table 14 p.64', 'mf:qxm@p.50', 'mf:qxm@pp.62, 67', 'mf:qxm@Table 17 p.70', 'mf:qxm@p.206', 'mf:qxm@Table 33 p.132'],
      note: 'QX Manager에서는 HEX와 VIC를 서로 바꿔 고를 수 있다. QuantaSoft의 dye set 고르기에 해당하는 단계는 QX Manager 설명서에 없다.',
    },
    {
      type: 'table',
      caption: 'CSV에서 먼저 볼 열',
      head: ['열', '뜻', '판정에 쓰는 법'],
      rows: [
        ['Status', 'OK, CHECK, Multi, Manual 중 하나', 'CHECK면 농도를 그대로 옮기지 않는다'],
        ['Status Reason', 'CHECK인 이유(예: 자동 분석 실패, droplet 수 부족)', '이유에 따라 아래 순서로 처리'],
        ['Accepted Droplets', '품질 검사를 통과한 droplet 수', '10,000개 미만이면 다시 실험'],
        ['Positives, Negatives', '표적이 든 droplet 수, 없는 droplet 수', '양성 3개 규칙, NTC와 비교'],
        ['Conc(copies/µL)', '최종 반응액 1 µL당 copy 수', '원래 시료 단위로 환산'],
        ['Copies/20µLWell', '20 µL 기준으로 바꾼 값', '반응당 copy 수 확인'],
        ['PoissonConfMax, PoissonConfMin', 'Poisson 95% 신뢰구간의 위와 아래', '보고서에 같이 적기'],
        ['TotalConfMax, TotalConfMin', '합친 well(merge)의 95% 신뢰구간', '반복 사이 변동까지 본 값'],
        ['Threshold1', '첫째 threshold 값', '대조 well과 같은 값인지 확인'],
        ['SampleType, TargetType, Supermix, DyeName(s)', '설정한 값', '실제로 넣은 것과 맞는지 확인'],
        ['Dilution Factor, Absolute Concentration', '희석배수, 그리고 그것을 농도에 곱한 값', '희석배수와 단위(Units)를 넣었을 때만 채워진다'],
      ],
      cite: ['mf:qxm@Table 30 pp.119–124', 'mf:qxm@p.66', 'mf:qxm@p.144', 'mf:appguide@Ch.5 p.75'],
      note: 'QX Manager 설명서는 화면의 Data Table 열을 설명하고, CSV 머리글이 같다고 따로 적지는 않았다. 내보낸 CSV의 머리글은 직접 확인한다.',
    },
    {
      type: 'steps',
      items: [
        { title: 'droplet 수부터', text: 'Status Reason이 droplet 수 부족(10,000개 미만)이면 농도를 쓰지 않는다. PCR 뚜껑, 카트리지, 피펫팅 같은 원인을 찾아 다시 한다.', cite: ['mf:qxm@Table 30 p.119', 'mf:appguide@Ch.5 p.73', 'lab:TS@3-6'] },
        { title: '자동 분석 실패', text: '자동 분석 실패는 프로그램이 이 well의 양성과 음성을 스스로 나누지 못했다는 뜻이다. 실험이 실패했다는 뜻은 아니다. 분석 프로그램에서 1D 그래프를 열어 무리가 몇 개인지 본다.', cite: ['mf:reader@Sec 3.3 Note p.15', 'mf:qxm@Table 30 p.119'] },
        { title: '양성 대조의 threshold', text: '양성 대조 well에서 두 무리 사이에 threshold를 두고, 같은 assay의 well에 같은 값을 적용한다. 손으로 정하면 Status가 Manual로 바뀐다.', cite: ['paper:dmiqe2020@Experimental controls and calibration, p.1020', 'mf:qxm@pp.137–139', 'mf:qxm@Table 30 p.119'] },
        { title: 'No Call과 0을 가린다', text: '농도 칸이 비었거나 No Call이면 계산하지 않은 것이다. threshold를 두고 센 양성이 0개인 0 copies와 다르다. 0 copies는 "검출 안 됨"으로 적고 분석한 droplet 수와 신뢰구간 위쪽 값을 함께 쓴다.', cite: ['mf:appguide@Ch.3 p.49', 'mf:reader@Sec 3.3 Note p.15', 'paper:dmiqe2020@p.1026', 'paper:milbury2014@Sec 3.3; Table 5'] },
        { title: '원래 단위로', text: 'Conc는 반응액 기준이다. Well Information에서 Dilution Factor와 Units를 넣었다면 Absolute Concentration에 곱한 값이 나온다. 주형 부피와 추출 부피는 따로 환산한다.', cite: ['mf:qxm@pp.62–63', 'mf:qxm@p.66', 'mf:appguide@Ch.3 p.51'] },
      ],
    },
    {
      type: 'callout',
      kind: 'warn',
      title: '프로그램 판에 따라 droplet 부피가 다르다',
      text: 'QX Manager 1.2 이하는 농도 계산에 droplet 부피 0.85 nL을, 2.0은 0.795 nL을 쓴다. 2.1부터는 둘 중 하나를 고른다. 같은 데이터라도 0.795 nL로 계산하면 농도가 7–8% 높게 나온다. 결과 파일에서 −ln(Negatives ÷ Accepted Droplets) ÷ Conc를 구하면 그 파일에 쓰인 droplet 부피(µL)가 나온다. 쓰는 PC의 설정은 System → System Settings → Instrument 탭의 Preferred Droplet Volume에서 확인한다. 보고서에는 프로그램 판과 droplet 부피를 함께 적는다.',
      cite: ['mf:qxm@p.147', 'mf:qxm@p.185', 'mf:qxm@p.41', 'paper:dmiqe2020@p.1023'],
    },

    // ───────────────────────── 12. 판정 연습
    { type: 'h', text: '12. well마다 판정하기', id: 'judge' },
    {
      type: 'p',
      text: '**숫자를 옮기기 전에 well마다 "보고할지, 0으로 적을지, 다시 할지"를 먼저 정한다.** 아래 표는 분석 연습 화면의 문제 상황과 같은 순서다. 연습 화면에서는 well을 고르고 판정 버튼을 눌러 이유를 확인할 수 있다.',
      cite: ['mf:appguide@Ch.5 pp.72–75', 'paper:dmiqe2020@Experimental controls and calibration, p.1020'],
    },
    {
      type: 'table',
      caption: '보이는 모습에 따른 판정',
      head: ['보이는 모습', '판정', '근거'],
      rows: [
        ['droplet 10,000개 미만 (CHECK)', '다시 실험', 'Bio-Rad 기준, TS 뚜껑 사례'],
        ['양성 대조가 두 무리로 뚜렷함', '이 threshold를 같은 assay에 적용', 'dMIQE 2020'],
        ['NTC에 시료 양성과 같은 세기의 droplet', '오염 의심, 다시 실험', 'TS 3-1'],
        ['양성 대조 threshold에서 양성 0개', '0 copies("검출 안 됨")로 보고', 'Applications Guide 5장'],
        ['희귀 표적 판정에서 양성 1–2개 (음성 대조 한 well과 NTC는 0개)', '"검출"이라 하지 않음. 3개 이상부터', 'Applications Guide 5장'],
        ['거의 모든 droplet이 양성 (NTC의 음성 무리는 정상)', '주형 과다. 희석해 다시 (빈 droplet이 모자라면 No Call)', 'Applications Guide 3·10장, TS 3-16'],
        ['양성 대조는 정상인데 시료 양성만 아래로 처짐', '억제 의심, 희석하거나 정제해 다시', 'Applications Guide 5장 그림 5.17'],
        ['EvaGreen NTC에 양성보다 낮은 무리', 'primer-dimer 같은 비특이 산물. 양성 대조 threshold로 다시 셈', 'Applications Guide 2장 그림 2.36'],
        ['한 well에 cluster가 예상보다 많음 (예: 음성 무리가 두 띠로 갈라짐)', '그 well은 빼고 다시', 'TS 3-23'],
        ['1D에서 음성 아래에 띠가 하나 더', 'Signal 색과 probe 색 확인, 다시 실험 (TS 사례는 예전 QuantaSoft의 dye set)', 'TS 3-9'],
      ],
      cite: ['mf:appguide@Ch.5 p.73', 'lab:TS@3-6', 'paper:dmiqe2020@Experimental controls and calibration, p.1020', 'lab:TS@3-1', 'mf:appguide@Ch.5 p.75', 'mf:appguide@Ch.3 p.49', 'mf:appguide@Ch.10 p.114', 'lab:TS@3-16', 'mf:appguide@Ch.5 Fig. 5.17 p.82', 'mf:appguide@Ch.2 Fig. 2.36 p.44', 'lab:TS@3-23', 'lab:TS@3-9'],
    },
    { type: 'figure3d', station: 'analysis', text: '3D 실습: 분석 연습 화면에서 well마다 판정해 보기' },

    // ───────────────────────── 차이 정리
    { type: 'h', text: 'QG·TS와 제조사 자료가 다른 곳', id: 'diff' },
    {
      type: 'table',
      caption: '이 장에 관련된 차이',
      head: ['항목', 'QG·TS', '제조사 자료', '이 장의 기준'],
      rows: [
        ['threshold 정하기', 'TS: 1D에서 NTC를 보고 정함', '자동 threshold를 검토하고 필요하면 고침', '자동 확인 후 NTC·양성 대조로 확인, 같은 값 적용'],
        ['droplet 수 합격선', 'TS: 숫자 기준 없음 (뚜껑 사례 600개 미만)', '10,000개 미만 well 제외', '10,000개'],
        ['probe 보관', 'TS: TE 대신 D.W, −20 °C', '10 mM Tris pH 8.0–8.5, −20 °C. 물에 4 °C 보관은 가수분해 위험', '확인 필요'],
        ['supermix를 잘못 고름', 'TS: 프로그램에서 맞는 supermix로', '데이터를 모은 뒤에는 바꿀 수 없음', 'Run 전에 확인'],
        ['한 well에 cluster가 예상보다 많음 (bimodal)', 'TS: 새 카트리지로 재실험, 판독기 flush, 충분히 섞기', '여러 well을 비교해 음성(double-negative) 띠 높이가 뚜렷하게 다른 well은 제외. 한 well 안의 갈라짐과는 다른 기준', 'well 제외, 새 카트리지와 충분한 혼합'],
        ['Flush', 'QG(예전 QuantaSoft 기준): 실험 전마다 누름', 'QX Manager 설명서: 오일병·폐액병을 갈 때 Prime과 함께', '실험 전 필수 단계 아님. 언제 할지는 장비 담당자에게 확인'],
      ],
      cite: ['lab:TS@2', 'mf:reader@Sec 3.3.1 Tip p.16', 'lab:TS@3-6', 'mf:appguide@Ch.5 p.73', 'lab:TS@3-22', 'mf:appguide@Ch.10 p.114', 'lab:TS@3-7', 'mf:qxm@p.206', 'lab:TS@3-23', 'lab:QG@4-2(2)', 'mf:qxm@App.B pp.218–219, 226, 229'],
      note: 'TS의 뚜껑 사례는 C1000 기기 기준으로 쓰였다. T100에는 돌리개가 없다.',
    },
    { type: 'papers', tags: ['droplet-volume', 'cnv'], text: 'droplet 부피와 CNV를 다룬 논문' },
  ],
};
