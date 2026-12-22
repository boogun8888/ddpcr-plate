// 부품 설명·단계·문제 해결 내용.
// 출처 표기: QG = 「QX200 ddPCR 국문 quick guide」, TS = 「ddPCR troubleshooting guide」

export const STATIONS = [
  { id: 'overview', no: '', name: '전체 보기', short: '전체', inst: null },
  { id: 'prep', no: '1', name: '시료 준비', short: '시료 준비', inst: null },
  { id: 'dg', no: '2', name: 'Droplet 생성', short: 'Droplet 생성', inst: 'DG', device: 'QX200 Droplet Generator', tag: 'Droplet Generator' },
  { id: 'px1', no: '3', name: 'Plate 실링', short: '실링', inst: 'PX1', device: 'PX1 PCR Plate Sealer', tag: 'PX1 실러' },
  { id: 't100', no: '4', name: 'PCR', short: 'PCR', inst: 'T100', device: 'T100 Thermal Cycler', tag: 'T100 PCR' },
  { id: 'reader', no: '5', name: 'Droplet 읽기', short: 'Droplet 읽기', inst: 'READER', device: 'QX200 Droplet Reader', tag: 'Droplet Reader' },
  { id: 'analysis', no: '6', name: '결과 분석', short: '분석', inst: 'PC', device: 'QX Manager', tag: 'QX Manager' },
];

