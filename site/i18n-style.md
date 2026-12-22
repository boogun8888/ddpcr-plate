# English edition — translation rules

The site is written in Korean. `node site/i18n-extract.mjs` collects every Korean string. The English text lives in `src/i18n/en.json` as `{"Korean source": "English"}`. Do not edit the Korean sources to add English.

## Readers
Graduate students and researchers who are about to run a Bio-Rad QX200 ddPCR experiment. Use plain, direct US English. Use sentence case for headings.

## Keep exactly as in the source
- Placeholders such as `{0}` and `{1}` (each one, once), HTML tags and attributes, `**bold**` markers, `\n`, and leading or trailing spaces.
- Citation keys and page references such as `mf:dg-revc@Sec 2.2`, `p.11`, `pp.6–8`, `Table 1.1`, `Fig 3`, and source codes QG, TS, EX.
- Numbers, units and symbols: µL, nL, °C, °C/s, nM, ng, copies/µL, ±, –, ×.
- Product and software names: QX200, QX Manager, QuantaSoft, PX1, T100, DG8, Droplet Generator, Droplet Reader, AutoDG, Eppendorf Research plus, Rainin, twin.tec.
- English technical terms that are already in English in the Korean text: droplet, gasket, supermix, master mix, threshold, cluster, rain, NTC, positive control, negative control, buffer control, template, primer, probe, well, plate, cartridge, holder, sealing, ramp rate, annealing, extension, 1D/2D plot, Flush, Prime.

## Wording
| Korean | English |
|---|---|
| 3D 실습 | 3D practice |
| A–Z 학습 | A–Z guide |
| 논문 | Papers |
| 부품 알아보기 | Explore parts |
| 직접 해보기 | Try it |
| 반응액 | reaction mix |
| 시료 | sample |
| 오일 | oil |
| 실링 / 실러 | sealing / sealer |
| 장비 담당자 | the instrument manager |
| 연구실 | the lab |
| 확인 필요 | to be confirmed |
| 제조사 | the manufacturer |
| 설명서 | manual |
| 장 | chapter |
| 팁 (피펫) | tip |
| 팁 상자 | tip box |
| 걸쇠 | latch |
| 8-strip | 8-strip tubes |
| 퀵가이드 / 국문 퀵가이드 | Korean quick guide |
| troubleshooting guide, 국문 | Korean troubleshooting guide |

## Rules
- Translate only. Do not add, drop, soften or "fix" any fact, number, warning or source. If the Korean seems wrong, translate it as written.
- Some strings are fragments joined in code (look at `at[].ctx`). Translate each fragment so the joined sentence reads naturally in English. A fragment that is only a Korean particle or counter may become a short English word or an empty string "".
- Instructions in the practice are imperatives ("Set the pipette to 20 µL."). Feedback messages are short ("Wrong tip box").
- Keep the length close to the Korean when the text sits on a button, tab or label.
- Korean typography notes (line breaks, particles) are translated as they are; do not rewrite them for English.
