# Istat, Sommario di statistiche storiche 1926-1985, tavola 17.2: bracciante, minatore e muratore, 1953-1985.
# Legge le parole della pagina per posizione e controlla le somme.
# Uso: uv run --with pymupdf python sommario_1953_1985.py sommario.pdf uscita.csv
import csv,re,sys
import pymupdf
LAVORI=(('bracciante',341,'Bracciante','ESTRATTIVE'),('minatore',341,'ESTRATTIVE',None),('muratore',344,'COSTRUZIONI',None))
libro=pymupdf.open(sys.argv[1])
def righe(pagina):
    r=[]
    for x in sorted(libro[pagina-1].get_text('words'),key=lambda x:x[1]+x[3]):
        y=(x[1]+x[3])/2
        if r and abs(y-r[-1][0])<3.2: r[-1][1].append(x)
        else: r.append((y,[x]))
    return [' '.join(z[4] for z in sorted(w,key=lambda z:z[0])) for _,w in r]
def tavola(pagina,inizio,fine):
    l=righe(pagina); i=next(k for k,x in enumerate(l) if inizio in x); j=next((k for k in range(i+1,len(l)) if fine and fine in l[k]),len(l)); r={}
    for x in l[i+1:j]:
        # errori di lettura della scansione: trattini e apostrofi dopo una cifra, "IO" per 10
        x=re.sub(r"(?<=\d)[-'’]",'',x.replace('(a)','')).replace('IO','10').replace(' l ',' 1 ').strip(); m=re.match(r'(19\d\d|\d\d)\s+(\d.*)$',x)
        if not m: continue
        a=int(m[1]); a=a if a>100 else 1900+a; k=[int(z.replace('.','')) for z in re.findall(r'\d{1,3}(?:\.\d{3})+|\d+',m[2])]
        if len(k)==7 and 1953<=a<=1985: r[a]=k
    return r
with open(sys.argv[2],'w',newline='',encoding='utf-8') as f:
    w=csv.writer(f,lineterminator='\n'); w.writerow(['lavoro','anno','diretta','indiretta','totale','ritenute','netta'])
    for nome,*dove in LAVORI:
        r=tavola(*dove); print(nome,len(r),'anni; totale meno ritenute diverso dal netto:',[(a,k[2]-k[3]-k[4]) for a,k in sorted(r.items()) if abs(k[2]-k[3]-k[4])>1])
        w.writerows([nome,a,*r[a][:5]] for a in sorted(r))