// 부품: 기능(what), 관리·주의(care), 관련 에러(errors: [증상, 해결]), 출처(src)
export const PARTS = {
  // ── Droplet Generator
  dg_body: {
    st: 'dg', name: 'Droplet Generator 본체',
    what: '카트리지 가운데 줄의 시료 20 µL와 아래 줄의 오일 70 µL로 droplet을 만든다. droplet은 위 줄에 모이고, 그중 40 µL를 plate로 옮긴다. 한 번에 8개 시료.',
    care: ['공기가 잘 돌도록 뒤로 약 25 cm, 양옆으로 약 13 cm 띄워 둔다.', '전원을 연결하면 전원등이 초록으로 켜지는지 확인한다.'],
    src: 'QG 1장',
  },
  dg_button: {
    st: 'dg', name: '문 버튼',
    what: '누르면 초록 문이 뒤로 들어가며 열리고, 다시 누르면 닫힌다. 문이 닫히면 droplet 생성이 시작된다.',
    care: ['장갑에 오일이 묻은 채로 누르지 않는다.'],
    src: 'QG 2-2-(4)',
  },
  dg_lid: {
    st: 'dg', name: '초록 문',
    what: '카트리지 홀더를 덮는 문. 생성이 끝날 때까지 닫아 둔다.',
    care: ['진행등이 초록으로 깜빡이는 동안(생성 중)에는 열지 않는다.'],
    src: 'QG 2-2-(5)',
  },
  dg_leds: {
    st: 'dg', name: '상태등 3개 (전원 · 홀더 · 진행)',
    what: '왼쪽부터 전원, 카트리지 홀더, 진행 상태를 보여 준다.',
    table: [
      ['', '전원', '홀더', '진행'],
      ['초록 켜짐', '전원 켜짐', '홀더 장착됨', '생성 완료'],
      ['초록 깜빡임', '–', '–', '생성 중'],
      ['주황 깜빡임', '–', 'gasket 없음 · 빈 well', 'well 용량 부족'],
      ['꺼짐', '전원 꺼짐', '홀더 없음', '대기'],
    ],
    errors: [
      ['홀더등이 주황으로 깜빡임', 'gasket이 양쪽 hook에 걸렸는지, 8칸 모두 시료와 오일이 들어갔는지 확인한다.'],
      ['오일을 모든 칸에 넣지 않음 → 압력 센서가 작동해 생성이 중단됨', '8칸 모두 오일을 넣고 다시 한다.'],
      ['일부 칸에 시료나 오일이 없음 → 그 칸에 droplet이 안 생김', '모든 칸에 시료(또는 buffer control)와 오일을 넣는다.'],
    ],
    src: 'QG 2-2-(5) 표, TS 3-10',
  },
  dg_bay: {
    st: 'dg', name: '홀더 자리',
    what: '카트리지 홀더가 놓이는 자리. 가운데 금속판과 핀 2개에 맞춰 놓는다.',
    care: ['오일이 떨어져 있으면 보풀 없는 티슈로 닦고 넣는다.'],
    src: '사진 1022–1025',
  },
  pipette_8ch_100: {
    st: 'dg', name: '8채널 피펫 10–100 µL',
    what: 'Eppendorf Research plus 8채널 10–100 µL. 이 실습은 이 피펫 하나로 시약 통의 오일 70 µL를 카트리지 아래 줄(Oil) 8칸에 한 번에 넣고, 생성된 droplet 40 µL를 96-well plate로 옮긴다.',
    care: ['부피는 큰 값에서 작은 값 쪽으로 돌려 맞춘다.', '1번 채널이 카트리지 1번 칸에 오게 방향을 맞춘다.', '오일을 넣을 때와 droplet을 옮길 때마다 200 µL 팁 상자(노란 걸쇠)에서 새 팁 8개를 끼운다.', 'droplet은 팁을 well 벽과 바닥이 만나는 곳에 30–45°로 대고 천천히 빨아들인다(수직 금지). plate에 넣을 때는 팁을 well 옆벽에 대고 약 5초에 걸쳐 천천히 내보낸다.', 'Bio-Rad 표는 오일에 8채널 200 µL 피펫, droplet에 50 µL 피펫을 적는다. 70 µL와 40 µL는 이 피펫의 범위 안이다.'],
    src: 'Eppendorf Research plus 설명서 §4.1·§8.3 시험 팁 표·§9.3.1, DG 설명서 Rev C 표 1.2·§2.2–2.3, Applications Guide 10장'
  },
  strip8: {
    st: 'dg', name: '8-strip 튜브 (반응액)',
    what: '반응액을 미리 나눠 만들어 두는 0.2 mL 튜브 8개 한 줄. 이 실습은 1번 NTC, 2번 양성 대조, 3–6번 시료, 7–8번 1X buffer control이다.',
    care: ['시료가 없는 튜브는 1X buffer control로 채운다. 카트리지 8칸 모두 액체가 있어야 한다.', '1번 튜브(NTC)부터 차례로 넣는다. TS는 오염을 줄이려고 NTC를 먼저 넣으라고 한다.', '반응액은 실온에 약 3분 두었다가 카트리지에 넣는다.', '튜브와 거치대 모양은 단순화했다.'],
    src: 'DG 설명서(10031907) 시료 준비, DG 설명서 Rev C §2.2, TS 3-1',
  },
  pipette_1ch_20: {
    st: 'dg', name: '단일 피펫 2–20 µL',
    what: 'Eppendorf Research plus 2–20 µL. 이 실습은 20 µL로 맞춰 8-strip의 반응액을 1번 튜브부터 하나씩 카트리지 가운데 줄(Sample)에 넣는다. 칸마다 새 20 µL 필터 팁을 끼운다.',
    care: ['부피는 큰 값에서 작은 값 쪽으로 돌려 맞춘다.', 'Bio-Rad는 시료에 20 µL 필터 팁만 쓰고 200 µL 팁은 쓰지 말라고 한다.', '팁을 well 벽을 따라 약 15° 기울여 바닥 턱을 지날 때까지 내려 넣고, 바닥 가장자리에 대고 천천히 내보낸다. 절반쯤 넣은 뒤 팁을 벽을 따라 올리며 나머지를 넣고, 첫째 멈춤을 넘겨 누르지 않는다.', '바닥에 기포가 생기면 droplet 수가 2,500–7,000개 줄 수 있다.'],
    src: 'Eppendorf Research plus 설명서 §4.1, DG 설명서 Rev C 표 1.2·§2.2',
  },
  pipette_1ch_200: {
    st: 'dg', name: '단일 피펫 20–200 µL',
    what: 'Eppendorf Research plus 20–200 µL. 이 실습에서는 쓰지 않는다.',
    care: ['부피는 큰 값에서 작은 값 쪽으로 돌려 맞춘다.', '모델 겉모습은 2–20 µL 단일 피펫과 같고 부피 숫자만 다르다(근사).'],
    src: 'Eppendorf Research plus 설명서 §4.1·§8.3 시험 팁 표',
  },
  pipette_8ch_10: {
    st: 'dg', name: '8채널 피펫 0.5–10 µL',
    what: 'Eppendorf Research plus 8채널 0.5–10 µL. 10 µL 이하의 적은 부피를 8개씩 한 번에 옮길 때 쓴다.',
    care: ['작은 부피일수록 오차가 커진다(0.5 µL에서 ±12%). 가능하면 부피를 늘려 희석해 쓴다.'],
    src: 'Eppendorf Research plus 설명서 §8.3, §9.3.1',
  },
  reservoir: {
    st: 'dg', name: '시약 통',
    what: 'droplet generation oil을 부어 두는 얕은 통. 8채널 피펫으로 8칸을 한 번에 빨아들여 카트리지 아래 줄(Oil)에 70 µL씩 넣는다.',
    care: ['카트리지 8칸이면 오일 700 µL를 붓는다(96칸이면 6,860 µL).', '시료를 먼저 넣고 오일을 넣은 뒤 바로 droplet을 만든다.', '통 크기는 단순화했다.'],
    src: 'DG 설명서 Rev C §2.2, 표 2.1',
  },
  oil_vial: {
    st: 'dg', name: '오일 병 (droplet generation oil)',
    what: 'droplet을 만드는 오일. 7 mL 병 10개가 한 상자로 온다. 이 실습은 이 병의 오일을 시약 통에 부어 쓴다.',
    care: ['쓰는 supermix에 맞는 오일을 쓴다. probe용 supermix에는 for Probes, EvaGreen supermix에는 for EvaGreen 오일이다.', '카트리지 8칸이면 700 µL를 시약 통에 붓는다.', '병 크기와 라벨은 단순화했다.'],
    src: 'QG 표 1.2, DG 설명서 Rev C §2.2·표 2.1, Bio-Rad 오일 제품 설명서',
  },
  tips20: {
    st: 'dg', name: '20 µL 필터 팁 상자',
    what: '시료를 넣을 때 쓰는 20 µL 필터 팁. 팁 위쪽에 흰 필터가 들어 있다. 시료마다 새 팁을 쓴다.',
    care: ['Bio-Rad DG 설명서는 시료에 20 µL 필터 팁만 쓰고 200 µL 팁은 쓰지 말라고 한다.', '팁은 한 번만 쓴다(다시 쓰면 오염·부피 오차).', '팁 길이와 상자 크기, 걸쇠 색은 근사다. 쓰는 피펫에 맞는 팁을 고른다.'],
    src: 'DG 설명서 Rev C 표 1.2·§2.2, Eppendorf 설명서 §2.2',
  },
  tips200: {
    st: 'dg', name: '200 µL 팁 상자',
    what: '피펫 끝에 끼우는 일회용 200 µL 팁. 이 실습은 오일을 넣을 때와 droplet을 옮길 때 8채널 10–100 µL에 8개씩 새로 끼운다. 걸쇠의 노랑은 Eppendorf 2–200 µL 팁 색이다.',
    care: ['팁은 한 번만 쓴다(다시 쓰면 오염·부피 오차).', 'droplet은 입구가 넓거나 좁은 팁이 아닌 보통 200 µL 팁으로 옮긴다. 제조사가 승인한 팁은 Rainin과 Eppendorf다.', '상자 크기와 걸쇠 모양은 Eppendorf 상자를 본뜬 것이다.'],
    src: 'Eppendorf 설명서 §2.2·§8.3 시험 팁 표, DG 설명서 Rev C §2.2–2.3, Applications Guide 10장',
  },
  tip_waste: {
    st: 'dg', name: '폐팁통',
    what: '쓴 팁을 빼서 버리는 통. 팁은 한 번만 쓰고 바로 버린다.',
    care: ['팁을 다시 쓰면 오염과 부피 오차가 생긴다.'],
    src: 'Eppendorf 설명서 2.2, TS 3-1',
  },
  holder: {
    st: 'dg', name: 'DG8 카트리지 홀더',
    what: '카트리지를 잡아 주는 틀. 가운데를 눌러 벌리고, 카트리지를 오른쪽부터 넣은 뒤 양끝을 밀어 맞물린다.',
    care: ['Droplets · Sample · Oil 줄 표시를 보고 방향을 맞춘다.'],
    src: 'QG 2-2-(1)',
  },
  cartridge: {
    st: 'dg', name: 'DG8 카트리지',
    what: '3줄 × 8칸. 위 줄 Droplets(생성된 droplet), 가운데 Sample(시료 20 µL), 아래 Oil(generation oil 70 µL).',
    care: [
      '반드시 시료를 먼저 넣고 그다음 오일을 넣는다.',
      'well 바닥에 기포가 생기지 않게 넣는다.',
      '시료가 없는 칸은 1X buffer control 20 µL로 채운다. 증류수만 넣지 않는다.',
      '카트리지 안에서 섞지 않는다. 튜브에서 다 섞은 뒤 넣는다.',
      '한 번 쓰고 버린다(재사용 금지).',
    ],
    errors: [
      ['NTC에 양성 droplet', '카트리지·gasket·팁을 재사용하지 않는다. NTC를 먼저 넣는다.'],
      ['칸 일부에 시료나 오일을 안 넣음', '모든 칸을 채우고 다시 한다. 시료 → 오일 순서를 지킨다.'],
      ['팁을 바꾼 뒤 갑자기 droplet이 안 생김', '팁 불량일 수 있다. 품질 좋은 팁(필터 팁)으로 바꾼다.'],
    ],
    src: 'QG 2-2-(2), TS 3-1·3-4·3-10·3-11',
  },
  gasket: {
    st: 'dg', name: 'DG8 gasket',
    what: '카트리지 위를 덮어 압력이 새지 않게 하는 고무 시트.',
    care: ['홀더 왼쪽 hook에 걸고 오른쪽으로 당겨 오른쪽 hook에도 건다. 이때 용액이 튀지 않게 한다.', '생성 후에는 천천히 벗기고 버린다(재사용 금지).'],
    errors: [['gasket이 없거나 덜 걸림 → 홀더등 주황 깜빡임', '양쪽 hook에 모두 걸렸는지 확인한다.']],
    src: 'QG 2-2-(3), 2-2-(7)',
  },
  plate: {
    st: 'dg', name: '96-well PCR plate',
    what: 'droplet 40 µL를 옮겨 담는 plate. 퀵가이드 권장: Eppendorf twin.tec semi-skirted 96-well.',
    care: [
      '카트리지 위 줄에서 팁과 카트리지 바닥 사이를 30–45°로 두고 천천히 빨아들인다.',
      'plate에는 천천히 분주한다. 속도를 조절할 수 있는 피펫이면 가장 느린 속도로 둔다.',
      '플레이트 방향(A1)을 확인한다.',
    ],
    errors: [
      ['작은 droplet이 많음(깨짐) · 큰 droplet(합쳐짐)', '옮길 때 천천히. 속도 조절되는 전동 멀티채널 피펫을 쓴다.'],
      ['reader가 막혀 droplet이 지저분하게 보임', '옮길 때 피펫 압력으로 droplet이 깨진 경우가 있다. 천천히 옮기고, 속도 조절되는 전동 멀티채널 피펫을 쓴다.'],
    ],
    src: 'QG 2-2-(7), TS 3-12·3-14·3-15',
  },

  // ── PX1
  px1_body: {
    st: 'px1', name: 'PX1 PCR Plate Sealer',
    what: 'PCR 중 droplet이 증발하지 않게 plate 위에 호일을 열로 붙인다.',
    care: ['실링 후 30분 안에 PCR을 시작한다.', 'PCR 전 실링된 plate는 4 °C에서 4시간까지 둘 수 있다.'],
    src: 'QG 3-1-(1), 3-1-(6)',
  },
  px1_screen: {
    st: 'px1', name: '터치스크린',
    what: '켜면 "Remove plate support block" 안내가 나온다. OK를 누르면 홈 화면. 온도·시간을 누르면 숫자판이 뜬다.',
    care: ['QX200용: 온도 180 °C, 시간 5초(퀵가이드는 5–7초). PX1의 온도 입력 범위는 100–190 °C.', '▲ 버튼으로 드로어를 열고 닫는다. Seal을 누르면 자동으로 실링한다.', '켤 때 드로어에 블록이나 frame이 있으면 꺼낸 뒤 OK를 누른다.'],
    src: 'QG 3-1-(1)~(5)',
  },
  px1_drawer: {
    st: 'px1', name: '드로어',
    what: 'plate support block → plate → pierceable foil 순서로 올린다. 이 호일에는 sealing frame을 쓰지 않는다(제조사 설명서).',
    care: ['블록이 뜨거울 수 있다(Caution: block may be hot).', '움직이는 동안 손을 넣지 않는다.', '다 쓰면 블록을 꺼내 두고 빈 드로어를 닫는다.'],
    src: 'QG 3-1-(3)~(4)',
  },
  px1_heater: {
    st: 'px1', name: '안쪽 가열판',
    what: '드로어가 들어가면 위에서 눌러 호일을 붙인다. 180 °C까지 오른다.',
    care: ['드로어 안쪽을 만지지 않는다.'],
    src: 'QG 3-1-(2)',
  },
  block: {
    st: 'px1', name: 'Plate support block',
    what: '드로어에 놓는 알루미늄 블록. plate의 well이 들어가 받쳐진다.',
    care: ['96-well 면을 위로 놓는다.', '실링 직후 뜨겁다.'],
    src: 'QG 3-1-(3)',
  },
  foil: {
    st: 'px1', name: 'Pierceable foil seal',
    what: '바늘로 뚫을 수 있는 호일. reader가 이 호일을 뚫고 droplet을 빨아들인다.',
    care: ['plate 위에 잘 맞춰 올린다.'],
    src: 'QG 3-1-(4), 표 1.2 (181-4040)',
  },
  frame: {
    st: 'px1', name: 'Sealing frame',
    what: '일부 seal(Permanent Clear, Peelable Foil 등)을 제자리에 잡아 주는 금속 틀. ddPCR에 쓰는 pierceable foil 위에는 올리지 않는다.',
    care: ['제조사 설명서: 호일을 덮은 plate 위에 frame을 올리지 말 것(frame은 다른 seal용).', '국문 퀵가이드(QG)는 frame을 덮으라고 적혀 있어 제조사와 다르다. 제조사 설명서를 따른다.'],
    src: 'DG 설명서 Rev C 2.3, PX1 설명서 2장 3E, QG 3-1-(4)',
  },

  // ── T100
  t100_body: {
    st: 't100', name: 'T100 Thermal Cycler',
    what: '이 설명서에서 ddPCR plate를 돌리는 PCR 기기. 퀵가이드와 troubleshooting은 C1000 기준이라 뚜껑 여닫는 방식이 다르다.',
    care: ['plate를 넣고 뚜껑을 단단히 닫은 뒤 실행한다.'],
    src: '사진 1086–1104, QG 3-2',
  },
  t100_lid: {
    st: 't100', name: '가열 뚜껑',
    what: '뚜껑을 105 °C로 데워 plate 위쪽에 물이 맺히지 않게 한다.',
    care: ['끝까지 단단히 닫는다.'],
    errors: [
      ['뚜껑이 덜 닫힌 채 돌림', '초록 손잡이를 끝까지 눌러 단단히 닫는다. (TS 3-5)'],
      ['뚜껑을 완전히 연 채 돌림 → droplet 수가 크게 줄어듦', '뚜껑을 닫고 다시 한다. TS의 사례(C1000)에서는 well당 약 600개 미만이었다. (TS 3-6)'],
    ],
    src: 'QG 3-2 표 주석, TS 3-5·3-6 (TS 사례는 C1000 기준)',
  },
  t100_handle: {
    st: 't100', name: '초록 손잡이',
    what: '손잡이를 들어 올리면 뚜껑이 뒤쪽 경첩을 따라 열린다.',
    src: '영상 1109',
  },
  t100_block: {
    st: 't100', name: '96-well 블록',
    what: 'plate가 놓이는 가열·냉각 블록.',
    care: ['A1이 왼쪽 위로 오게 놓는다.'],
    errors: [['가장자리 well만 결과가 다름(edge effect)', 'PCR 기기 온도 균일도를 점검한다. 증발이 있었는지 확인한다.']],
    src: 'TS 3-13',
  },
  t100_screen: {
    st: 't100', name: '터치스크린',
    what: '프로토콜을 입력·실행한다. 시료 부피 40 µL, 뚜껑 105 °C, ramp rate 2 °C/s(퀵가이드: 모든 온도 단계).',
    care: ['쓰는 supermix에 맞는 조건을 고른다(아래 표).', '변성 → annealing/extension을 한 묶음으로 40회 반복한다.'],
    src: 'QG 3-2-(1)',
  },
  t100_usb: { st: 't100', name: 'USB 단자', what: 'USB 메모리를 꽂는 단자.', src: '사진 1089' },

  // ── Reader
  rd_body: {
    st: 'reader', name: 'Droplet Reader 본체',
    what: 'plate의 각 well에서 droplet을 한 줄로 흘려 보내며 형광(FAM · HEX/VIC)을 하나씩 읽는다.',
    care: ['reader oil을 새로 바꾼 뒤에는 QX Manager의 System 탭 → Tools에서 Prime과 Flush를 한다.', 'Flush는 실험 전 필수 단계가 아니다. 예전 QuantaSoft 기준으로 쓴 QG는 실험 전마다 하라고 하지만, QX Manager 설명서는 오일병·폐액병을 갈 때와 1주 이상 쓰지 않았을 때 하라고 적었다. 실험 전에 할지는 장비 담당자에게 확인한다.'],
    errors: [
      ['reader 막힘으로 droplet이 지저분하게 보임', 'droplet을 plate로 옮길 때 천천히 옮긴다(깨진 droplet이 원인인 경우). 막힘이 계속되면 장비 담당자에게 알린다.'],
      ['한 well에 cluster가 예상보다 많이 생김(bimodal)', '새 카트리지로 다시 만들고, 시료를 충분히 섞는다. TS는 reader Flush도 드는데, 하기 전에 장비 담당자에게 확인한다.'],
    ],
    src: 'QG 4-2-(2), TS 3-12·3-23, QX Manager 설명서 부록 B',
  },
  rd_power: {
    st: 'reader', name: '전원 스위치 (뒷면)',
    what: '본체 뒤쪽에 있다.',
    care: ['켠 뒤 30분 예열하고 PC와 QX Manager를 켠다.'],
    src: 'QG 4-1-(1)·(3)',
  },
  rd_leds: {
    st: 'reader', name: '상태등 4개 (전원 · 병 · plate · 진행)',
    what: '왼쪽부터 전원, 오일·폐액 병, plate holder, 진행 상태.',
    table: [
      ['', '전원', '병', 'plate', '진행'],
      ['초록 켜짐', '켜짐', '양 충분', '장착됨', '완료'],
      ['초록 깜빡임', '–', '오일 <40% 또는 폐액 >70%', '–', '읽는 중'],
      ['주황 깜빡임', '–', '오일 <10% 또는 폐액 >90%', '–', '읽는 중 에러'],
      ['꺼짐', '꺼짐', '–', 'plate 없음', '대기'],
    ],
    care: ['병 상태가 초록이면 시작할 수 있다. 초록으로 깜빡일 때 몇 well까지 읽을 수 있는지는 설명서마다 기준이 달라 확인 필요. 주황 깜빡임이면 시작이 안 된다 → 오일병이나 폐액병을 바꾸고 Prime과 Flush를 한다.'],
    src: 'QX Manager 설명서 p.32 표 10, QG 4-1-(2) 표',
  },
  rd_door: { st: 'reader', name: '초록 문', what: 'plate holder를 넣고 빼는 문. 버튼으로 여닫는다.', src: 'QG 4-1-(5)' },
  rd_button: { st: 'reader', name: '문 버튼', what: '문 위쪽의 버튼. 눌러서 열고 닫는다.', src: 'QG 4-1-(5)' },
  rd_holder: {
    st: 'reader', name: 'Plate holder 자리',
    what: '조립한 plate holder를 넣는 자리. 넣으면 상태등 3개(전원 · 병 · plate)가 켜져야 한다.',
    care: ['release tab 두 개가 모두 내려갔는지 확인한다.'],
    src: 'QG 4-1-(5)·(6)',
  },
  rd_back: {
    st: 'reader', name: '폐액 통 (뒤쪽)',
    what: '본체 뒤의 흰 통. Reader에서 나온 폐액이 튜브를 따라 이 통에 모인다. 옆의 작은 병은 용도를 아직 확인하지 못했다.',
    care: ['병 상태등이 초록으로 깜빡이면(폐액 70% 초과 등) 여유를 확인하고, 주황으로 깜빡이면(폐액 90% 초과 등) 비운 뒤 시작한다.', '튜브가 꺾이거나 빠지지 않았는지 확인한다.'],
    src: '사진 1120–1124, QG 4-1-(2) 표',
  },
  plateholder: {
    st: 'reader', name: 'Plate holder (base + top)',
    what: '검은 base에 실링된 plate를 놓고, 위에 스테인리스 top을 덮어 양쪽 tab을 "Down"으로 내린다.',
    care: ['plate의 상하·좌우가 바뀌면 장착되지 않는다. A1 방향을 맞춘다.'],
    src: 'QG 4-1-(4)',
  },
  plateholder_top: {
    st: 'reader', name: 'Plate holder top',
    what: 'A–H, 1–12가 새겨진 스테인리스 판. 양끝 tab을 눌러 고정한다.',
    src: '사진 1080–1085',
  },
  pc: {
    st: 'analysis', name: 'PC · QX Manager',
    what: '판 등록과 설정(Add Plate → Configure Plate), 실행(Start Run), 분석(Analysis)을 하는 프로그램.',
    care: ['판독기를 USB로 연결하고 전원을 켠 뒤 QX Manager를 연다. 판독기가 꺼져 있으면 Add Plate가 켜지지 않아 run할 plate의 정보를 고치거나 template을 불러올 수 없다.', 'well 배치가 같고 시료 이름만 조금 바뀌는 실험을 되풀이하면 그 설정을 template으로 등록해 둔다. 다음에는 Plate Information 탭에서 template을 불러와 바뀐 칸만 고친다.', 'EvaGreen을 썼으면 Plate Information에서 EvaGreen Supermix를 고르고, target의 Signal Ch1을 EvaGreen으로 둔다.', 'Probe 실험은 target마다 Signal Ch1·Ch2를 실제 probe 색(FAM, HEX 또는 VIC)으로 고르고, 쓰지 않는 채널은 None으로 둔다. 예전 QuantaSoft 때는 run에서 dye set을 FAM/VIC로 잘못 골라 1D에서 음성 아래에 띠가 생긴 사례가 있다(TS 3-9).'],
    src: 'QX Manager 설명서 3장 p.31, 6–7장, TS 3-9',
  },
};

