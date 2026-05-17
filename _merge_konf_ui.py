# -*- coding: utf-8 -*-
"""Merge truncated snaphouse_konfigurator_ui.js with tail from backup."""
import os

base = os.path.dirname(os.path.abspath(__file__))
alt = os.path.join(base, "snaphouse_konfigurator_ui.js")
kop = os.path.join(base, "..", "alt - Kopie", "snaphouse_konfigurator_ui.js")
out = os.path.join(base, "snaphouse_konfigurator_ui.js.merged")

with open(alt, "r", encoding="utf-8", errors="replace") as f:
    a = f.readlines()
with open(kop, "r", encoding="utf-8", errors="replace") as f:
    k = f.readlines()

head = a[:2083]
tail = k[1743:]

extra = "            'body.sho-tablet #sho-order-btn{height:34px;padding:0 13px;font-size:0.64rem;}',\n"
insert_at = None
for i, line in enumerate(tail):
    if "body.sho-tablet .sho-pchip" in line:
        insert_at = i + 1
        break
block_start = "".join(tail[:25])
if insert_at is not None and "sho-order-btn" not in block_start:
    tail = tail[:insert_at] + [extra] + tail[insert_at:]

for i, line in enumerate(tail):
    if "body.sho-tablet #sho-dock{top:72px" in line:
        tail[i] = line.replace("top:72px", "top:82px")
        break

merged = head + tail
with open(out, "w", encoding="utf-8", newline="") as f:
    f.writelines(merged)

print("OK head", len(head), "tail", len(tail), "total", len(merged), "->", out)
