"""Build staff assets and connect published guest menus to the shared modules."""
from pathlib import Path
import shutil
import zipfile
import hashlib
import re
here=Path(__file__).resolve().parent
out=here.parents[1]/'app'
out.mkdir(exist_ok=True)
for src,dest in [('login.html','index.html'),('login.js','login.js'),('admin.js','admin.js'),('admin-inbox.js','admin-inbox.js'),('manual-ui.js','manual-ui.js'),('admin.css','admin.css'),('incoming-editor.js','incoming-editor.js'),('printer-ui.js','printer-ui.js'),('push-ui.js','push-ui.js'),('operations.js','operations.js'),('operations-core.js','operations-core.js'),('operations.css','operations.css'),('supabase-client.js','supabase-client.js')]:
    shutil.copyfile(here/src,out/dest)
import json, runpy
categories={section['id']:{k:section['n'][k] for k in ('ru','vi')} for venue in ('chez','sunsea') for section in runpy.run_path(str(here.parent/venue/'data.py'))['S']}
(out/'incoming-editor.js').write_text('window.incomingCategories='+json.dumps(categories,ensure_ascii=False)+';\n'+(here/'incoming-editor.js').read_text(encoding='utf-8'),encoding='utf-8')
print('Built app login',out)

shutil.copyfile(here.parent/'app-design/themes.js',out/'palettes.js')
shutil.copyfile(here.parent/'app-design/fonts.css',out/'fonts.css')
shutil.copytree(here.parent/'app-design/fonts',out/'fonts',dirs_exist_ok=True)

shutil.copyfile(here.parent/'app-theme/platform-shell.css',out/'platform-shell.css')
shutil.copyfile(here/'design-finish.css',out/'design-finish.css')
# Keep original artwork in source; ship compact, content-addressed backgrounds.
from PIL import Image
from io import BytesIO
(out/'assets').mkdir(exist_ok=True)
finish=(here/'design-finish.css').read_text(encoding='utf-8')+'\n'+(here/'cafe-themes.css').read_text(encoding='utf-8')+'\n'+(here/'glass-themes.css').read_text(encoding='utf-8')
for asset in (here/'assets').iterdir():
    if asset.name.endswith(('-mist.png','-mist.webp')):
        if asset.suffix == '.webp':
            data=asset.read_bytes()
        else:
            encoded=BytesIO()
            with Image.open(asset) as picture:
                picture.save(encoded,format='WEBP',quality=85,method=6)
            data=encoded.getvalue()
        name=asset.stem+'-'+hashlib.sha256(data).hexdigest()[:12]+'.webp'
        (out/'assets'/name).write_bytes(data)
        finish=finish.replace('assets/'+asset.name,'assets/'+name)
        # Remove only generated predecessors, never source artwork.
        for old in (out/'assets').glob(asset.stem+'*'):
            if old.name!=name and old.suffix in ('.png','.webp'):
                old.unlink()
    elif asset.is_file():
        shutil.copyfile(asset,out/'assets'/asset.name)
(out/'design-finish.css').write_text(finish,encoding='utf-8')
shutil.copyfile(here.parent/'app-theme/platform-chrome.js',out/'platform-chrome.js')

# Owner report is compiled from original app renderers, not independently redesigned.
import runpy
report_builder=runpy.run_path(str(here/'build-report.py'))
(here/'report-ui.js').write_text(report_builder['build'](),encoding='utf-8')
for name in ['report-core.js','report-ui.js','report.css']:
    shutil.copyfile(here/name,out/name)

staff_builder=runpy.run_path(str(here/'build-staff.py'))
(here/'staff-ui.js').write_text(staff_builder['build'](),encoding='utf-8')
for name in ['staff-client.js','staff-invite.js','staff-ui.js','staff.css']:
    shutil.copyfile(here/name,out/name)
shutil.copyfile(here/'vendor/qrcode-1.0.0.min.js',out/'qrcode-1.0.0.min.js')

incoming_builder=runpy.run_path(str(here/'build-incoming.py'))
(here/'incoming-ui.js').write_text(incoming_builder['build'](),encoding='utf-8')
for name in ['incoming-ui.js','guest-incoming.css']:
    shutil.copyfile(here/name,out/name)

