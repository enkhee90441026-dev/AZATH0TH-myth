#!/usr/bin/env python3
"""sw.js доторх офлайн файлын жагсаалт (SHELL) болон хувилбарыг шинэчилнэ.
Шинэ файл нэмсэн, эсвэл сайтаа шинэчилсэн бүрт: python3 tools/build-sw.py"""
import hashlib, json, pathlib, re
root = pathlib.Path(__file__).resolve().parent.parent
pats = ['index.html', 'manifest.webmanifest', 'app/index.html', 'app/app.css', 'app/core/*.js', 'app/modules/*.js',
        'shared/*.js', 'vendor/supabase.js', 'vendor/leaflet/leaflet.js', 'vendor/leaflet/leaflet.css', 'vendor/leaflet/images/*.png',
        'img/*.webp', 'img/ice/*.webp', 'img/icons/*.png']
files = sorted({str(p.relative_to(root)) for pat in pats for p in root.glob(pat)})
h = hashlib.sha256()
for f in files: h.update(f.encode()); h.update((root / f).read_bytes())
ver = h.hexdigest()[:10]
sw = (root / 'sw.js').read_text(encoding='utf-8')
sw = re.sub(r"const VERSION='[^']*';", f"const VERSION='{ver}';", sw)
sw = re.sub(r"const SHELL=\[[^\]]*\];", "const SHELL=" + json.dumps(files, ensure_ascii=False) + ";", sw)
(root / 'sw.js').write_text(sw, encoding='utf-8')
print(ver, len(files), 'files')
