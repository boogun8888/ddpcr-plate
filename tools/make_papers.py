# -*- coding: utf-8 -*-
"""논문 기록(_work/research/read_*.json) + 검증 결과(verify_*.json) + 한국어 요약(site/src/learn/papers_ko.json)
→ site/src/learn/papers.json (사이트의 논문 화면·출처가 읽음)

검증에서 나온 고침(corrections)은 기록 안에서 'was' 글자가 정확히 한 번 나오면 'should_be'로 바꾸고,
그렇지 않으면 check_note에 적어 화면에 보이게 한다.
사용: py tools/make_papers.py
"""
import json, re, pathlib, unicodedata

ROOT = pathlib.Path(__file__).resolve().parents[1]
RES = ROOT / "_work" / "research"
OUT = ROOT / "site" / "src" / "learn"


def key_of(name):
    """read_<First author>_<year>.json → hindson2011"""
    stem = name[len("read_"):-len(".json")]
    if stem.lower().startswith("dmiqe"):
        return "dmiqe" + re.findall(r"(\d{4})", stem)[-1]
    year = re.findall(r"(\d{4})", stem)[-1]
    sur = stem.split("_")[0]
    sur = unicodedata.normalize("NFKD", sur).encode("ascii", "ignore").decode().lower()
    sur = {"ko": "kosir", "ra": "racki", "falc": "falco"}.get(sur, sur)
    return sur + year


def load(p):
    return json.loads(p.read_text(encoding="utf-8"))


# 논문 화면·출처 목록이 읽는 필드 (site/src/learn/learn.js paperCard·refs)
SHOW = ["key", "short", "year", "journal", "verified", "title", "supports", "doi_url", "pubmed_url", "pmc_url",
        "ko_summary", "aim", "platform", "sample_type", "chemistry", "reaction_volume", "template_input", "digestion",
        "droplet_generation", "reaction_setup", "cycling", "reading_and_analysis", "threshold_method",
        "droplet_acceptance", "controls", "key_results", "lessons_for_users", "check_note"]
# 화면 문구에서 조사 과정 메모를 걷어낸다
FIX = [
    (" (SI는 받지 못함)", ""),
    ("; 'TaqMan-type' would be our gloss, the paper says only 'hydrolysis probes'", "; the paper says only 'hydrolysis probes'"),
    ("Supplemental Information에 있으나 읽지 못함", "Supplemental Information 참고"),
    (" (supplement, not read)", " (supplement)"),
    (" (supplementary PDF, not read)", " (supplementary PDF)"),
    ("Our own reading of the S1 Fig plot", "This site's reading of the S1 Fig plot"),
]
# 예전 기록의 연구실 문구를 중립으로 바꾸는 목록은 공개하지 않는 작업 자료에 둔다: [[원문, 바꿀 글], …]
PRIV = RES / "fix_private.json"
if PRIV.exists():
    FIX += [tuple(x) for x in json.loads(PRIV.read_text(encoding="utf-8"))]
ko = load(OUT / "papers_ko.json") if (OUT / "papers_ko.json").exists() else {}
verdicts = {}
for p in RES.glob("verify_*.json"):
    v = load(p)
    for item in v if isinstance(v, list) else [v]:
        f = item.get("file") or p.name.replace("verify_", "read_")
        verdicts[pathlib.Path(f).name] = item

papers = []
for p in sorted(RES.glob("read_*.json")):
    rec = load(p)
    k = key_of(p.name)
    v = verdicts.get(p.name)
    notes = []
    ap = RES / p.name.replace("read_", "applied_")
    if ap.exists():   # 정정을 기록에 직접 반영한 뒤: 남은 불확실한 점만 메모로
        notes = load(ap).get("unresolved", [])
        v_applied = True
    else:
        v_applied = False
    if v and not v_applied:
        txt = json.dumps(rec, ensure_ascii=False)
        for c in v.get("corrections", []):
            was, now = (c.get("was") or "").strip(), (c.get("should_be") or "").strip()
            jw, jn = json.dumps(was, ensure_ascii=False)[1:-1], json.dumps(now, ensure_ascii=False)[1:-1]
            if was and txt.count(jw) == 1:
                txt = txt.replace(jw, jn)
            else:
                notes.append(f"{c.get('field', '')}: {now}")
        rec = json.loads(txt)
    rec["key"] = k
    first = (rec.get("authors") or "").split(",")[0].strip()
    rec["short"] = ko.get(k, {}).get("short") or (first.split(" ")[0] + " 외" if first else k)
    rec["verified"] = bool(v)
    if k in ko:
        rec["ko_summary"] = ko[k].get("ko_summary", "")
        if ko[k].get("aim_ko"):
            rec["aim"] = ko[k]["aim_ko"]
        if ko[k].get("lessons_ko"):
            rec["lessons_for_users"] = ko[k]["lessons_ko"]
    if "note_ko" in ko.get(k, {}):   # 화면용 주의 문구(논문 자체의 모호함만, 조사 과정 메모는 뺌)
        if ko[k]["note_ko"]:
            rec["check_note"] = "읽을 때 주의: " + ko[k]["note_ko"]
    elif notes:
        rec["check_note"] = ("확인 필요: " if v_applied else "검증에서 바로잡은 점: ") + " / ".join(notes)
    for f in ("doi_url", "pubmed_url", "pmc_url"):
        if rec.get(f) and not str(rec[f]).startswith("http"):
            rec.pop(f)
    txt = json.dumps(rec, ensure_ascii=False)
    for a, b in FIX:
        txt = txt.replace(json.dumps(a, ensure_ascii=False)[1:-1], json.dumps(b, ensure_ascii=False)[1:-1])
    rec = json.loads(txt)
    if k == "hayden2013" and rec.get("cycling"):
        rec["cycling"][0]["step"] = "95 °C 유지 (단계 이름은 논문에 없음)"
    rec = {f: rec[f] for f in SHOW if f in rec}   # 배포 데이터에는 화면에 쓰는 필드만 (경로·작업 메모가 든 missing 등은 뺌)
    papers.append(rec)

papers.sort(key=lambda r: (r.get("year") or 0, r["key"]))
(OUT / "papers.json").write_text(json.dumps(papers, ensure_ascii=False, indent=1), encoding="utf-8")
print(len(papers), "papers →", OUT / "papers.json")
print("keys:", ", ".join(r["key"] for r in papers))
print("verified:", sum(r["verified"] for r in papers), "korean:", sum(1 for r in papers if r.get("ko_summary")))
