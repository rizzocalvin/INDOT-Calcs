"""
Build data/links.js: official INDOT chapter PDF URLs plus the PDF page of each figure, section,
equation and example, so references on the site open at the right page.

Run:  python tools/build_links.py "<folder of IDM chapter PDFs>"
Needs pymupdf (pip install pymupdf).

When INDOT revises a chapter: download the new PDF into the folder, check that its size matches the file
posted on in.gov (curl -sI <url> shows content-length), add the chapter to VERIFIED, and rerun.
Chapters not in VERIFIED still get links, but to the start of the chapter PDF only.
"""
import glob, os, re, json, sys
import pymupdf

SRC = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "INDOT Review", "references", "idm")
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "data", "links.js")
CHECKED = "2026-11-29"
BASE = "https://www.in.gov/dot/div/contracts/design/"
URLS = {
  "40": "Part%203/Chapter%2040%20-%20Basic%20Design%20Controls.pdf",
  "41": "Part%203/Chapter%2041%20-%20Highway%20Capacity.pdf",
  "42": "Part%203/Chapter%2042%20-%20Sight%20Distance.pdf",
  "44": "Part%203/Chapter%2044%20-%20Vertical%20Alignment.pdf",
  "45": "Part%203/Chapter%2045%20-%20Cross-Section%20Elements.pdf",
  "46": "Part%203/Chapter%2046%20-%20Intersections%20At-Grade.pdf",
  "47": "Part%203/Chapter%2047%20-%20Highway-Railroad%20At-Grade%20Crossing.pdf",
  "48": "Part%203/Chapter%2048%20-%20Interchanges.pdf",
  "49": "Part%203/Chapter%2049%20-%20Roadside%20Safety.pdf",
  "50": "Part%203/Chapter%2050%20-%20Economic%20Analysis.pdf",
  "51": "Part%203/Chapter%2051%20-%20Special%20Design%20Elements.pdf",
  "53": "Part%203/Chapter%2053%20-%20Geometric%20Design%20Tables%20(New%20Construction%20and%20Reconstruction).pdf",
  "54": "Part%203/Chapter%2054%20-%20Geometric%20Design%20of%20Existing%20Freeway%20(3R)%20or%20(4R)%20Partial%20Reconstruction.pdf",
  "55": "Part%203/Chapter%2055%20-%20Geometric%20Design%20of%20Existing%20Non-Freeway%20(3R).pdf",
  "56": "Part%203/Chapter%2056%20-%20Partial%203R%20Projects.pdf",
  "305": "Part%203/Chapter%20305%20-%20Horizontal%20Alignment.pdf",
  "107": "Part%201/Chapter%20107%20-%20Geotechnical%20Process.pdf",
  "502": "Part%205/Chapter%20502%20-%20Traffic%20Design.pdf",
  "503": "Part%205/Chapter%20503%20-%20Maintenance%20of%20Traffic%20Design.pdf",
  "607": "Part%206/Chapter%20607%20-%20Pavement%20Pay%20Items.pdf",
}
# chapters whose local PDF matched the posted file byte for byte on CHECKED
# (Chapter 49 was revised on in.gov on 2026-11-12 and differs from the copy used, so it is left out)
VERIFIED = {"40", "42", "44", "45", "46", "53", "54", "55", "56", "305", "502"}

ID_FIG = r"(\d{2,3}-\d+[A-Z]?(?:\(\d+\))?)"
ID_SEC = r"(\d{2,3}-\d+\.\d+(?:\(\d+\))?)"
out = {"base": BASE, "index": "https://www.in.gov/dot/div/contracts/design/IDM.htm", "checked": CHECKED, "chapters": {}}
docs = {}

