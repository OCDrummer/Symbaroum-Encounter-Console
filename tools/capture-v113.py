from pathlib import Path
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright
import subprocess,os
root=Path(__file__).resolve().parents[1]
out=root/'docs/wiki/images'
with TemporaryDirectory() as tmp:
 subprocess.run(['node',str(root/'tools/capture-v113.mjs'),tmp],check=True,cwd=root)
 with sync_playwright() as p:
  b=p.chromium.launch(args=['--no-sandbox'],executable_path=os.environ.get('CHROMIUM_PATH'))
  for name in ['library','active','history','gm-tools','gm-connected','inactive','import']:
   page=b.new_page(viewport={'width':640,'height':1000})
   page.route('**/modules/symbaroum-encounter-console/**',lambda route:route.fulfill(path=str(root/route.request.url.split('/modules/symbaroum-encounter-console/',1)[1])) if (root/route.request.url.split('/modules/symbaroum-encounter-console/',1)[1]).is_file() else route.abort())
   page.route('https://example.invalid/',lambda route:route.fulfill(status=200,content_type='text/html',body=''))
   page.goto('https://example.invalid/')
   css=(root/'styles/console.css').read_text()+'\n'+(root/'styles/unified-console.css').read_text()
   page.set_content('<style>'+css+'\nbody{font-family:Arial;margin:12px;background:#dfdfd3}*{box-sizing:border-box}.symbaroum-encounter-console{max-width:620px;border:1px solid #8d8c7e}.window-title{background:#30352c;color:#fff;padding:5px;font-size:14px} .fa-box-archive:before{content:"▣"}.fa-trash:before,.fa-trash-can:before{content:"×"}.fa-file-export:before,.fa-arrow-up-right-from-square:before{content:"↗"} .fa-angles-down:before{content:"»"}.fa-angles-up:before{content:"«"}.fa-link:before{content:"↔"}.fa-play:before{content:"▶"} .sec-import-progress[open]{position:static;margin:16px auto}</style><div class="symbaroum-encounter-console"><div class="window-title">Symbaroum Encounter Console</div><div class="window-content">'+Path(tmp,name+'.html').read_text()+'</div></div>')
   page.locator('.sec-import-progress' if name=='import' else '.symbaroum-encounter-console').screenshot(path=str(out/('v113-'+name+'.png')))
   if name=='gm-connected':page.locator('.symbaroum-encounter-console').screenshot(path=str(out/'unified-header.png'))
   page.close()
  b.close()

subprocess.run([__import__('sys').executable,str(root/'tools/capture-value.py')],check=True)
