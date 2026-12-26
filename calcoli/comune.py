import re,csv,os,json
QUI=os.path.dirname(os.path.abspath(__file__)); S=os.path.join(QUI,'sorgenti')   # S: file scaricati dalle fonti
DATI=os.environ.get('DATI') or os.path.join(os.path.dirname(QUI),'dati')
ANNI=list(range(1946,2026)); L=1936.27
def num(x):
    x=x.strip()
    if re.fullmatch(r'-?\d{1,3}(\.\d{3})*(,\d+)?|-?\d+(,\d+)?',x): return float(x.replace('.','').replace(',','.'))
    return None
def tav(cap,pagine,ncol,anni=ANNI,ammessi=(r'…\.|\.…|\.{2,4}|-|\[…\]')):
    """righe di una tavola: {anno:[valori]}; stampa le righe scartate"""
    t=open(f'{S}/istat150/c{cap}/c.txt').read(); out={}; scarti=[]
    for b in re.split(r'(?==== PAGINA)',t):
        m=re.match(r'=== PAGINA (\d+)',b)
        if not m or int(m.group(1)) not in pagine: continue
        for l in b.split('\n'):
            l=l.strip(); m2=re.match(r'((?:18|19|20)\d\d)((?:\s*\([a-z]\))*)\s+(.*)$',l)
            if not m2: continue
            tok=m2.group(3).split(); a=int(m2.group(1))
            ok=len(tok)==ncol and all(num(x) is not None or re.fullmatch(ammessi,x) for x in tok)
            if not ok: scarti.append(l[:110]); continue
            if a in out: scarti.append('DOPPIONE '+l[:90]); continue
            out[a]=[num(x) for x in tok]
    if scarti: print(f'   scartate cap{cap} p{pagine}:',scarti[:6])
    return {a:v for a,v in out.items() if a in anni}
def testo(v,dec):
    if v is None: return ''
    s=f'{v:.{dec}f}'
    return s.rstrip('0').rstrip('.') if '.' in s else s
def scrivi(nome,righe,extra=()):
    """righe: {anno:(valore testo,unita,etichetta,fonte,nota,*extra)}"""
    os.makedirs(DATI,exist_ok=True)
    with open(f'{DATI}/{nome}.csv','w',newline='',encoding='utf-8') as f:
        w=csv.writer(f,lineterminator='\n'); w.writerow(['anno',*extra,'valore','unita','etichetta','fonte','nota'])
        n={'dato':0,'stima':0,'non disponibile':0}
        for a in ANNI:
            r=righe.get(a)
            if r is None or r[0]=='': r=('',r[1] if r else '', 'non disponibile','',(r[4] if r else ''),*((r[5:] if r else ()) or [''] * len(extra)))
            v,u,e,fo,no,*ex=r; n[e]+=1; w.writerow([a,*ex,v,u,e,fo,no])
    print(f"{nome:28s} dato {n['dato']:3d}  stima {n['stima']:3d}  non disponibile {n['non disponibile']:3d}")
def moneta(eur,a,dec_lire=0,dec_euro=2):
    """importo nella moneta dell'anno, da un valore in euro"""
    return (testo(eur*L,dec_lire),'lire') if a<=2001 else (testo(eur,dec_euro),'euro')
def eurostat(p):
    d=json.load(open(p)); ids=d['id']; size=d['size']; cats=[sorted(d['dimension'][i]['category']['index'].items(),key=lambda x:x[1]) for i in ids]; out={}
    for k,v in d['value'].items():
        k=int(k); pos=[]
        for s in reversed(size): pos.append(k%s); k//=s
        pos=pos[::-1]; key=tuple(cats[i][p][0] for i,p in enumerate(pos)); out.setdefault(key[:-1],{})[int(key[-1])]=v
    return ids,out