for ch, rel in URLS.items():
    entry = {"url": BASE + rel, "pages": {}}
    out["chapters"][ch] = entry
    if ch not in VERIFIED:
        continue
    f = glob.glob(os.path.join(SRC, "Chapter_%s_-*.pdf" % ch))
    if not f:
        print("missing PDF for chapter", ch); continue
    doc = docs[ch] = pymupdf.open(f[0])
    pages = entry["pages"]
    def put(k, i):
        if k not in pages:
            pages[k] = i + 1
    for i, p in enumerate(doc):
        t = p.get_text()
        if t.count("....") > 3:      # table of contents
            continue
        for line in t.splitlines():
            s = line.strip()
            m = re.match(r"^Figure\s+" + ID_FIG + r"\s*(?:\(Page\s+\d+\s+of\s+\d+\)|\[Rev[^\]]*\]|\(Rev[^)]*\))?\s*$", s)
            if m and m.group(1).startswith(ch + "-"):
                put("fig:" + m.group(1), i)
            m = re.match(r"^" + ID_SEC + r"\s{1,}\S", s)
            if m and m.group(1).startswith(ch + "-"):
                put("sec:" + m.group(1), i)
            m = re.match(r"^(\d{2,3}-\d+\.0)\s{1,}[A-Z]", s)
            if m and m.group(1).startswith(ch + "-"):
                put("sec:" + m.group(1), i)
            for m in re.finditer(r"(?:Equation|Eq\.)\s+(\d{2,3}-\d+\.\d+)", s):
                if m.group(1).startswith(ch + "-") and re.match(r"^\(?(?:Equation|Eq\.)\s+\d", s) and len(s) < 40:
                    put("eq:" + m.group(1), i)
            m = re.match(r"^Example\s+(\d{2,3}-\d+\.\d+)\b", s)
            if m and m.group(1).startswith(ch + "-"):
                put("ex:" + m.group(1), i)
    # captions on pages with little running text (e.g. rotated tables)
    for i, p in enumerate(doc):
        t = p.get_text()
        if t.count("....") > 3:
            continue
        for m in re.finditer(r"Figure\s+" + ID_FIG + r"\s*\n", t):
            k = "fig:" + m.group(1)
            if m.group(1).startswith(ch + "-") and k not in pages and len(t) < 2500:
                pages[k] = i + 1

# figures drawn as images (no text caption): place them in order using the chapter's list of figures
for ch, doc in docs.items():
    pages = out["chapters"][ch]["pages"]
    order = []
    for i in range(min(8, len(doc))):
        for m in re.finditer(r"(?m)^\s*(" + ch + r"-\d+[A-Z](?:\(\d+\))?)\s", doc[i].get_text()):
            if m.group(1) not in order:
                order.append(m.group(1))
    if not order:
        continue
    known = {fid: pages["fig:" + fid] for fid in order if "fig:" + fid in pages}
    textlen = [len(p.get_text()) for p in doc]
    used = set(known.values())
    cursor = 0
    if known:
        firstk = next(i for i, fid in enumerate(order) if fid in known)
        cursor = known[order[firstk]] - firstk - 1
    for idx, fid in enumerate(order):
        if fid in known:
            cursor = known[fid]; continue
        nxt = next((known[l] for l in order[idx + 1:] if l in known), None)
        cand = [p for p in range(cursor + 1, (nxt - 1 if nxt else len(doc)) + 1) if p not in used and textlen[p - 1] < 700]
        if cand:
            pages.setdefault("fig:" + fid, cand[0]); used.add(cand[0]); cursor = cand[0]

for ch, c in out["chapters"].items():
    for k in [k for k, v in c["pages"].items() if v <= 2]:   # cover page / revision list
        del c["pages"][k]
    if c["pages"]:
        print(ch, len(c["pages"]), "references mapped")
out["note"] = "Figure pages without a text caption were placed from the chapter list of figures; cited ones were checked visually."

js = "/*\n * Links from IDM references to the official INDOT chapter PDFs (in.gov), with PDF page numbers for\n" \
     " * figures, sections, equations and examples. Generated by tools/build_links.py from the chapter PDFs;\n" \
     " * page numbers are given only for chapters whose posted PDF matched the copy used (checked " + CHECKED + ").\n" \
     " * Keys: fig:53-1, sec:45-1.02(05), eq:305-4.1, ex:44-3.1. Regenerate when INDOT revises a chapter.\n */\n" \
     "window.IDM = window.IDM || {};\nIDM.links = " + json.dumps(out, indent=1) + ";\n"
open(OUT, "w", encoding="utf8").write(js)
print("wrote", os.path.normpath(OUT))
