# Unduh semua GIF latihan ke folder img/ (jalankan sekali di PC: python download-gif.py)
import re, os, urllib.request
BASE = 'https://fitnessprogramer.com/wp-content/uploads/'
src = open('js/data.js', encoding='utf8').read()
os.makedirs('img', exist_ok=True)
for name, path in re.findall(r"'([^']+)':'(\d{4}/\d\d/[^']+\.gif)'", src):
    out = 'img/' + re.sub(r'[^a-z0-9]+', '-', name.lower()) + '.gif'
    if os.path.exists(out):
        print('lewati', out); continue
    try:
        req = urllib.request.Request(BASE + path, headers={'User-Agent': 'Mozilla/5.0'})
        open(out, 'wb').write(urllib.request.urlopen(req, timeout=30).read())
        print('ok', out)
    except Exception as e:
        print('GAGAL', name, e)