flow_builder=runpy.run_path(str(here/'build-flow.py'))
(here/'flow-ui.js').write_text(flow_builder['build'](),encoding='utf-8')
for name in ['full-state.js','flow-contract.js','date-range.js','flow-ui.js','flow.css']:shutil.copyfile(here/name,out/name)

# Printed Sun&Sea numbers are display metadata for the staff app, not order IDs.
import json
audit=json.loads((here.parent/'sunsea/printed-number-audit.json').read_text(encoding='utf-8'))
numbers={key:row['number'] for key,row in audit['items'].items() if row['number'] is not None}
(out/'sunsea-numbers.js').write_text('window.sunSeaPrintedNumbers='+json.dumps(numbers,ensure_ascii=False,separators=(',',':'))+';\n',encoding='utf-8')

shutil.copyfile(here/'flow-alerts.js',out/'flow-alerts.js')

for name in ['manifest.webmanifest','sw.js','pwa.js']:shutil.copyfile(here/name,out/name)
shutil.copytree(here/'icons',out/'icons',dirs_exist_ok=True)

# Both transports use the same receipt layout. Keep Node-only exports scoped.
receipt=(here/'printer-bridge/receipt.cjs').read_text(encoding='utf8')
(out/'thermal-receipt.js').write_text('(function(){\n'+receipt+'\n})();\n',encoding='utf8')
shutil.copyfile(here/'print-core.js',out/'print-core.js')
# The iPhone import uses Scripting's standard two-file ZIP layout.
iphone=here.parent/'mobile'/'iphone'
(out/'iphone').mkdir(exist_ok=True)
shutil.copyfile(iphone/'install.html',out/'iphone/index.html')
with zipfile.ZipFile(out/'iphone/CafePrint.scripting','w') as archive:
    for filename in ('script.json','index.tsx'):
        archive.writestr(zipfile.ZipInfo(filename), (iphone/filename).read_bytes(), compress_type=zipfile.ZIP_DEFLATED)

# Every published script and stylesheet gets its content hash. Browser caches
# must not keep an older waiter screen when the app's HTML changes.
def versioned(match):
    name=match.group('name')
    asset=out/name
    if not asset.is_file():
        raise FileNotFoundError(asset)
    digest=hashlib.sha256(asset.read_bytes()).hexdigest()[:12]
    return f'{match.group("prefix")}{name}?v={digest}"'

for part in ['menu-brand.js','menu-editor.js','menu-public.js','menu-public.css','session-controls.js']:
    shutil.copyfile(here/part,out/part)
with (out/'design-finish.css').open('a',encoding='utf8') as css:
    css.write((here/'menu-editor.css').read_text(encoding='utf8'))
shutil.copyfile(here/'save-notice.js',out/'save-notice.js')
shutil.copyfile(here/'dialog-controls.js',out/'dialog-controls.js')
html=(out/'index.html').read_text(encoding='utf-8').replace('</body>','<script src="session-controls.js"></script><script src="menu-brand.js"></script><script src="menu-editor.js"></script><script src="save-notice.js"></script><script src="dialog-controls.js"></script></body>')
html=re.sub(r'(?P<prefix>(?:src|href)=")(?P<name>[a-z0-9-]+\.(?:js|css))(?:\?[^\"]*)?"',versioned,html)
(out/'index.html').write_text(html,encoding='utf-8')

# Standalone web order route; the public menu remains the catalog source.
recovery=(here/'order-recovery.js').read_text(encoding='utf8')+'\n'
order_file=out.parent/'sun-sea/web-order.js'
order_file.write_text(recovery+(here/'web-order.js').read_text(encoding='utf8'),encoding='utf8')
order_version=hashlib.sha256(order_file.read_bytes()).hexdigest()[:12]
order_html=(here/'web-order.html').read_text(encoding='utf8')
(out.parent/'sun-sea/order.html').write_text(order_html.replace('web-order.js','web-order.js?v='+order_version),encoding='utf8')

