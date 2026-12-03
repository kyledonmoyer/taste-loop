"""Build demo/taste-loop-demo.html: the app + grounds + rounds in one file (for a shareable preview page).
   python3 tools/build-demo.py tools/demo-extra.html"""
import re, sys, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
app = (root / "app" / "index.html").read_text()
extra = pathlib.Path(sys.argv[1]).read_text() if len(sys.argv) > 1 else ""
head = app[app.index("<head>") + 6: app.index("</head>")]
body = app[app.index("<body>") + 6: app.index("</body>")]
head = re.sub(r'<meta charset[^>]*>\s*|<meta name="viewport"[^>]*>\s*|<meta name="robots"[^>]*>\s*', "", head)
head = head.replace('<link rel="stylesheet" href="grounds.css">', "<style>\n" + (root / "app" / "grounds.css").read_text() + "</style>")
m = re.search(r'<script src="rounds/index.js"></script>\s*<script>.*?</script>', head, re.S)
rounds = (root / "app" / "rounds" / "index.js").read_text()
import subprocess
ids = re.search(r"TL_ROUNDS = \[([^\]]*)\]", rounds).group(1)
inl = "<script>\n" + rounds + "</script>\n" + "".join("<script>\n" + (root / "app" / "rounds" / f"round-{n.strip()}.js").read_text() + "</script>\n" for n in ids.split(",") if n.strip())
head = head[:m.start()] + inl + head[m.end():]
head = head.replace("<title>Taste loop</title>", '<title>Taste Loop Demo</title>\n<meta name="claude:viewport-fit-sides" content="cover">')
out = head + body + extra
(root / "demo").mkdir(exist_ok=True)
(root / "demo" / "taste-loop-demo.html").write_text(out)
print(len(out), "bytes")
