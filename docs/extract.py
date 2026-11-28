# Saves the pictures built by make.html. Run from the repo root, with the local server up:
#   chrome --headless=new --virtual-time-budget=8000 --dump-dom http://127.0.0.1:8765/docs/make.html | python docs/extract.py
import sys, re, html

dom = sys.stdin.buffer.read().decode('utf-8')
for name, text in re.findall(r'<pre data-file="([^"]+)"[^>]*>(.*?)</pre>', dom, re.S):
    with open('docs/' + name, 'w', encoding='utf-8', newline='\n') as out:
        out.write(html.unescape(text) + '\n')
    print(name, len(text) // 1024, 'KB')