categories={row['id']:row['n'] for row in runpy.run_path(str(here.parent/'sunsea/data.py'))['S']}
(here.parents[1]/'sun-sea/order-categories.js').write_text('window.sunSeaOrderCategories='+json.dumps(categories,ensure_ascii=False)+';',encoding='utf-8')
entry_file=here.parents[1]/'sun-sea/web-order-entry.js'
entry_file.write_text(recovery+(here/'web-order-entry.js').read_text(encoding='utf8')+'\n'+(here/'menu-access.js').read_text(encoding='utf8').replace('__CAFE_SLUG__','sun-sea'),encoding='utf8')
public_menu=here.parents[1]/'sun-sea/index.html'
html=public_menu.read_text(encoding='utf-8')
entry_hash=hashlib.sha256(entry_file.read_bytes()).hexdigest()[:12]
entry=f'<script src="web-order-entry.js?v={entry_hash}"></script>'
pattern=r'<script src="web-order-entry\.js(?:\?[^"]*)?"></script>'
html=re.sub(pattern,'',html)
public_menu.write_text(html.replace('</body>',entry+'</body>'),encoding='utf-8')

# Source-only bridge bundle: no pairing tokens or local configuration.
with zipfile.ZipFile(out/'print-bridge.zip','w',zipfile.ZIP_DEFLATED) as bundle:
    for filename in ['package.json','package-lock.json','START-WINDOWS.cmd','bridge.cjs','receipt.cjs','numbers.json','config.example.json','README.txt']:
        bundle.write(here/'printer-bridge'/filename,filename)

for venue,page in [('sun-sea','index.html'),('sun-sea','test-order.html'),('chez-oanh','index.html')]:
    dest=here.parents[1]/venue/page
    text=dest.read_text(encoding='utf8')
    text=re.sub(r'<script src="../app/dialog-controls.js[^"]*"></script>','',text)
    version=hashlib.sha256((here/'dialog-controls.js').read_bytes()).hexdigest()[:12]
    dest.write_text(text.replace('</body>',f'<script src="../app/dialog-controls.js?v={version}"></script></body>'),encoding='utf8')

# Shared public profile and paid menu appearance. Keep custom catalogs intact.
standard=out.parent/'menu'
standard.mkdir(exist_ok=True)
for asset in ['standard-menu.css','standard-menu.js']:
    prefix=recovery if asset.endswith('.js') else ''
    (standard/asset).write_text(prefix+(here/asset).read_text(encoding='utf8'),encoding='utf8')
template=(here/'standard-menu.html').read_text(encoding='utf8')
for asset in ['standard-menu.css','standard-menu.js']:
    version=hashlib.sha256((standard/asset).read_bytes()).hexdigest()[:12]
    template=template.replace(asset,asset+'?v='+version)
photos=[path.relative_to(standard).as_posix() for path in (standard/'photos').glob('*/*.webp')
        if re.fullmatch(r'[a-z0-9-]+',path.parent.name) and re.fullmatch(r'[a-f0-9-]{36}',path.stem)]
template=template.replace('<main>', '<main data-photos="'+' '.join(sorted(photos))+'">')
(standard/'index.html').write_text(template,encoding='utf8')
for folder,page,slug in [('sun-sea','index.html','sun-sea'),('sun-sea','test-order.html','sun-sea'),
                         ('sun-sea','order.html','sun-sea'),('chez-oanh','index.html','chez-oanh-test'),('menu','index.html','')]:
    dest=out.parent/folder/page
    page_text=re.sub('<!--menu-brand-->.*?<!--/menu-brand-->','',dest.read_text(encoding='utf8'),flags=re.S)
    def src(asset):
        return '../app/'+asset+'?v='+hashlib.sha256((out/asset).read_bytes()).hexdigest()[:12]
    tags=f'''<!--menu-brand--><link rel="stylesheet" href="{src('menu-public.css')}"><script src="{src('menu-brand.js')}"></script><script data-venue="{slug}" src="{src('menu-public.js')}"></script><!--/menu-brand-->'''
    if '</body>' in page_text:
        page_text=page_text.replace('</body>',tags+'</body>')
    else:
        page_text=page_text.replace('</html>',tags+'</html>')
    dest.write_text(page_text,encoding='utf8')
