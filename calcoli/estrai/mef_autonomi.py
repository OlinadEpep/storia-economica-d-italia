# Ministero dell'Economia, studi di settore 2005-2017 e indici di affidabilita' (Isa) 2018-2024:
# reddito medio di chi lavora in proprio (persone fisiche), per attivita'. Migliaia di euro, tolte le spese, prima delle tasse.
# Uso: uv run --with openpyxl --with xlrd python mef_autonomi.py cartella uscita.csv    (nella cartella: gli archivi del ministero gia' aperti)
import csv,os,re,sys,warnings
import openpyxl,xlrd
warnings.filterwarnings('ignore')
def fogli(f):
    if f.endswith('.xls'): b=xlrd.open_workbook(f); return {s.name:(lambda s=s:[s.row_values(i) for i in range(s.nrows)]) for s in b.sheets()}
    b=openpyxl.load_workbook(f,read_only=True,data_only=True); return {n:(lambda n=n:[list(r) for r in b[n].iter_rows(values_only=True)]) for n in b.sheetnames}
V,N={},{}
for d,_,ff in sorted(os.walk(sys.argv[1])):
    for x in ff:
        m=re.search(r'(SdS|ISA)_(20\d\d)',os.path.join(d,x))
        if not m or not re.search(r'\.xlsx?$',x) or x.startswith('~') or 'CCN' in x: continue
        F=fogli(os.path.join(d,x)); s=[n for n in F if re.search(r'\bPF\b',n)] or [n for n in F if 'fisiche' in n.lower()]
        anno=int(m[2]); colonna=4 if m[1]=='ISA' else 3
        for r in (F[s[0]]() if s else []):
            k=re.match(r'\s*[A-Z]([A-Z]\d\d[A-Z])\s*-?\s*(.*)',str(r[0] or ''))
            if not k: continue
            N.setdefault(k[1],{})[anno]=re.sub(r'\s+',' ',k[2]).strip(); v=V.setdefault(k[1],{})
            try: v[anno]=(int(float(r[1])),float(r[colonna]))
            except (TypeError,ValueError): v[anno]=(None,None)     # «***»: troppo pochi contribuenti, il ministero non pubblica la cifra
cifra=lambda x: '' if x is None else f'{x:.2f}'.rstrip('0').rstrip('.')
with open(sys.argv[2],'w',newline='',encoding='utf-8') as f:
    w=csv.writer(f,lineterminator='\n'); w.writerow(['codice','attivita','anno','contribuenti','reddito_medio_migliaia'])
    for k in sorted(V): w.writerows([k,N[k][max(N[k])],a,'' if V[k][a][0] is None else V[k][a][0],cifra(V[k][a][1])] for a in sorted(V[k]))
print(len(V),'attivita\', anni',sorted({a for v in V.values() for a in v}))
