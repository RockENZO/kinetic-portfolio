from pathlib import Path as P
import base64,json,hashlib
# page.html is the source. index.html is what visitors get: the same page with its styles, scripts and title letters inside,
# so the first screen arrives in one go and never pairs a new page with an old cached file.
def data(p,t):
 return 'data:'+t+';base64,'+base64.b64encode(P(p).read_bytes()).decode()
source=P('page.html').read_text()
style=P('style.css').read_text().replace('Anton-title.woff2',data('Anton-title.woff2','font/woff2')).replace('Anton-macron.woff2',data('Anton-macron.woff2','font/woff2'))
def page(style,before=''):
 # The sky is worked out in the head, before anything is painted.
 s=source.replace('<script src="sky.js"></script>','<script>'+P('sky.js').read_text()+'</script>').replace('<link rel="stylesheet" href="style.css">','<style>'+style+'</style>')
 for f in ['work.js','sculpture.js','light.js']:
  tag='<script src="'+f+'"></script>'
  assert tag in s
  s=s.replace(tag,before+'<script>'+P(f).read_text().replace('</script','<\\/script')+'</script>');before=''
 return s
# These stay outside: they are fetched after the first screen, under addresses that change with their content.
late={f:P(f).read_text() for f in ['warp.js','soft.js','stars.js','air.js','now.js','aerial.js','finds.js']}
site=page(style)
for f,text in late.items():
 assert "fetchLate('"+f+"')" in site
 site=site.replace("fetchLate('"+f+"')","fetchLate('"+f+'?v='+hashlib.sha1(text.encode()).hexdigest()[:8]+"')")
P('index.html').write_text(site)
# The single file holds everything. It uses the 720p copy of a recording where there is one.
style=style.replace('Anton.woff2',data('Anton.woff2','font/woff2')).replace('media/knot.webp',data('media/knot.webp','image/webp'))
types={'.webp':'image/webp','.mp4':'video/mp4'}
files=[p for d in ['media','media/thumbs','media/thumbs/mini'] for p in sorted(P(d).iterdir())]
assets={p.as_posix():data(p,types[p.suffix]) for p in files if p.suffix in types and p.stem!='knot' and '.av1' not in p.name and not (p.suffix=='.mp4' and p.with_name(p.stem+'-720.mp4').exists())}
# The photos come from Pinterest on their own (tools/aerial.py). The single file keeps the ones that were there when it was packed.
photos=json.loads(P('media/aerial/list.json').read_text())
assets['media/aerial/list.json']=photos
for p in photos:
 for d in ['small','mini']:
  f=P('media/aerial')/d/(p['id']+'.webp');assets[f.as_posix()]=data(f,'image/webp')
P('Rock-Wang-V4.html').write_text(page(style,'<script>const assets='+json.dumps(assets)+'</script>').replace('media/knot.webp',data('media/knot.webp','image/webp')).replace('</body>',''.join('<script>'+text+'</script>\n' for text in late.values())+'</body>')+'\n<!--\n'+P('OFL.txt').read_text()+'\n-->')
