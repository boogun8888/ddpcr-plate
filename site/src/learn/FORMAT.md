# 학습 자료 데이터 형식

각 장은 `site/src/learn/sec_<id>.js` 한 파일이다. 화면은 `learn.js`가 그린다. 장 파일에는 HTML을 쓰지 않는다.

```js
export default {
  id: 'design',                 // 영문 소문자 (주소 #learn/design)
  no: 2,                        // 목차 순서
  title: '실험 설계',
  lead: '한두 문장 요약',
  blocks: [ ... ],
};
```

## 블록 종류
| type | 필드 | 쓰임 |
|---|---|---|
| `h` | `text`, `id`(선택, 영문) | 소제목 (목차에 나옴) |
| `p` | `text`, `cite` | 문단 |
| `list` | `items: [{ text, cite }]`, `ordered`(선택) | 목록 |
| `steps` | `items: [{ title, text, cite }]` | 순서가 있는 절차 |
| `table` | `caption`, `head: [..]`, `rows: [[..], ..]`, `cite`, `note` | 표 (칸 안 글자는 짧게) |
| `callout` | `kind: 'tip'|'warn'|'why'|'lab'`, `title`, `text`, `cite` | 팁 / 주의 / 왜 그런가 / 국문 참고 문서(QG·TS)·3D 실습과 제조사 자료의 차이 |
| `decision` | `question`, `options: [{ label, when, then, cite }]` | 목적에 따라 고르는 안내 (예: Probe vs EvaGreen) |
| `formula` | `expr`, `vars: [{ sym, text }]`, `example`, `cite` | 계산식 (expr는 평문: `λ = −ln(1 − p)`) |
| `calc` | `id` | 화면 계산기 자리 (`mastermix`, `conc`) |
| `figure3d` | `station`, `text` | 3D 실습 화면으로 가는 단추 (`dg`, `px1`, `t100`, `reader`, `analysis`) |
| `papers` | `tags: [..]`, `text` | 관련 논문 카드 목록 (논문 `supports` 태그로 거름) |

`text` 안에서 `**굵게**`만 쓴다. 줄바꿈 없이 문장으로 쓴다.

## 출처 `cite`
문자열 배열. 형식 `"<출처키>@<위치>"` — 예: `"mf:appguide@p.12"`, `"mf:dg@Sec 1.3"`, `"lab:QG@2-2"`, `"paper:hindson2011@Fig 3"`.
- 출처키 목록: `sources.json` (제조사·연구실 자료), 논문 키는 `papers.json`의 `key`.
- **수치(부피·농도·온도·시간·횟수·개수)가 들어간 문장은 반드시 cite를 단다.** 출처에 없는 수치는 쓰지 않는다.
- 제조사 프로토콜이 기본이다. 목적에 따라 바뀌는 것(Probe/EvaGreen 선택, 양성·음성 나누기, 해석)은 논문을 근거로 단다.
- 국문 참고 문서(QG·TS)와 제조사 자료가 다르면 둘 다 적고 차이를 `callout kind:'lab'`으로 알린다.

## 문체
- 한국어, 학부 연구생이 처음 배우는 눈높이. 결론(무엇을 하라)을 먼저, 이유는 뒤에.
- 영어 용어는 처음 나올 때 한 번 괄호로 (예: 비주형 대조군(NTC)).
- 마지막 줄에 한두 단어만 남거나 가운뎃점(·)에서 끊기지 않게 짧은 문장으로.

## 계산기 자료 (해당 장에만)
- `sec_mastermix.js`의 객체에 `recipes: [{ id, name, total_ul, load_ul, components: [{ name, stock, final, ul }], note, cite }]`
  - `ul`은 반응당 µL 숫자, 또는 `'template'`(주형: 사용자가 입력) / `'water'`(나머지 채움). total_ul은 만드는 양(예: 22), load_ul은 카트리지에 넣는 양(예: 20).
- `sec_analysis.js`의 객체에 `droplet_nl` (분석 프로그램이 쓰는 droplet 부피, 출처는 본문 formula 블록에)
| `img` | `key`, `caption` | 렌더 그림 (`img/<key>.jpg`, `blender/v3/render_hq.py`가 만듦). 장 소제목 뒤 자동 배치는 `learn.js`의 `FIG_AT` |
