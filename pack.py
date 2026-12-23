from pathlib import Path as P
import base64,hashlib,json,re
def data(p,t):
 return 'data:'+t+';base64,'+base64.b64encode(P(p).read_bytes()).decode()
# Stamp each file's content hash into index.html, so a browser never pairs a new page with an old cached file.
s=P('index.html').read_text()
for f in ['style.css','work.js','sculpture.js']:
 s=re.sub(r'"'+re.escape(f)+r'(\?v=\w+)?"','"'+f+'?v='+hashlib.sha256(P(f).read_bytes()).hexdigest()[:8]+'"',s)
P('index.html').write_text(s)
s=re.sub(r'\?v=\w+"','"',s)
style=P('style.css').read_text().replace('Anton.woff2',data('Anton.woff2','font/woff2')).replace('media/knot.webp',data('media/knot.webp','image/webp'))
s=s.replace('<link rel="preload" href="Anton.woff2" as="font" type="font/woff2" crossorigin>\n','')
s=s.replace('<link rel="stylesheet" href="style.css">','<style>'+style+'</style>')
# The single file uses the 720p copy of a recording where there is one.
types={'.jpg':'image/jpeg','.webp':'image/webp','.mp4':'video/mp4'}
assets={p.as_posix():data(p,types[p.suffix]) for p in [*P('media').iterdir(),*P('media/thumbs').iterdir()] if p.suffix in types and p.stem!='knot' and not (p.suffix=='.mp4' and p.with_name(p.stem+'-720.mp4').exists())}
out='<script>const assets='+json.dumps(assets)+'</script>'
for f in ['work.js','sculpture.js']:
 script=P(f).read_text().replace('</script','<\\/script').replace('src="media/thumbs/${file}.webp"','src="${assets["media/thumbs/"+file+".webp"]}"').replace("'media/'+clip(file)+'.mp4'","(assets['media/'+file+'-720.mp4']||assets['media/'+file+'.mp4'])").replace("'media/'+file+'.jpg'","assets['media/'+file+'.jpg']")
 out+='<script>'+script+'</script>'
 s=s.replace('<script defer src="'+f+'"></script>','')
s=s.replace('</body>',out+'</body>')
P('Rock-Wang-V4.html').write_text(s+'\n<!--\n'+P('OFL.txt').read_text()+'\n-->')
