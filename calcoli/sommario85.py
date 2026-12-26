# Istat, Sommario di statistiche storiche 1926-1985, tav. 17.2: retribuzioni 1953-1985, lette dal testo della pagina e controllate con le somme
from comune import *
T=json.load(open(f'{S}/ebib/s1985/t.json'))
def blocco(p,inizio,fine=None):
    t='\n'.join(re.sub(r'[ \t]+',' ',l).strip() for l in T[p-1].split('\n')); i=re.search(inizio,t).end(); t=t[i:]
    if fine: t=t[:re.search(fine,t).start()]
    r={}; a=None
    for l in t.split('\n'):
        l=l.replace('(a)','').replace("'",'').replace('87 .856','87.856').replace('H8.776','178.776').replace('1.126.91 6','1.126.916')
        m=re.match(r'\s*(19\d\d|\d\d)\s+(\d.*)$',l)
        if not m: continue
        y=int(m.group(1)); y=y if y>100 else 1900+y; k=[int(x.replace('.','')) for x in re.findall(r'\d{1,3}(?:\.\d{3})+|\d+',m.group(2))]
        if len(k)==7: r[y]=k
        else: print('  riga scartata',y,k)
    return r
R={'commesso':blocco(342,'Commesso di vendita','TRASPORTI'),'tram':blocco(342,'Guidatore'),'impiegato':blocco(343,'INDUSTRIE MECCANICHE'),'operaio':blocco(344,'Operaio 2','COSTRUZIONI'),'elettrico':blocco(343,'Operaio 2','INDUSTRIE MECCANICHE')}
if __name__=='__main__':
    from annuari import TUTTI
    for n,r in R.items():
        e=[(a,'d+i',k[0]+k[1]-k[2]) for a,k in r.items() if abs(k[0]+k[1]-k[2])>1]+[(a,'netto',k[2]-k[3]-k[4]) for a,k in r.items() if abs(k[2]-k[3]-k[4])>1]+[(a,'costo',k[2]+k[5]-k[6]) for a,k in r.items() if abs(k[2]+k[5]-k[6])>1]
        print(n,len(r),min(r),max(r),'righe che non tornano',e)
    print(list(TUTTI)); 
    for n,k in (('tram','tram'),('commesso-alimentari','commesso'),('impiegato','impiegato')):
        d=[(a,TUTTI[n][a][3],R[k][a][2]) for a in sorted(TUTTI[n]) if a in R[k] and abs(TUTTI[n][a][3]-R[k][a][2])>1]; f=[(a,TUTTI[n][a][5],R[k][a][4]) for a in sorted(TUTTI[n]) if a in R[k] and TUTTI[n][a][5] and abs(TUTTI[n][a][5]-R[k][a][4])>1]
        print(n,'lordo diverso',d,'| netto diverso',f)
    o=TUTTI['operaio']; print('operaio annuari (base,totale,netta) contro sommario orario:',[(a,o[a][0],o[a][3],o[a][5],R['operaio'][a][2],R['operaio'][a][4]) for a in sorted(o)])
json.dump(R,open('sommario85.json','w'))
