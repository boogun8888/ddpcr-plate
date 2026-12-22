export default {
  id: 'pipetting',
  no: 4,
  title: '피펫 쓰는 법',
  lead: 'ddPCR에서는 피펫을 어떻게 다루느냐가 droplet 수와 품질을 바로 바꾼다. Eppendorf Research plus 피펫의 기본기를 익힌 뒤, DG8 카트리지에 시료와 오일을 넣는 순서와 droplet을 plate로 옮기는 방법을 그대로 따라 한다.',
  blocks: [
    { type: 'h', text: '한눈에 보기', id: 'overview' },
    {
      type: 'p',
      text: '**3D 실습은 Bio-Rad 설명서대로 한다. 시료는 단일 채널 20에 20 µL 필터 팁을 끼워 한 칸씩 넣고, 오일은 시약 통에 부어 8채널 100으로 8칸에 한 번에 넣는다. droplet도 같은 8채널 100에 200 µL 팁을 끼워 옮긴다.** 모든 동작은 천천히 한다. 시료는 첫 번째 멈춤(first stop)까지만 누르고, well 바닥에 기포를 남기지 않는다. 이 세 가지를 지키면 droplet이 줄거나 깨지는 일을 막을 수 있다.',
      cite: ['lab:TS@3-11', 'ep:manual@p.39-40', 'mf:dg-revc@p.7', 'mf:dg-revc@p.10', 'mf:dg@p.29'],
    },
    {
      type: 'table',
      caption: '3D 실습에서 쓰는 피펫과 설정 부피',
      head: ['단계', '피펫 (범위)', '설정', '팁', '요점'],
      rows: [
        ['빈 튜브 채우기', '단일 채널 20 (2–20 µL)', '20 µL보다 조금 많이 (확인 필요)', '20 µL 필터 팁', '넣기 전에 8-strip 빈 튜브를 1X buffer control로 채움. 반응액처럼 20 µL가 온전히 옮겨지게 넉넉히'],
        ['시료 넣기 (가운데 줄)', '단일 채널 20 (2–20 µL)', '20 µL', '20 µL 필터 팁, 칸마다 새 팁', '1번 튜브(NTC)부터 한 칸씩, 약 15°, 첫 번째 멈춤까지만'],
        ['오일 넣기 (아래 줄)', '8채널 100 (10–⁠100 µL)', '70 µL', '200 µL 팁 8개', '시료를 다 넣은 뒤, 시약 통에 부은 오일을 8칸에 한 번에'],
        ['droplet 옮기기 (위 줄 → plate)', '8채널 100 (10–⁠100 µL)', '40 µL', '200 µL 팁 8개', '새 팁으로, 카트리지 바닥에서 30–45°, 빨기·내보내기 각 약 5초'],
      ],
      cite: ['mf:dg-revc@p.5', 'mf:dg-revc@p.6-10', 'mf:dg@p.29', 'mf:dg@Appendix B Table 16 p.40', 'mf:appguide@p.17', 'ep:manual@p.36-40', 'lab:QG@2-2(2)', 'lab:QG@2-2(7)', 'lab:TS@3-11'],
      note: 'Bio-Rad는 시료에 20 µL 피펫(단일 L-20, 8채널 L8-20)과 20 µL 필터 팁을 권하고 200 µL 팁은 쓰지 말라고 한다. 오일은 시약 통에 부어 8채널로 한 번에 넣는다. 설명서는 반응액을 PCR plate에 만들면 8채널로 카트리지에 한 번에 넣을 수 있다고도 한다. 3D 실습은 반응액을 8-strip에 만들고 단일 피펫으로 한 칸씩 넣는다.',
    },
    {
      type: 'callout',
      kind: 'lab',
      title: '제조사 추천 피펫과 3D 실습 피펫',
      text: 'Bio-Rad는 시료에 20 µL 피펫(Rainin L-20, 최신판 부록은 8채널 L8-20도 적음), droplet 옮기기에 50 µL 8채널(L8-50)과 200 µL 팁, 오일에 200 µL 8채널(L8-200)을 권한다. TS는 시료에 20 µL 피펫, 오일과 droplet에 200 µL 피펫을 쓰라고 적었다. 3D 실습은 시료에 단일 2–20 µL와 20 µL 필터 팁을 쓰고, 오일과 droplet은 8채널 10–100 µL 하나에 200 µL 팁을 끼워 옮긴다. 70 µL와 40 µL 모두 이 피펫의 범위 안이다. 팁 상표도 다르게 적혀 있다. TS는 제조사가 Rainin이나 Integra 팁을 권한다고 적었지만, Applications Guide가 승인한 팁은 Rainin과 Eppendorf 팁이다.',
      cite: ['mf:dg-revc@Table 1.2 p.3', 'mf:dg@Appendix B Table 16 p.40', 'mf:reader@Table 1.2', 'mf:dg-revc@p.10', 'lab:TS@3-11', 'ep:manual@p.37', 'mf:appguide@p.116'],
    },

    { type: 'h', text: 'Research plus 기본기', id: 'basics' },
    {
      type: 'p',
      text: 'Research plus는 공기 쿠션(air-cushion) 방식의 기계식(mechanical) 피펫이다. 전자 피펫처럼 속도를 고르는 설정이 없다. 엄지로 단추를 누르고 놓는 빠르기가 곧 피펫 속도다. Eppendorf도 너무 빨리 피펫팅하면 부피가 틀린다고 적었다.',
      cite: ['ep:datasheet@p.1', 'ep:manual@p.11', 'ep:manual@p.19'],
    },
    {
      type: 'steps',
      items: [
        {
          title: '범위 안의 피펫 고르기',
          text: '단일 채널 20은 2–20 µL, 단일 채널 200은 20–200 µL, 8채널 10은 0.5–10 µL, 8채널 100은 10–100 µL 모델이다. 옮길 부피가 범위 안에 드는 피펫을 고른다. 시료 20 µL는 단일 채널 20으로, 오일 70 µL와 droplet 40 µL는 8채널 100으로 옮긴다(8채널 10은 0.5–10 µL라 맞출 수 없다).',
          cite: ['ep:manual@p.39-40'],
        },
        {
          title: '큰 값에서 내려오며 맞추기',
          text: '부피 링(volume setting ring)을 시계 방향으로 돌리면 작아지고, 반시계 방향으로 돌리면 커진다. 부피는 늘 큰 값에서 작은 값 쪽으로 내려오며 맞춘다. 값을 올려야 할 때도 목표를 조금 넘겼다가 다시 내려서 맞춘다.',
          cite: ['ep:manual@p.15'],
        },
        {
          title: '표시창 읽기',
          text: '네 자리 표시창을 위에서 아래로 읽는다. 소수점은 가로줄 표시 아래 자리다.',
          cite: ['ep:manual@p.15', 'ep:datasheet@p.1'],
        },
        {
          title: '한 칸의 크기 알기',
          text: '2–20 µL 모델은 0.02 µL씩, 10–100 µL 모델은 0.1 µL씩 바뀐다. 20 µL, 70 µL, 40 µL 모두 눈금에 그대로 맞춰 설정할 수 있다.',
          cite: ['ep:manual@p.34'],
        },
      ],
    },
    {
      type: 'p',
      text: '**팁은 맞는 것을 골라 가볍게 끼우고, 한 번만 쓴다.**',
    },
    {
      type: 'steps',
      items: [
        {
          title: '맞는 팁 고르기',
          text: '단추 색과 팁 상자 색이 피펫 크기에 맞춰져 있다. Eppendorf 기준으로 2–20 µL 모델은 단추가 연회색이면 0.5–20 µL L 팁, 노랑이면 2–200 µL 팁과 짝이다(3D 실습의 단일 20은 노랑). 10–100 µL 노랑 8채널은 2–200 µL 팁과 짝이다. ddPCR 시료에는 Bio-Rad가 권하는 20 µL 필터 팁을 쓰므로, 쓰는 피펫에 맞는 20 µL 필터 팁을 고른다.',
          cite: ['ep:manual@p.16', 'ep:manual@p.36-37'],
        },
        {
          title: '가볍게 꽂기',
          text: '팁 상자에서 바로 꽂거나 손으로 끼우되, 가벼운 힘으로 누른다. 팁 꽂는 부분(tip cone)에 스프링이 들어 있어 세게 내리칠 필요가 없다.',
          cite: ['ep:manual@p.16', 'ep:datasheet@p.1'],
        },
        {
          title: '헐거우면 다시 끼우기',
          text: '팁이 헐거우면 액이 새거나 부피가 틀린다. 단단히 다시 끼우고, 피펫에 맞는 팁을 쓴다.',
          cite: ['ep:manual@p.19-20'],
        },
        {
          title: '한 번 쓰고 버리기',
          text: '팁은 일회용이다. ddPCR에서는 팁, 카트리지, gasket 모두 다시 쓰지 않는다.',
          cite: ['ep:manual@p.9', 'mf:appguide@p.113', 'lab:TS@3-1'],
        },
      ],
    },
    {
      type: 'callout',
      kind: 'warn',
      title: '시료에는 20 µL 필터 팁',
      text: 'Bio-Rad 설명서는 시료를 넣을 때 Rainin 20 µL 필터 팁(aerosol-barrier tip)만 쓰고, 200 µL 팁은 쓰지 말라고 한다. 3D 실습도 단일 2–20 µL에 20 µL 필터 팁을 끼우고, 칸마다 새 팁으로 바꾼다.',
      cite: ['mf:dg-revc@p.7', 'mf:dg@p.29', 'ep:manual@p.36-37'],
    },

    { type: 'h', text: '첫 번째 멈춤과 두 번째 멈춤', id: 'stops' },
    {
      type: 'p',
      text: '누름 단추(dispensing button)에는 멈추는 곳이 두 군데 있다. 첫 번째 멈춤까지가 설정한 부피다. 두 번째 멈춤(second stop)까지 누르면 팁에 남은 액을 마저 불어 내 팁이 완전히 빈다.',
      cite: ['ep:manual@p.17-18'],
    },
    {
      type: 'p',
      text: '기본 방법은 **순방향 피펫팅(forward pipetting)**이다. 순서는 아래와 같다.',
      cite: ['ep:manual@p.17'],
    },
    {
      type: 'steps',
      items: [
        {
          title: '담그기 전에 첫 번째 멈춤까지 누르기',
          text: '팁을 액에 넣기 전에 단추를 첫 번째 멈춤까지 눌러 둔다.',
          cite: ['ep:manual@p.17'],
        },
        {
          title: '수직으로 얕게 담그기',
          text: '팁을 수직으로 액에 넣는다. 1–100 µL를 옮길 때는 2–3 mm만 담근다.',
          cite: ['ep:manual@p.16-17'],
        },
        {
          title: '천천히 놓고 기다리기',
          text: '깊이를 그대로 둔 채 단추를 천천히 놓는다. 액이 다 올라올 때까지 기다린 뒤 뺀다. 팁을 너무 빨리 빼면 부피가 틀리므로 약 3초 쉬었다가 천천히 뺀다.',
          cite: ['ep:manual@p.17', 'ep:manual@p.19'],
        },
        {
          title: '벽에 대고 내보내기',
          text: '팁 끝을 튜브 안쪽 벽에 가파른 각도로 대고 첫 번째 멈춤까지 천천히 누른다. 흐름이 멈추면 두 번째 멈춤까지 눌러 비운다. 단추를 누른 채로 팁을 벽에 훑으며 뺀다.',
          cite: ['ep:manual@p.17'],
        },
        {
          title: '새 팁은 적셔서 쓰기',
          text: '정확도를 높이려면 새 팁마다 옮길 액을 1–3번 빨았다 내보내 적신다. 단, 이미 만든 droplet에는 위아래 피펫팅을 하지 않는다.',
          cite: ['ep:manual@p.17', 'core:hku@p.5'],
        },
      ],
    },
    {
      type: 'callout',
      kind: 'warn',
      title: '시료 well에서는 두 번째 멈춤을 쓰지 않는다',
      text: '시료 well에 넣을 때는 단추를 첫 번째 멈춤 너머로 누르지 않는다. Bio-Rad는 이 규칙을 기포를 막는 넣기 방법의 하나로 적었다. 기포가 well 바닥을 덮으면 droplet이 2,500–7,000개 덜 생긴다.',
      cite: ['mf:dg-revc@p.7', 'mf:dg@p.29'],
    },
    {
      type: 'callout',
      kind: 'tip',
      title: '반응액은 조금 넉넉히 만든다',
      text: '카트리지에 20 µL를 온전히 넣으려면 반응액을 22–25 µL로 조금 넉넉히 만든다. 20 µL 조성에 1.1을 곱하면 22 µL다.',
      cite: ['mf:appguide@p.17'],
    },

    { type: 'h', text: '역방향 피펫팅은 언제 쓰나', id: 'reverse' },
    {
      type: 'p',
      text: '**역방향 피펫팅(reverse pipetting)**은 빨아들일 때 두 번째 멈춤까지 눌러 여분까지 빨고, 내보낼 때는 첫 번째 멈춤까지만 누르는 방법이다. Eppendorf는 끈적하거나 거품이 잘 나는 액에서 결과가 좋아진다고 한다. 필터 팁을 쓰면 빨 수 있는 부피가 모자랄 수 있다.',
      cite: ['ep:manual@p.17-18'],
    },
    {
      type: 'steps',
      items: [
        {
          title: '두 번째 멈춤까지 누르고 빨기',
          text: '단추를 두 번째 멈춤까지 누른 채 팁을 수직으로 담그고, 깊이를 유지하며 천천히 놓는다.',
          cite: ['ep:manual@p.18'],
        },
        {
          title: '첫 번째 멈춤까지만 내보내기',
          text: '팁을 벽에 가파르게 대고 첫 번째 멈춤까지 누른다. 흐름이 멈추면 단추를 첫 번째 멈춤에 둔 채 팁을 벽에 훑으며 뺀다. 팁에 액이 조금 남는 것이 정상이다. 남은 액은 옮긴 부피에 들어가지 않는다.',
          cite: ['ep:manual@p.18'],
        },
        {
          title: '남은 액 버리기',
          text: '받는 튜브에서 팁을 뺀 뒤 두 번째 멈춤까지 눌러 남은 액을 내보내 버린다. 그다음 팁을 버린다.',
          cite: ['ep:manual@p.18'],
        },
      ],
    },
    {
      type: 'callout',
      kind: 'why',
      title: 'supermix에도 역방향을 써야 하나?',
      text: '확인한 Bio-Rad 문서에는 supermix가 끈적하다는 말도, 시료를 역방향으로 넣으라는 말도 없다. 시료를 넣을 때 첫 번째 멈춤을 넘지 말라는 규칙만 있다. 오일은 설명서에서는 시약 통(reagent trough)에서 멀티채널로 넣는다. 한 대학 공용시설(HKU)은 오일을 단일 채널 피펫으로 넣되, 역방향 피펫팅을 권한다.',
      cite: ['mf:dg-revc@p.7-8', 'core:hku@p.5'],
    },
    {
      type: 'callout',
      kind: 'why',
      title: '반응액이 끈적해지는 경우',
      text: '자르지 않은 사람 gDNA가 20 µL 반응에 66 ng을 넘으면 점도 때문에 droplet 부피가 바뀔 수 있다. Hindson 등은 이때 제한효소로 DNA를 자르라고 권했다. 설명서와 QG도 66 ng을 넘으면 표적을 자르지 않는 제한효소로 처리하라고 한다.',
      cite: ['paper:hindson2011@Experimental > Rare Allele Detection', 'mf:dg-revc@p.5', 'lab:QG@2-1(2)'],
    },

    { type: 'h', text: '각도·속도·기포', id: 'technique' },
    {
      type: 'list',
      items: [
        {
          text: '피펫, 팁, 액의 온도를 맞춘다. 온도가 다르면 부피가 틀린다. 얼음 위에서 만든 반응액은 카트리지에 넣기 전 실온에서 약 3분 둔다.',
          cite: ['ep:manual@p.9', 'mf:dg-revc@p.5'],
        },
        {
          text: '단추는 천천히 누르고 천천히 놓는다. 빨리 누르면 부피가 틀린다.',
          cite: ['ep:manual@p.19'],
        },
        {
          text: '팁에 액이 든 채로 피펫을 내려놓지 않는다. 피펫 몸체가 액에 닿으면 안 되고, 액에는 팁만 닿게 한다.',
          cite: ['ep:manual@p.9'],
        },
        {
          text: '빨 때는 수직, 내보낼 때는 벽에 대는 것이 일반 규칙이다. DG8 시료 well과 droplet을 다룰 때만 정해진 각도로 비스듬히 넣는다.',
          cite: ['ep:manual@p.17', 'mf:dg-revc@p.7', 'mf:dg-revc@p.10'],
        },
      ],
    },
    {
      type: 'callout',
      kind: 'why',
      title: '기포 하나가 droplet 수천 개를 없앤다',
      text: '기포가 well 바닥을 덮으면 droplet이 2,500–7,000개 덜 생긴다. 그런데 이 기포는 눈으로 잘 보이지 않는다. droplet 수는 정밀도와 직결된다. 제조사는 accepted droplet이 10,000개보다 적으면 원인을 찾으라고 한다. dMIQE 지침은 Poisson 분포로 계산하면 partition이 10,000개를 넘을 때 대부분의 범위에서 상대 불확도가 5% 아래라고 설명한다.',
      cite: ['mf:dg-revc@p.7', 'mf:appguide@p.115', 'paper:dmiqe2020@PDF p3 Fig 1A'],
    },

    { type: 'h', text: 'DG8 카트리지 채우기', id: 'dg8' },
    {
      type: 'p',
      text: 'DG8 카트리지는 세 줄이다. 위 줄은 droplet이 모이는 곳, 가운데 줄은 시료 20 µL 자리, 아래 줄은 오일 70 µL 자리다. 홈(notch)이 왼쪽 위에 오게 놓는다.',
      cite: ['mf:dg-revc@p.6'],
    },
    {
      type: 'callout',
      kind: 'warn',
      title: '생물위해 물질은 droplet generator에 넣지 않는다',
      text: 'Bio-Rad 설명서는 droplet generator를 생물위해 물질(biohazardous material)에 쓰지 말라고 한다. Bio-Rad master mix로 만든 droplet은 항균성이 있지만, 그래도 미생물이 자랄 수 있다고 덧붙였다. 장비는 사용법을 교육받은 사람만 다룬다. 넣으려는 시료가 생물위해 물질인지 모르겠으면 넣기 전에 장비 담당자에게 확인한다.',
      cite: ['mf:dg-revc@p.14', 'mf:dg@p.23', 'mf:dg@p.10'],
    },
    {
      type: 'steps',
      items: [
        {
          title: '카트리지를 홀더에 끼우기',
          text: '홀더 가운데 걸쇠를 눌러 연다. 홈이 왼쪽 위로 오게 카트리지를 오른쪽 칸에 밀어 넣고 내려놓는다. 양쪽을 가운데로 밀어 딸깍 소리가 나게 닫는다. 홀더에 끼우기 전에는 시료나 오일을 넣지 않는다.',
          cite: ['mf:dg-revc@p.6', 'lab:QG@2-2(1)', 'core:hku@p.4'],
        },
        {
          title: '반응액 확인하기',
          text: '반응액은 카트리지가 아니라 따로 튜브나 plate에서 섞어 둔다. 섞은 뒤 살짝 돌려 내린다. 얼음 위에서 만들었다면 실온에서 약 3분 둔다.',
          cite: ['mf:appguide@p.17', 'mf:dg-revc@p.5', 'lab:TS@3-4'],
        },
        {
          title: '빈 칸은 1X buffer control 20 µL',
          text: '가운데 줄 여덟 칸에는 모두 시료나 1X buffer control이 들어 있어야 한다. 빈 칸에 물만 20 µL 넣지 않는다. 8-strip에서는 시료가 없는 튜브를 넣기 전에 1X buffer control로 채워 둔다. 반응액처럼 20 µL가 온전히 옮겨지게 조금 넉넉히 넣는다(정확한 양은 확인 필요). TS는 2X buffer control이나 2X supermix에 물을 더해 채우라고 한다.',
          cite: ['mf:dg-revc@p.6', 'mf:appguide@p.17', 'lab:QG@2-2(2)', 'lab:TS@3-10'],
        },
        {
          title: 'NTC부터 넣기',
          text: 'TS는 오염을 줄이려고 비주형 대조군(NTC)을 가장 먼저 넣으라고 한다. NTC는 주형 자리에 물을 넣어 만든 반응액이다. NTC를 넣은 뒤 시료를 넣는다. 3D 실습은 1번 튜브(NTC)부터 한 칸씩 넣는다.',
          cite: ['lab:TS@3-1', 'paper:dmiqe2020@PDF p9 Experimental controls'],
        },
        {
          title: '시료 20 µL 넣기',
          text: '단일 채널 20을 20 µL로 맞추고 20 µL 필터 팁을 끼운다. 1번 튜브에서 빨아들여 1번 칸에 넣고, 칸마다 새 팁으로 바꿔 2번 튜브는 2번 칸에 넣는다. 팁을 약 15°로 기울여 well 벽을 따라 미끄러뜨리고, 바닥 근처의 턱(ridge)을 넘긴다. 그 각도 그대로 팁 끝을 well 바닥 가장자리에 대고 조금씩 천천히 내보낸다. 벽에 대고 짜지 않는다.',
          cite: ['mf:dg-revc@p.7', 'mf:dg-revc@Table 1.2 p.3'],
        },
        {
          title: '올리면서 마저 넣기',
          text: '절반쯤 넣었으면 남은 액을 내보내면서 팁을 벽을 따라 천천히 올린다. 단추는 첫 번째 멈춤까지만 누른다.',
          cite: ['mf:dg-revc@p.7'],
        },
        {
          title: '오일을 시약 통에 붓기',
          text: '시료 칸을 모두 채운 뒤 supermix에 맞는 오일을 고른다. 시약 통(reagent trough)에 붓는다. 8칸이면 700 µL, 96칸이면 6,860 µL다.',
          cite: ['mf:dg-revc@p.7', 'mf:dg-revc@Table 1.2 p.3'],
        },
        {
          title: '오일 70 µL 넣기',
          text: '8채널 100을 70 µL로 맞추고 200 µL 팁 8개를 끼운다. 시약 통에서 빨아들여, 1번 채널이 1번 칸에 오게 맞춰 아래 줄 오일 well 8칸에 한 번에 넣는다. well 바닥에 기포가 생기지 않게 천천히 내보낸다.',
          cite: ['mf:dg-revc@p.8', 'mf:dg-revc@Table 1.2 p.3'],
        },
        {
          title: 'gasket 걸기',
          text: 'gasket을 홀더 양쪽 구멍에 건다. QG는 왼쪽 고리에 먼저 걸고, 오른쪽으로 당겨 오른쪽 고리에 걸라고 한다. 양쪽이 단단히 걸리지 않으면 droplet을 만들 압력이 생기지 않는다. 이때 카트리지의 액이 튀지 않게 한다.',
          cite: ['mf:dg-revc@p.8', 'lab:QG@2-2(3)'],
        },
        {
          title: '2분 안에 시작하기',
          text: '오일을 넣고 2분 안에 droplet 생성을 시작한다. 초록 뚜껑의 단추를 눌러 열고 홀더를 넣은 뒤, 단추를 다시 눌러 닫는다.',
          cite: ['mf:appguide@p.116', 'mf:dg-revc@p.8'],
        },
      ],
    },
    {
      type: 'callout',
      kind: 'warn',
      title: '시료 먼저, 오일 나중',
      text: 'Bio-Rad와 QG·TS 모두 시료를 먼저, 오일을 나중에 넣으라고 한다. 칸을 하나라도 비우면 안 된다. 가운데 불이 주황으로 깜빡이면 gasket이 없거나 빈 칸이 있어 밀봉이 안 된 것이다. 오른쪽 불이 주황으로 깜빡이면 어느 칸의 부피가 모자란 것이다. TS는 모든 칸에 오일을 넣지 않았을 때 압력 센서가 작동해 장비가 멈춘다고 적었다.',
      cite: ['mf:appguide@p.115', 'lab:TS@3-10', 'mf:dg-revc@p.9'],
    },
    {
      type: 'callout',
      kind: 'tip',
      title: 'buffer control은 2x로 들어 있다',
      text: 'buffer control kit는 2x 농도 병으로 온다. 카트리지에는 1x로 넣어야 하므로 물을 더해 쓴다. Probe용과 EvaGreen용이 따로 있으니 supermix에 맞춘다. Witte 등은 빈 칸을 Master Mix 10 µL와 물 10 µL로 채웠다.',
      cite: ['mf:dg-revc@p.16', 'mf:dg-revc@p.6', 'mf:dg-revc@Table 1.2 p.3', 'lab:TS@3-10', 'paper:witte2016@M&M > ddPCR'],
    },
    {
      type: 'decision',
      question: '어떤 오일을 쓰나',
      options: [
        {
          label: 'Probe supermix',
          when: 'ddPCR Supermix for Probes(dUTP 없는 것 포함)로 반응액을 만들었을 때',
          then: 'Droplet Generation Oil for Probes를 쓴다. 다른 supermix와 쓰면 결과가 나쁘고 reader가 상할 수 있다.',
          cite: ['mf:oil-probes@p.1', 'mf:dg-revc@Table 1.2 p.3'],
        },
        {
          label: 'EvaGreen supermix',
          when: 'QX200 ddPCR EvaGreen Supermix로 반응액을 만들었을 때',
          then: 'QX200 Droplet Generation Oil for EvaGreen을 쓴다. 한 논문에서는 EvaGreen droplet이 Probe droplet보다 유의하게 컸다(0.778 vs 0.715 nL). 두 화학의 절대 농도는 그대로 맞대어 비교하지 않는다.',
          cite: ['mf:oil-eg@p.1', 'mf:eg-insert@Reaction Setup', 'paper:kosir2017@Fig 2'],
        },
      ],
    },
    { type: 'figure3d', station: 'dg', text: '3D 실습: 카트리지 끼우기부터 gasket 걸기, droplet 옮기기까지 해 보기' },

    { type: 'h', text: 'droplet을 plate로 옮기기', id: 'transfer' },
    {
      type: 'p',
      text: '**droplet은 깨지기 쉽다. 40 µL를 약 5초 동안 빨고, 약 5초 동안 내보낸다.** droplet을 만든 뒤에는 위아래 피펫팅이나 원심분리를 하지 않는다. droplet이 부서지거나 합쳐지기 때문이다.',
      cite: ['mf:dg-revc@p.10', 'mf:appguide@p.18', 'core:hku@p.5'],
    },
    {
      type: 'steps',
      items: [
        {
          title: '홀더 꺼내기',
          text: '세 불이 모두 초록으로 켜지면 문을 열고, 카트리지가 끼워진 채로 홀더를 꺼낸다. 위 줄이 뿌옇게 차 있으면 droplet이 만들어진 것이다.',
          cite: ['mf:dg-revc@p.9', 'core:hku@p.5'],
        },
        {
          title: 'gasket 천천히 벗기기',
          text: 'gasket을 천천히 벗겨 버린다. 카트리지는 홀더에 그대로 두고, 홀더를 평평한 곳에 놓는다.',
          cite: ['lab:QG@2-2(7)', 'mf:dg-revc@p.9-10'],
        },
        {
          title: '피펫 준비',
          text: '8채널 100을 40 µL로 맞추고 새 200 µL 팁 여덟 개를 끼운다. 설명서는 일반 굵기의 200 µL 팁을 쓰고, 입구가 넓거나 좁은 팁은 쓰지 말라고 한다.',
          cite: ['mf:dg-revc@p.10', 'ep:manual@p.15-16', 'ep:manual@p.37'],
        },
        {
          title: '첫 번째 멈춤까지 누른 채 넣기',
          text: '단추를 첫 번째 멈춤까지 누른 다음 팁을 well에 넣는다.',
          cite: ['ep:manual@p.17'],
        },
        {
          title: '바닥에서 30–45° 기울여 모서리 겨누기',
          text: '팁을 카트리지 바닥에서 약 30–45° 기울여 위 줄 여덟 칸에 넣고, 팁 끝을 옆벽과 바닥이 만나는 모서리에 둔다. 수직(90°)으로 세우거나, 벽의 평평한 면에 붙이거나, 바닥에 눕히지 않는다. droplet이 팁과 바닥 사이로 비집고 지나가지 않게 하려는 것이다.',
          cite: ['mf:dg-revc@p.10', 'lab:QG@2-2(7)', 'mf:appguide@p.116'],
        },
        {
          title: '약 5초 동안 40 µL 빨기',
          text: '엄지로 단추를 일정한 힘으로 받치며 약 5초 동안 천천히 놓는다. 공기가 약 5 µL 함께 들어오는 것이 정상이다. 이 공기는 오일이 새는 것을 막아 준다. 40 µL보다 더 빨면 공기가 droplet 사이를 뚫고 지나간다.',
          cite: ['mf:dg-revc@p.10', 'mf:appguide@p.116'],
        },
        {
          title: '약 5초 동안 내보내기',
          text: 'plate의 한 열(column) 여덟 칸에 팁을 넣는다. 팁을 well 옆벽에 대고 바닥 가까이, 그러나 바닥에 닿지 않게 둔다. 약 5초 동안 천천히 내보낸다. 팁과 well 사이에 넉넉한 틈을 두어야 droplet이 깨지지 않는다.',
          cite: ['mf:dg-revc@p.10', 'mf:appguide@p.116', 'mf:appguide@p.18'],
        },
        {
          title: '카트리지 확인',
          text: '옮긴 뒤 카트리지 위 줄을 보고 droplet이 다 옮겨졌는지 확인한다.',
          cite: ['mf:appguide@p.116'],
        },
        {
          title: '작업 중에는 덮어 두기',
          text: '작업하는 동안 plate를 8연 뚜껑(8-cap strip)이나 팁 상자 뚜껑으로 덮어 증발과 먼지를 막는다.',
          cite: ['mf:dg-revc@p.10'],
        },
        {
          title: '바로 실링하고 정리하기',
          text: 'droplet을 다 옮기면 바로 호일(pierceable foil)로 실링한다. PX1 조건(제조사 기준 180 °C, 5초)과 QG와의 차이는 5장에서 다룬다. 빈 카트리지와 gasket은 버린다. 실링한 뒤 30분 안에 PCR을 시작하거나, 4 °C에서 4시간까지 둘 수 있다.',
          cite: ['mf:dg-revc@p.11', 'lab:QG@2-2(8)', 'lab:QG@3-1(6)'],
        },
      ],
    },
    {
      type: 'callout',
      kind: 'warn',
      title: '절대 빠르게 하지 않는다',
      text: '빠르게 빨거나 내보내면 droplet이 부서져 작은 droplet이 생기거나, 서로 합쳐져 큰 droplet이 된다. TS는 피펫 압력으로 droplet이 깨지면 droplet이 지저분하고 rain처럼 보이며 reader가 막힐 수 있다고 적었다. 단추에 일정한 힘을 주어 droplet이 매끄럽게 들어가고 나오게 한다.',
      cite: ['lab:TS@3-12', 'lab:TS@3-14', 'lab:TS@3-15', 'mf:dg-revc@p.10'],
    },
    {
      type: 'callout',
      kind: 'lab',
      title: '속도 설정은 전자 피펫에만 있다',
      text: 'TS는 속도를 조절할 수 있는 전자 멀티채널 피펫을 권한다. Research plus는 기계식이라 속도 설정이 없다. 그래서 제조사 설명서의 시간 기준을 쓴다. 빨기 약 5초, 내보내기 약 5초다.',
      cite: ['lab:TS@3-12', 'ep:datasheet@p.1', 'mf:dg-revc@p.10'],
    },
    {
      type: 'callout',
      kind: 'why',
      title: 'rain이 모두 피펫 탓은 아니다',
      text: 'droplet이 깨지면 rain(양성과 음성 사이에 흩어진 droplet)처럼 보일 수 있다. 하지만 dMIQE 지침은 rain이 흔히 증폭 효율이 떨어져 생긴다고 설명한다. 그 원인으로 주형 접근성, 맞지 않는 annealing 온도, PCR 억제물질, assay와 표적의 불일치를 든다. Witte 등의 assay에서는 시약을 바꿔도 rain이 줄지 않았고, PCR 온도·시간 조건을 바꾸자 줄었다. rain이 많으면 옮기는 속도와 PCR 조건을 함께 점검한다.',
      cite: ['lab:TS@3-12', 'paper:dmiqe2020@PDF p11 Rain', 'paper:witte2016@Results and Discussion > Variation of chemical parameters; Variation of physical parameters'],
    },

    { type: 'h', text: '오염 막기와 반복성', id: 'clean' },
    {
      type: 'list',
      items: [
        {
          text: '피펫, 팁 상자, 실험대를 5–10% 표백제(bleach)로 닦는다.',
          cite: ['mf:appguide@p.113'],
        },
        {
          text: 'master mix는 주형이 없는 곳에서 만든다. 시료 넣기와 droplet 만들기는 증폭산물이 없는 곳에서 한다.',
          cite: ['mf:appguide@p.113', 'lab:TS@3-1'],
        },
        {
          text: '필터 팁을 쓰고, 칸마다 새 팁을 쓴다.',
          cite: ['mf:dg-revc@p.7', 'lab:TS@3-11', 'ep:manual@p.9'],
        },
        {
          text: '반응액은 반응액 부피의 90%로 위아래 10번 피펫팅하거나, 15초 짧게 vortex한 뒤 돌려 내린다. 카트리지 안에서 섞지 않는다.',
          cite: ['mf:appguide@p.116'],
        },
        {
          text: 'supermix는 쓰기 전에 충분히 vortex한다. 냉동 보관 중 농도 차이가 생길 수 있어서다. vortex 대신 5번 넘게 위아래로 피펫팅해도 된다.',
          cite: ['mf:dg-revc@p.5'],
        },
        {
          text: '주형을 뺀 성분을 먼저 한꺼번에 섞어 똑같이 나눈 뒤, 주형을 마지막에 넣는다.',
          cite: ['lab:QG@2-1(3)', 'mf:eg-insert@Reaction Setup'],
        },
      ],
    },
    {
      type: 'callout',
      kind: 'lab',
      title: '섞는 횟수가 자료마다 다르다',
      text: 'TS는 피펫팅 5회 또는 vortex를 권한다. Bio-Rad Applications Guide는 반응액을 90% 부피로 10번 피펫팅하거나, 15초 pulse vortex한 뒤 짧게 원심하라고 한다. 설명서는 supermix 자체를 5번 넘게 피펫팅하라고 한다. 제조사 기준인 10번으로 하면 두 기준을 모두 채운다.',
      cite: ['lab:TS@3-4', 'mf:appguide@p.116', 'mf:dg-revc@p.5'],
    },
    {
      type: 'callout',
      kind: 'why',
      title: '피펫 오차는 Poisson 신뢰구간에 들어가지 않는다',
      text: 'Poisson 신뢰구간에는 피펫팅과 시료 채취 오차가 빠져 있다. 그래서 dMIQE 지침은 Poisson 오차만 믿지 말고 반복(replicate) 실험 사이의 변동을 보고하라고 한다. Pinheiro 등은 피펫 오차를 줄이려고 DNA를 뺀 시약을 먼저 한꺼번에 섞고, DNA는 무게로 재어(gravimetric) 넣었다. Košir 등의 실험에서는 두 분석자가 같은 droplet 영상을 따로 분석했을 때 평균 droplet 부피가 둘 다 0.708 nL였다. 이는 영상 분석자 사이의 차이를 본 것이고, 피펫팅한 사람의 차이를 본 것은 아니다.',
      cite: ['paper:dmiqe2020@PDF p12-13', 'paper:pinheiro2012@Experimental Section; SI S-1', 'paper:kosir2017@Results; Table S4'],
    },

    { type: 'h', text: '지켜야 할 시간', id: 'time' },
    {
      type: 'table',
      caption: '피펫 작업 중 지킬 시간',
      head: ['언제', '시간'],
      rows: [
        ['반응액을 실온에 두기', '약 3분'],
        ['오일 넣은 뒤 droplet 생성 시작', '2분 안'],
        ['droplet 생성 (카트리지 하나)', '약 2분'],
        ['droplet 빨기 / 내보내기', '각 약 5초'],
        ['실링한 뒤 PCR 시작', '30분 안, 또는 4 °C에서 4시간까지'],
      ],
      cite: ['mf:dg-revc@p.5', 'mf:appguide@p.116', 'mf:dg-revc@p.6', 'mf:dg-revc@p.10', 'mf:dg-revc@p.11', 'lab:QG@3-1(6)', 'core:hku@p.6'],
      note: '한 대학 공용시설은 droplet을 만든 뒤 1.5시간 안에 plate로 옮기는 단계로 넘어가라고 권한다. 제조사 문서에서는 이 시간을 찾지 못했다.',
    },

    { type: 'h', text: '자주 하는 실수', id: 'mistakes' },
    {
      type: 'table',
      caption: '증상으로 찾는 피펫 실수',
      head: ['증상', '흔한 원인', '고치는 법'],
      rows: [
        ['가운데 불 주황 깜빡임', 'gasket 빠짐, 빈 칸', 'gasket 다시 걸기, 모든 칸 채우기'],
        ['오른쪽 불 주황 깜빡임', '어느 칸 부피 부족', '20 µL·70 µL 다시 확인'],
        ['droplet이 10,000개 미만', '바닥 기포, 시료 20 µL 미만, 오일 먼저', '약 15° 넣기, 첫 번째 멈춤, 시료 먼저'],
        ['작은 droplet, 큰 droplet', '너무 빨리 옮김', '빨기·내보내기 각 약 5초'],
        ['droplet 생성이 갑자기 안 됨', '불량 팁, 팁 종류 바뀜', '팁을 바꾼 적 있는지 확인'],
        ['반복 well끼리 농도가 다름', '섞기 부족', '10번 피펫팅 또는 15초 vortex'],
      ],
      cite: ['mf:dg-revc@p.9', 'mf:appguide@p.115-116', 'mf:dg-revc@p.7', 'lab:TS@3-10', 'lab:TS@3-14', 'lab:TS@3-15', 'lab:TS@3-4'],
    },
    {
      type: 'papers',
      tags: ['droplet-volume', 'accuracy'],
      text: 'droplet 부피와 피펫·반복 오차를 더 알아보려면',
    },
  ],
};
