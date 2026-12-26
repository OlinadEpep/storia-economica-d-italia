# Istat, paga contrattuale annua per contratto, 2005-2010 (tavole 1-3, euro all'anno), e numero di mensilita' (tavola D.4.11, media 2001-2004).
# Le mensilita' sono 12 x (paga continuativa + tredicesima + altre mensilita') / paga continuativa, senza una tantum.
# Le cifre annue 2001-2004 della tavola D.4.11 non si attaccano a quelle dal 2005 (cambia la base), quindi non si usano.
# Uso: uv run --with xlrd python contratti_annui.py Tav.D.4.11.xls tavole_2005_2010.xls uscita.csv
import csv,re,sys
import xlrd
n=lambda x: x if isinstance(x,float) else 0.0 if str(x).strip()=='-' else None
puliti=lambda x: re.sub(r'\s*\([a-z]\)$','',re.sub(r'\s+',' ',str(x)).strip().lstrip('- ').strip()).lower()
T,M={},{}
q=''
for s in xlrd.open_workbook(sys.argv[1]).sheets():
    for i in range(9,s.nrows):
        v=s.row_values(i); t=str(v[0]).strip(); z=[n(x) for x in v[1:] if str(x).strip()!='']
        if t.upper() in ('OPERAI','IMPIEGATI'): q=t.lower(); continue
        if not t or len(z)<28: continue
        for k in range(4):
            c,tr,al=z[k*7:k*7+3]
            if c: M.setdefault((puliti(t),q),[]).append(12*(c+tr+al)/c)
b=xlrd.open_workbook(sys.argv[2])
for foglio,q in (('Tavola 1','operai'),('Tavola 2','impiegati'),('Tavola 3','totale')):
    s=b.sheet_by_name(foglio)
    for i in range(6,s.nrows):
        v=s.row_values(i); t=puliti(v[0]); z=[x for x in v[1:7] if isinstance(x,float)]
        if t and len(z)==6:
            T.setdefault((t,q),z)
with open(sys.argv[3],'w',newline='',encoding='utf-8') as f:
    w=csv.writer(f,lineterminator='\n'); w.writerow(['contratto','qualifica','mensilita',*range(2005,2011)])
    for t,q in sorted({*T,*M}):
        m=M.get((t,q)); w.writerow([t,q,f'{sum(m)/len(m):.2f}' if m else '',*([f'{x:.0f}' for x in T[t,q]] if (t,q) in T else ['']*6)])
print(len(T),'contratti con la paga annua,',len(M),'con le mensilita\'')
