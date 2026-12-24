# yayından önce çalıştır: python3 surum.py  → sürüm numarasını artırır; ziyaretçinin tarayıcısı eski dosyada takılmaz
import re,glob,time,json
v=time.strftime('%m%d%H%M')
for SAYFA in ('index.html','nakis-rehberi/index.html'):
 s=open(SAYFA,encoding='utf8').read()
 s=re.sub(r'((?:href|src)="(?:css|js)/[^"?]+\.(?:css|js))(?:\?v=\d+)?"',rf'\1?v={v}"',s)
 harita=json.dumps({"imports":{f"./{f}":f"./{f}?v={v}" for f in sorted(g.replace('\\','/') for g in glob.glob('js/*.js'))}},separators=(',',':'))
 s=re.sub(r'<script type="importmap">.*?</script>',f'<script type="importmap">{harita}</script>',s,flags=re.S)
 s=re.sub(r"var SURUM='\d*'",f"var SURUM='{v}'",s)
 open(SAYFA,'w',encoding='utf8',newline='\n').write(s)
open('surum.txt','w').write(v); print(v)
