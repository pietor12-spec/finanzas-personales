import shutil,os,json,sys
os.chdir(os.path.dirname(os.path.abspath(__file__))); SAL='../nueva/'
s=open('../index.html').read()
def r(a,b,n=1):
    global s
    c=s.count(a)
    if (n and c!=n) or not c: sys.exit(f'!! {c} {a[:80]}')
    s=s.replace(a,b)
r("var t='dark';","var t='light';try{t=localStorage.getItem('ftk:tema3d')||'light'}catch(e){}"); r("localStorage.setItem('ftk:theme', t)","localStorage.setItem('ftk:tema3d', t)")
r("'#060b14':'#F4F5F7'","'#0A1030':'#E6EAF1'",0); r('content="black-translucent"','content="default"')
r("family=JetBrains+Mono:wght@400;500;600;700&family=Syne:wght@400;600;700;800&family=Manrope:wght@400;500;600;700;800","family=Red+Hat+Display:wght@500;600;700&family=Red+Hat+Text:wght@500;600;700")
r("body *:not(svg):not(svg *){font-family:'Manrope',system-ui,-apple-system,sans-serif !important;}","body *:not(svg):not(svg *){font-family:\"Red Hat Text\",system-ui,-apple-system,sans-serif;}")
r("fSans:'Manrope', fMono:'Manrope'","fSans:'Red Hat Text', fMono:'Red Hat Text'",2)
i=s.index("  light:{ accent:"); j=s.index("pie:[",i); j2=s.index("]",j); s=s[:i]+"""  light:{ accent:'#2440C8', accent2:'#7C93F0', green:'#0B7F50', red:'#C9303F', gold:'#B7791F', text:'#0B1230', muted:'#56607C',
    border:'#D5DCE8', surface:'#FFFFFF', surface2:'#F1F4F9', purple:'#6D5BD0', blue:'#2440C8',
    grid:'#E4E9F2', bg:'#FFFFFF', resto:'#C3CCDC', fSans:'Red Hat Text', fMono:'Red Hat Text',
    pie:['#2440C8','#0E6F86','#0B7F50','#E8A23B','#C9303F','#7C93F0','#F97316','#66C29C','#0EA5E9','#E8727C','#F4C04A','#8A93A8'"""+s[j2:]
i=s.index("  dark:{ accent:"); j2=s.index("]",s.index("pie:[",i)); s=s[:i]+"""  dark:{ accent:'#8FA5FF', accent2:'#8FA5FF', green:'#7DEBB4', red:'#FF9AA3', gold:'#FFD678', text:'#F2F5FF', muted:'#AEB9DE',
    border:'#2B3767', surface:'#151D42', surface2:'#1D2752', purple:'#b39ddb', blue:'#8FA5FF',
    grid:'rgba(174,185,222,0.14)', bg:'#0A1030', resto:'#4A5688', fSans:'Red Hat Text', fMono:'Red Hat Text',
    pie:['#8FA5FF','#5CC6D8','#7DEBB4','#FFD678','#FF9AA3','#5B77F5','#FFB37A','#3FB184','#63B3ED','#FF7A91','#F4C04A','#AEB9DE'"""+s[j2:]
r("setTimeout(function(){ s.classList.add('out'); setTimeout(function(){ if(s.parentNode) s.parentNode.removeChild(s); }, 380); }, 2250);","setTimeout(function(){ if(s.parentNode) s.parentNode.removeChild(s); }, 6000);")
import re
s=s.replace("JetBrains Mono","Red Hat Text").replace("'Syne'","'Red Hat Text'").replace("'Manrope'","'Red Hat Text'")
r("{minimumFractionDigits:2,maximumFractionDigits:2})","{minimumFractionDigits:2,maximumFractionDigits:2,useGrouping:'always'})",0)
s=s.replace("Math.round(Number(n)||0).toLocaleString('es-ES')","Math.round(Number(n)||0).toLocaleString('es-ES',{useGrouping:'always'})")
for a in ['logo5.svg','favicon5-32.png','apple-touch-icon5.png']: s=re.sub(r'(src|href)="'+re.escape(a),r'\1="../'+a,s)
k=s.index('<div id="mvChrome">'); k=s.rindex('</style>',0,k)+8; s=s[:k]+'\n<style>\n'+open('capa.css').read()+'</style>\n'+s[k:]
k=s.rindex('</body>'); s=s[:k]+'<script>\n'+open('capa.js').read()+open('rueda.js').read()+'</script>\n'+s[k:]
os.makedirs(SAL,exist_ok=True); open(SAL+'index.html','w').write(s)
w=open('../sw.js').read(); w=w.replace("'finanzas-v1.0.5'","'finanzas-3d-v1'").replace("'./logo5","'../logo5").replace("'./icon5","'../icon5").replace("'./maskable5","'../maskable5").replace("'./apple","'../apple").replace("'./favicon5","'../favicon5").replace("ks.filter(k => k !== CACHE)","ks.filter(k => k !== CACHE && k.startsWith('finanzas-3d-'))").replace("  e.respondWith(\n    fetch(e.request)","  if (u.pathname.includes('/nueva/img/')){ e.respondWith(caches.match(e.request).then(h => h || fetch(e.request).then(r => { if (r.ok){ const c2 = r.clone(); caches.open(CACHE).then(c => c.put(e.request, c2)); } return r; }))); return; }\n  e.respondWith(\n    fetch(e.request)")
assert 'startsWith' in w and '/nueva/img/' in w; open(SAL+'sw.js','w').write(w)
m=json.load(open('../manifest.webmanifest')); m.update(name='Finanzas (nueva)',short_name='Finanzas nueva',background_color='#E6EAF1',theme_color='#E6EAF1')
for i in m['icons']: i['src']='../'+i['src']
json.dump(m,open(SAL+'manifest.webmanifest','w'),ensure_ascii=False,indent=2); print('ok',len(s))
