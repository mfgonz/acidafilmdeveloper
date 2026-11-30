import sys, json, pymupdf
page = pymupdf.open(sys.argv[1])[0]
spans = []
for b in page.get_text("dict")["blocks"]:
    for l in b.get("lines", []):
        for s in l["spans"]:
            t = s["text"].strip()
            if t:
                x0,y0,x1,y1 = s["bbox"]
                spans.append(dict(t=t, xc=(x0+x1)/2, yc=(y0+y1)/2, red=s["color"]==0xff0000))
# EI header column (x≈129): each is a column, ordered top(y high) -> bottom
films = [("PANF PLUS",2),("FP4 PLUS",3),("HP5 PLUS",7),("DELTA 100",3),("DELTA 400",8),("DELTA 3200",6),("SFX 200",3)]
ei = sorted([s for s in spans if 125 < s["xc"] < 133 and s["t"] != "EI"], key=lambda s: -s["yc"])
cols = []
i = 0
for name, n in films:
    for k in range(n):
        cols.append((name, ei[i]["t"], ei[i]["yc"])); i += 1
assert i == len(ei), (i, len(ei))
# rows: dilution labels at yc ~ 744
dil = sorted([s for s in spans if 735 < s["yc"] < 752 and s["xc"] > 133], key=lambda s: s["xc"])
devs = sorted([s for s in spans if s["yc"] > 760 and s["xc"] > 133], key=lambda s: s["xc"])
def dev_for(x):
    best = None
    for d in devs:
        if d["xc"] <= x + 6: best = d["t"]
    return best
out = []
for r in dil:
    cells = [s for s in spans if abs(s["xc"] - r["xc"]) < 3 and s["yc"] < 730 and s is not r]
    for c in cells:
        col = min(cols, key=lambda co: abs(co[2] - c["yc"]))
        if abs(col[2] - c["yc"]) > 6: print("UNMATCHED", r["t"], c, file=sys.stderr)
        out.append(dict(row_x=round(r["xc"],1), dilution=r["t"], film=col[0], ei=col[1], minutes=c["t"], red=c["red"]))
print("DEV LABELS:", [(round(d["xc"],1), d["t"]) for d in devs])
print("DIL LABELS:", [(round(d["xc"],1), d["t"]) for d in dil])
json.dump(out, open(sys.argv[2], "w"), indent=0)
from collections import defaultdict
g = defaultdict(list)
for o in out: g[(o["row_x"], o["dilution"])].append(f'{o["film"]}@{o["ei"]}={o["minutes"]}{"(RED)" if o["red"] else ""}')
for k in sorted(g): print(k, " | ".join(g[k]))
