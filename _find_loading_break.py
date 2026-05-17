# -*- coding: utf-8 -*-
import pathlib
p = pathlib.Path(__file__).resolve().parent / "__loading__.js"
s = p.read_text(encoding="utf-8", errors="replace")
key = 'window._SH_GUIDE_HTML_CACHE = "'
idx = s.find(key)
if idx < 0:
    print("assign not found")
    raise SystemExit(1)
i = idx + len(key)
start = i
while i < len(s):
    c = s[i]
    if c == "\\":
        i += 2
        continue
    if c == '"':
        print("Closing quote at index", i, "len fragment", i - start)
        frag_end = i
        tail = s[i : i + 80].replace("\n", "\\n")
        print("After close:", repr(tail))
        raise SystemExit(0)
    i += 1
print("No closing quote found — unterminated string")
