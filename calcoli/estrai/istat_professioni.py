# Istat, paghe contrattuali mensili di 150 professioni, ottobre 1998-2006 (lire fino al 2000, euro dal 2001).
# Quattro edizioni della stessa tavola: dove due edizioni danno lo stesso anno vale la piu' recente;
# se il 1999 e' stato corretto, il 1998 della vecchia edizione non si usa.
# Uso: uv run --with xlrd python istat_professioni.py T020210b.xls T040140d.xls Tav.D.4.15.xls volume_2005_2006.txt uscita.csv
import csv,re,sys
import xlrd
A1998,A1999,A2001,A2005,USCITA=sys.argv[1:]
CODICE=r'[A-Z]{2,3}\d?\*?|SPO'
R,D,scartate={},{},0
p=lambda x: str(x).replace('.0','').strip()
pieno=lambda v: [c for c in v if str(c).strip()!='']
def metti(codice,contratto,livello,nome,anni,valori,vince=False):
    global scartate
    if not re.fullmatch(r'\d{1,3}[abc]?',codice): scartate+=1; return
    D.setdefault(codice,[contratto,livello,nome]); r=R.setdefault(codice,{})
    if vince and anni[0] in r and abs(r[anni[0]]/valori[0]-1)>0.002: r.pop(1998,None)
    for a,x in zip(anni,valori):
        if vince or a not in r: r[a]=x
def righe(file,foglio=None):
    b=xlrd.open_workbook(file)
    for s in ([b.sheet_by_name(foglio)] if foglio else b.sheets()):
        contratto=''
        for i in range(8,s.nrows):
            v=s.row_values(i); t=str(v[0]).strip()
            if t and not any(str(c).strip() for c in v[1:]): contratto=t
            else: yield contratto,v,pieno(v)
lire=lambda t: [x for x in t if isinstance(x,float) and x>100000]
for c,v,t in righe(A1998):
    if len(t)>=6 and len(lire(t))==2: metti(p(t[1]),c,str(t[0]).strip(),'',[1998,1999],lire(t))
for c,v,t in righe(A1999):
    if len(t)>=6 and len(lire(t))==2: metti(p(t[2]),c,str(t[0]).strip(),str(t[4]).strip(),[1999,2000],lire(t),vince=True)
for c,v,t in righe(A2001,'tav. D.4.15'):
    euro=[x for x in v[-6:] if isinstance(x,float)][-4:]
    if len(t)>=5 and re.fullmatch(CODICE,str(t[1]).strip()) and len(euro)==4: metti(p(t[2]),c,str(t[0]).strip(),[str(x) for x in t if isinstance(x,str)][-1].strip(),[2001,2002,2003,2004],euro)
# 2005 e 2006: dal testo del volume (pdftotext -layout), la tavola comincia dove compare il primo codice
n=lambda s: float(s.replace('.','').replace(',','.')); c=''
for l in open(A2005,encoding='utf-8',errors='replace').read().split('\n')[7386:7700]:
    m=re.match(r'\s*(\S.*?)\s{2,}('+CODICE+r')\s+(\d{1,3}[abc]?)\s+(\S+)\s+(.*?)\s{2,}([\d.]+,\d\d)\s+([\d.]+,\d\d)',l)
    if m: metti(m[3],c,m[1],m[5],[2005,2006],[n(m[6]),n(m[7])])
    elif l.strip() and not re.search(r'\d,\d\d\s',l) and '  ' not in l.strip(): c=l.strip()
def cifra(x):
    s='' if x is None else f'{x:.2f}'.rstrip('0').rstrip('.'); return s
with open(USCITA,'w',newline='',encoding='utf-8') as f:
    w=csv.writer(f,lineterminator='\n'); w.writerow(['codice','contratto','livello','professione',*range(1998,2007)])
    for k in sorted(R,key=lambda x:(int(re.match(r'\d+',x)[0]),x)):
        contratto,livello,nome=D[k]; w.writerow([k,re.sub(r'\s+',' ',contratto).strip(),livello,nome,*(cifra(R[k].get(a)) for a in range(1998,2007))])
print(len(R),'professioni,',sum(len(v)==9 for v in R.values()),'con tutti gli anni;',scartate,'righe senza codice')