// 단계별 부품 순서 (번호 표시용)
export const STATION_PARTS = {
  dg: ['dg_body', 'dg_button', 'dg_lid', 'dg_leds', 'dg_bay', 'holder', 'cartridge', 'gasket', 'plate', 'strip8', 'pipette_1ch_20', 'pipette_8ch_100', 'pipette_8ch_10', 'pipette_1ch_200', 'tips20', 'tips200', 'oil_vial', 'reservoir', 'tip_waste'],
  px1: ['px1_body', 'px1_screen', 'px1_drawer', 'px1_heater', 'block', 'foil', 'frame'],
  t100: ['t100_body', 't100_lid', 't100_handle', 't100_block', 't100_screen', 't100_usb'],
  reader: ['rd_body', 'rd_door', 'rd_button', 'rd_leds', 'rd_holder', 'plateholder', 'plateholder_top', 'rd_power', 'rd_back'],
  analysis: ['pc'],
};

// 반응액 조성 (20 µL 기준) — QG 2-1-(3)
export const SUPERMIX = {
  probe: {
    name: 'ddPCR Supermix for Probes', cat: '186-3026 등',
    rows: [['2x ddPCR Supermix for Probes', 10, ''], ['FAM 표적 Forward primer', 0.5, ''], ['FAM 표적 Reverse primer', 0.5, ''], ['FAM probe', 0.5, ''], ['HEX 표적 Forward primer', 0.5, ''], ['HEX 표적 Reverse primer', 0.5, ''], ['HEX probe', 0.5, ''], ['DNA + 물', 7, 'DNA 1–2 µL(농도와 실험에 따라) + 물']],
    pcr: [['Enzyme activation', '95', '10 min', 1], ['Denaturation', '94', '30 sec', 40], ['Annealing/extension', '60', '1 min', 40], ['Enzyme deactivation', '98', '10 min', 1], ['Hold', '4', '30 min', 1]], // Bio-Rad 인서트 10000162843 Ver B(2023) 표 2: QX200은 4 °C 30 min
  },
  nodutp: {
    name: 'ddPCR Supermix for Probes (No dUTP)', cat: '186-3023 등',
    rows: [['2x ddPCR Supermix for Probes (No dUTP)', 10, ''], ['FAM 표적 Forward primer', 0.5, ''], ['FAM 표적 Reverse primer', 0.5, ''], ['FAM probe', 0.5, ''], ['HEX 표적 Forward primer', 0.5, ''], ['HEX 표적 Reverse primer', 0.5, ''], ['HEX probe', 0.5, ''], ['DNA + 물', 7, 'DNA 1–2 µL(농도와 실험에 따라) + 물']],
    pcr: [['Enzyme activation', '95', '10 min', 1], ['Denaturation', '94', '30 sec', 40], ['Annealing/extension', '60', '1 min', 40], ['Enzyme deactivation', '98', '10 min', 1], ['Hold (선택)', '4', '∞', 1]],
  },
  evagreen: {
    name: 'QX200 ddPCR EvaGreen Supermix', cat: '186-4033 등',
    rows: [['2x QX200 ddPCR EvaGreen Supermix', 10, ''], ['Forward primer', null, '최종 100–250 nM'], ['Reverse primer', null, '최종 100–250 nM'], ['DNA + 물', null, 'DNA 100 ng 이하']],
    pcr: [['Enzyme activation', '95', '5 min', 1], ['Denaturation', '95', '30 sec', 40], ['Annealing/extension', '60', '1 min', 40], ['Signal stabilization', '4', '5 min', 1], ['Signal stabilization', '90', '5 min', 1], ['Hold (선택)', '4', '∞', 1]],
  },
};

