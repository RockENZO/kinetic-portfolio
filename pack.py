from pathlib import Path as P
import base64,json
def data(p,t):
 return 'data:'+t+';base64,'+base64.b64encode(P(p).read_bytes()).decode()
s=P('index.html').read_text()
style=P('style.css').read_text().replace('Anton.ttf',data('Anton.ttf','font/ttf')).replace('media/knot.png',data('media/knot.png','image/png'))
s=s.replace('<link rel="stylesheet" href="style.css">','<style>'+style+'</style>')
assets={str(p):data(p,'image/jpeg' if p.suffix=='.jpg' else 'video/mp4') for p in P('media').iterdir() if p.suffix in ('.jpg','.mp4')}
out='<script>const assets='+json.dumps(assets)+'</script>'
for f in ['work.js','three.js','sculpture.js']:
 script=P(f).read_text().replace('</script','<\\/script').replace('src="media/${file}.jpg"','src="${assets["media/"+file+".jpg"]}"').replace("'media/'+file+'.mp4'","assets['media/'+file+'.mp4']").replace("'media/'+file+'.jpg'","assets['media/'+file+'.jpg']")
 out+='<script>'+script+'</script>'
 s=s.replace('<script defer src="'+f+'"></script>','')
s=s.replace('</body>',out+'</body>')
P('Rock-Wang-V4.html').write_text(s+'\n<!--\n'+P('THREE-LICENSE.txt').read_text()+P('OFL.txt').read_text()+'\n-->')