// 문제 해결 (TS 3장 요약) — 단계별
export const TROUBLE = [
  { st: 'prep', t: 'NTC에 양성 droplet (오염)', s: 'amplicon이 없는 PCR 후드에서 준비 · 카트리지·gasket·팁 재사용 금지 · NTC를 먼저 넣기', n: 'TS 3-1' },
  { st: 'prep', t: '농도가 들쭉날쭉', s: '오염 확인 · 시료를 만들 때 충분히 vortex', n: 'TS 3-2' },
  { st: 'prep', t: '반복 well끼리 차이 큼 (덜 섞임)', s: '완성한 반응액은 부피의 90%로 10번 피펫팅 또는 15초 vortex (TS는 5회 이상) · 튜브에서 다 섞은 뒤 카트리지에 넣기 · 정확한 피펫·팁', n: 'TS 3-4 · Bio-Rad 응용 가이드 10장' },
  { st: 'prep', t: '거의 모든 droplet이 양성 (포화)', s: 'template 양을 줄여 다시 · 농도 정량', n: 'TS 3-16' },
  { st: 'prep', t: 'Rain (양성 아래로 퍼짐)', s: 'DNA는 최대 66 ng, 처음엔 5–10 ng 권장 · RNA는 qPCR Ct 약 30 수준의 양', n: 'TS 3-20' },
  { st: 'prep', t: '제한효소를 잘못 씀', s: 'target 부위에 자르는 자리가 없는 효소 사용', n: 'TS 3-8' },
  { st: 'dg', t: '칸에 시료·오일을 안 넣음', s: '일부 칸이 비면 그 칸에 droplet이 안 생기고, 오일을 모든 칸에 안 넣으면 압력 센서가 작동해 생성이 중단됨 · 모든 칸을 채우기 · 시료 20 µL 먼저, 오일 70 µL 나중 · 빈 칸에 증류수만 넣지 않기', n: 'TS 3-10' },
  { st: 'dg', t: '팁 문제로 droplet이 안 생김', s: '고품질 팁 또는 필터 팁 · TS: 시료는 20 µL 피펫, 오일·droplet은 200 µL 피펫', n: 'TS 3-11' },
  { st: 'dg', t: '작은 droplet (깨짐) · 큰 droplet (합쳐짐)', s: 'plate로 옮길 때 천천히 · 속도 조절되는 전동 멀티채널 피펫', n: 'TS 3-14·3-15' },
  { st: 't100', t: '뚜껑이 덜 닫힘', s: '뚜껑을 끝까지 단단히 닫기', n: 'TS 3-5' },
  { st: 't100', t: '뚜껑을 완전히 연 채 돌림', s: '뚜껑을 닫고 다시 · TS 사례(C1000)에서는 droplet이 well당 약 600개 미만', n: 'TS 3-6' },
  { st: 't100', t: '가장자리 well 이상 (edge effect)', s: 'PCR 기기 온도 점검 · deep-well 블록 권장', n: 'TS 3-13' },
  { st: 't100', t: 'Probe 분해 (PCR 후 방치)', s: 'PCR 끝나면 바로 읽기 · 4 °C에서 안정화 · primer·probe 보관 주의', n: 'TS 3-3' },
  { st: 'reader', t: 'reader 막힘 (지저분한 droplet)', s: 'droplet을 plate로 옮길 때 천천히 · 속도 조절되는 전동 멀티채널 피펫', n: 'TS 3-12' },
  { st: 'reader', t: '한 well에 cluster가 예상보다 많이 생김 (bimodal)', s: '새 카트리지로 다시 · 충분히 섞기 · reader Flush는 장비 담당자에게 확인', n: 'TS 3-23' },
  { st: 'analysis', t: 'EvaGreen인데 Probe supermix로 설정', s: 'QX Manager의 Plate Information에서 실제 쓴 supermix 선택', n: 'TS 3-7' },
  { st: 'analysis', t: '예전 QuantaSoft에서 dye set을 FAM/VIC로 골라 음성 아래에 띠가 생김', s: 'TS 사례에서는 FAM/HEX로 다시 함 · QX Manager에서는 target별 Signal 색을 실제 probe 색과 맞추기', n: 'TS 3-9' },
  { st: 'analysis', t: '양성·음성 분리가 나쁨', s: 'gradient PCR로 온도 최적화 · probe 250 nM · primer/probe 재설계 · probe 분해 방지', n: 'TS 3-18' },
  { st: 'analysis', t: 'duplex에서 띠가 여러 개', s: '1D 대신 2D로 분석 (probe 교차 반응·경쟁 확인)', n: 'TS 3-19' },
  { st: 'analysis', t: 'NTC 신호가 높음', s: '새 probe를 10 mM Tris(pH 8.0–8.5)에 녹여 −20 °C 보관 (TS는 TE 대신 증류수라고 적었지만, 제조사는 물에 둔 probe가 분해될 수 있다고 함. 바꾸기 전에 장비 담당자와 상의) · 재설계', n: 'TS 3-22 · Bio-Rad 응용 가이드 10장 p.114' },
];
