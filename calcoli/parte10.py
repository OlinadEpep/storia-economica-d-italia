# Paghe di tutti gli altri lavori: legge lavori.txt e le tabelle in sorgenti/mestieri, scrive le tabelle mestieri*.csv e aggiunge le fonti a fonti.csv
# Con -v mostra anche i raccordi tra una fonte e l'altra.
import csv,re,json,math,sys,statistics as st
from comune import *
dice=print if '-v' in sys.argv else lambda *a: None
B=f'{S}/mestieri/'
righe=lambda f:list(csv.DictReader(open(f,encoding='utf-8')))
fl=lambda x:float(x) if x not in (None,'') else None
def serie(n): return {int(r['anno']):float(r['valore']) for r in righe(f'{DATI}/{n}.csv') if r['valore']}
# ---------------------------------------------------------------- tabelle di partenza
ISTAT={r['codice']:r for r in righe(B+'istat-professioni.csv')}
OWW={}
for r in righe(B+'oww-italia.csv'): OWW.setdefault(r['codice'],{})[int(r['anno'])]=r
INDICE={}
for r in righe(B+'contratti-indici.csv'): INDICE[(r['contratto'],r['qualifica'])]={a:float(r[str(a)]) for a in range(2005,2026) if r[str(a)]}
ANNUI={(r['contratto'],r['qualifica']):{a:float(r[str(a)]) for a in range(2005,2011) if r[str(a)]} for r in righe(B+'contratti-annui.csv')}
SOMMARIO={}
for r in righe(B+'sommario-1953-1985.csv'): SOMMARIO.setdefault(r['lavoro'],{})[int(r['anno'])]=(float(r['totale']),float(r['netta']))
CONTO={}
for r in righe(B+'conto-annuale.csv'): CONTO.setdefault(r['lavoro'],{})[int(r['anno'])]=float(r['paga_annua'])
MEF={}
for r in righe(B+'mef-autonomi.csv'):
    if r['reddito_medio_migliaia']: MEF.setdefault(r['codice'],{})[int(r['anno'])]=(float(r['contribuenti'] or 0),float(r['reddito_medio_migliaia'])*1000)
CASSE={}
for r in righe(B+'casse.csv'): CASSE.setdefault(r['professione'],{})[int(r['anno'])]=(float(r['reddito_medio_annuo_euro']),r['etichetta'],r['fonte'])
SOND={}
for r in righe(B+'stackoverflow.csv'): SOND.setdefault(r['ruolo'],{})[int(r['anno'])]=(int(r['risposte']),float(r['mediana_annua']))
INPS={}
for r in righe(B+'inps.csv'): INPS.setdefault((r['osservatorio'],r['voce']),{})[int(r['anno'])]=float(r['media_euro'])
SPETT={}
for r in righe(B+'inps-spettacolo.csv'): SPETT.setdefault((r['fondo'],r['gruppo']),{})[int(r['anno'])]=(float(r['paga_annua']),fl(r['giornate']))
SALARIATI={}
for r in righe(B+'istat-salariati-agricoli.csv'): SALARIATI.setdefault(r['lavoro'],{}).setdefault(r['provincia'],{})[int(r['anno'])]=(float(r['lire_all_anno']),r['annuario'],r['qualifica'])
OPERAI={}
for r in righe(B+'istat-operai-1947-1953.csv'): OPERAI.setdefault((r['citta'],r['ramo'].split()[0].replace('à','a'),r['categoria']),{})[int(r['anno'])]=(float(r['lire_al_giorno']),r['annuario'],r['mestieri'])
MANO={}
for r in righe(B+'a-mano.csv'): MANO.setdefault(r['lavoro'],[]).append(r)
IND150={int(a):v for a,v in json.load(open('indici.json'))['op'].items()}   # indici Istat degli operai per settore, 1955-2010
MET,METN=serie('paga-operaio-metalmeccanico-lorda'),serie('paga-operaio-metalmeccanico-netta')
IMP,IMPN=serie('paga-impiegato-industria-lorda'),serie('paga-impiegato-industria-netta')
ORE=serie('ore-operaio-metalmeccanico')
val=lambda v,a:v*L if a<=2001 else v     # euro -> moneta dell'anno
eur=lambda v,a:v/L if a<=2001 else v
# ---------------------------------------------------------------- dal lordo al netto (lavoratori dipendenti)
E_=eurostat(f'{S}/estat/netto.json')[1]
def eu(caso,voce): return next(v for k,v in E_.items() if caso in k and voce in k)
CASI=[(eu(c,'GRS'),eu(c,'NET')) for c in ('P1_NCH_AW50','P1_NCH_AW67','P1_NCH_AW80','P1_NCH_AW100','P1_NCH_AW125','P1_NCH_AW167')]
S74=[(2,10),(3,13),(4,16),(5,19),(6,22),(7,25),(8,27),(9,29),(10,31),(12,32),(14,33),(16,34),(18,35),(20,36),(25,38),(30,40),(40,42),(50,44),(60,46),(80,48),(100,50),(125,52),(150,54),(175,56),(200,58),(250,60),(300,62),(350,64),(400,66),(450,68),(500,70),(0,72)]
S76=[(3,10),(4,13),(5,16),(6,19),(7.5,22),(9,25),(11,27),(13,29),(15,31),(17,32),(19,33),(22,34),(25,35),(30,36),(35,38),(40,40),(50,42),(60,44),(80,46),(100,48),(125,50),(150,52),(175,54),(200,56),(250,58),(300,60),(350,62),(400,64),(450,66),(500,68),(550,70),(0,72)]
S83=[(11,18),(24,27),(30,35),(38,37),(60,41),(120,47),(250,56),(500,62),(0,65)]; S86=[(6,12),(11,22),(28,27),(50,34),(100,41),(150,48),(300,53),(600,58),(0,62)]
r89=(10,22,26,33,40,45,50); s89=lambda *x:list(zip((*x,0),r89))
IRPEF={**{a:S74 for a in (1974,1975)},**{a:S76 for a in range(1976,1983)},**{a:S83 for a in (1983,1984,1985)},**{a:S86 for a in (1986,1987,1988)},1989:s89(6,12,30,60,150,300),1990:s89(6.4,12.7,31.8,63.7,159.1,318.3),1991:s89(6.8,13.5,33.7,67.6,168.8,337.7),
 **{a:[(7.2,10),(14.4,22),(30,27),(60,34),(150,41),(300,46),(0,51)] for a in range(1992,1998)},**{a:[(15,18.5),(30,26.5),(60,33.5),(135,39.5),(0,45.5)] for a in (1998,1999)}}
MIL={2000:[(15,18.5),(30,25.5),(60,33.5),(135,39.5),(0,45.5)],2001:[(20,18),(30,24),(60,32),(135,39),(0,45)]}
EURO=[(2002,2002,[(10329,18),(15494,24),(30987,32),(69722,39),(0,45)]),(2003,2004,[(15000,23),(29000,29),(32600,31),(70000,39),(0,45)]),(2005,2006,[(26000,23),(33500,33),(100000,39),(0,43)]),(2007,2021,[(15000,23),(28000,27),(55000,38),(75000,41),(0,43)]),(2022,2023,[(15000,23),(28000,25),(50000,35),(0,43)]),(2024,2025,[(28000,23),(50000,35),(0,43)])]
for a0,a1,s in EURO:
    for a in range(a0,a1+1): IRPEF[a]=s
for a,s in MIL.items(): IRPEF[a]=[(x*1e6/L,y) for x,y in s]
def imposta(imp,a):
    k=1e6 if a<2000 else 1; t=0; sotto=0
    for su,al in IRPEF[a]:
        su=su*k if su else 1e18
        if imp>sotto: t+=(min(imp,su)-sotto)*al/100
        sotto=su
    return t
def netto_in_piu(g0,g1,a):
    """quanto cambia il netto dell'anno se il lordo passa da g0 a g1: contributi e scaglioni Irpef di quell'anno"""
    c=.09 if a<2000 else .1019; add=0 if a<1998 else .01 if a<2007 else .02
    return (g1-g0)*(1-c)*(1-add)-(imposta(g1*(1-c),a)-imposta(g0*(1-c),a))
def quota_netta(a,mese,base=None):
    """parte del lordo che resta in tasca. mese: lordo mensile nella moneta dell'anno. None se non si puo' stimare"""
    if a>=2000:
        g=eur(mese,a)*13; P=[(x[a],y[a]) for x,y in CASI]
        if g<=P[0][0]: return P[0][1]/P[0][0]
        for (x0,y0),(x1,y1) in zip(P,P[1:]):
            if g<=x1: q0,q1=y0/x0,y1/x1; return q0+(q1-q0)*(g-x0)/(x1-x0)
        return (P[-1][1]+netto_in_piu(P[-1][0],g,a))/g
    b,bn=base or (MET.get(a),METN.get(a))
    if not b: return None
    q=bn/b
    if a>=1974: return min((bn*13+netto_in_piu(b*13,mese*13,a))/(mese*13),.95)
    if mese<=b: return q
    i,qi=IMP[a],IMPN[a]/IMP[a]
    if mese>i*1.15 or i<=b: return q if mese<=b*1.05 else None
    return q+(min(qi,q)-q)*min(1,(mese-b)/(i-b))
# ---------------------------------------------------------------- strumenti
def cifre(v,n=4):
    if v==0: return 0
    k=n-1-math.floor(math.log10(abs(v))); return round(v,k) if k>0 else float(round(v,k))
def buchi(g,massimo=5,fuori=(),euro=False):
    """anni mancanti tra due valori: percorso regolare, solo se mancano al massimo `massimo` anni"""
    A=sorted(g); o={}; e=(lambda v,a:v) if euro else eur
    for x,y in zip(A,A[1:]):
        if 1<y-x<=massimo+1:
            for a in range(x+1,y):
                if a not in fuori: o[a]=(math.exp(math.log(e(g[x][0],x))+(math.log(e(g[y][0],y))-math.log(e(g[x][0],x)))*(a-x)/(y-x)),x,y)
    return o
def avanti(g,contratto,qual,ultimi,da,fine,testo_):
    """dagli anni `ultimi` in poi segue l'indice del contratto"""
    ix=INDICE.get((contratto,qual)) or INDICE[(contratto,'10')]; k=st.mean(eur(g[a][0],a)/ix[a] for a in ultimi)
    for a in range(da,fine+1): g[a]=(k*ix[a],'stima','istat-sdmx-155_318',testo_)
IX=lambda q:{'op':'6','im':'23'}[q]
BRACCIANTI={1948:58.86,1949:61.47,1950:62.20,1951:63.81,1952:66.92,1953:70.72}   # indice Istat dei braccianti avventizi, 1938=1 (annuari 1952 e 1954)
def operaio_vecchio(voce,anni=range(1947,1954)):
    """1947-1953: rapporto con l'operaio metalmeccanico qualificato nelle paghe minime al giorno della stessa citta', applicato alla paga del metalmeccanico"""
    v=voce.split(':'); citta=v[2] if len(v)>2 else 'Torino'; d=OPERAI[(citta,v[0],v[1])]; m=OPERAI[(citta,'meccanica','qualificati')]
    return {a:(MET[a]*d[a][0]/m[a][0],d[a][0]/m[a][0],'istat-asi-'+d[a][1],d[a][2],citta) for a in anni if a in d}
def nota_vecchia(r,mestieri,citta): return f'«{mestieri}»: a {citta} la paga minima al giorno è {str(round(r,2)).replace(".",",")} volte quella di un operaio metalmeccanico qualificato'
CAMBI=[]   # (lavoro, anno, che cosa cambia)
def crescita(k,a):
    """quanto cresce la paga di una voce tra l'anno a-1 e l'anno a, e quanto crescono di solito le altre voci dello stesso contratto"""
    def v(k,b,c): r=OWW.get(k,{}).get(b) or {}; return fl(r.get(c))
    def x(k):
        for c in ('m3','o3'):      # la paga del mese; quella all'ora solo se manca
            p,q=v(k,a-1,c),v(k,a,c)
            if p and q: return q*(L if a==2001 else 1)/p
    con=(ISTAT.get(k) or {}).get('contratto','')[:9]; altri=[x(j) for j,r in ISTAT.items() if r['contratto'][:9]==con and x(j)]
    return x(k),(st.median(altri) if len(altri)>=3 else None)
def cambio_qualifica(k,a):
    y,m=crescita(k,a); return y/m if y and m and abs(y/m-1)>.08 else None
def edile(k,a): return float(ISTAT[k][str(a)])*173.33/1.163
# ---------------------------------------------------------------- contratto per professione
def contratto(cod,par):
    k,indice,qual,mens=par[0],par[1],par[2],float(par[3]); op=dict(p.split('=') for p in par[4:] if '=' in p); edi='edi' in par
    m=mens/13; g={}; n=ISTAT.get(k,{}); liv=re.sub(r'\s+',' ',n.get('livello','')).strip()
    f='istat-retribuzioni-professioni'; q=f' per «{liv}»' if liv else ''
    for a in range(1998,2007):
        v=fl(n.get(str(a)))
        if k=='100' and a==2006: v=1023.98
        if not v: continue
        if edi and a>=2001: v=edile(k,a)
        v=v*m
        if a==2001: v*=L
        g[a]=(v,'dato',f,f'Paga del contratto{q}, compresa la tredicesima e le altre mensilità, divisa per 13')
    if edi:
        for a in range(2001,2007): g[a]=(g[a][0],'stima',f,f'Paga all\'ora del contratto{q}, portata al mese')
    O=OWW.get(k,{})
    def mensile(a):
        r=O.get(a) or {}; v=fl(r.get('m1')); return v if v else (fl(r.get('m3'))/1.0605 if fl(r.get('m3')) else None)
    for a in range(1985,1998 if g else 2007):
        if a in g: continue
        v=mensile(a)
        if v and (not edi or a>=1995): g[a]=((v/1.163 if edi else v)*m,'stima','oww-nber','Paga mensile del contratto raccolta in ottobre, compresa la tredicesima e le altre mensilità, divisa per 13')
    for a in range(1998,2001):
        if a not in g and mensile(a) and n: g[a]=((mensile(a)/1.163 if edi else mensile(a))*m,'stima','oww-nber','Paga mensile del contratto raccolta in ottobre, compresa la tredicesima e le altre mensilità, divisa per 13')
    if 2005 in g and 2006 in g: avanti(g,indice,IX(qual),(2005,2006),2007,2025,'Paga del 2005 e del 2006 aggiornata con l\'indice Istat delle retribuzioni del contratto')
    # prima del 1985
    if 'som' in op:
        s=SOMMARIO[op['som']]; ore=dict(ORE)
        if op['som']=='minatore':
            t=serie_operaio(); ore={a:MET[a]*13/t[a] if a in t else None for a in range(1953,1986)}
            ore.update({1974:2076,1975:2076})
        for a,(tot,net) in s.items():
            if a in g and a==1985 and op['som']=='minatore': continue
            g[a]=(tot*ore[a]/13,'stima','istat-sommario-1985-17.2','Paga all\'ora per le ore lavorate in un anno da un operaio dell\'industria, divisa per 13'); BASE[(cod,a)]=(tot*ore[a]/13,net*ore[a]/13)
        if 'lega' in op:
            a1=int(op['lega']); col=6 if edi else 0; v0,v1=g[1985][0],g[a1][0]; ko=(v1/v0)/(IND150[a1][col]/IND150[1985][col])
            for a in range(1986,a1): g[a]=(v0*IND150[a][col]/IND150[1985][col]*ko**((a-1985)/(a1-1985)),'stima','istat150-10.21',f'Tra il 1985 e il {a1}, con l\'indice Istat delle paghe {"dell'edilizia" if edi else "dell'agricoltura"}')
            dice(f'   {cod}: 1985-{a1} livello x{v1/v0:.3f}, indice x{IND150[a1][col]/IND150[1985][col]:.3f}')
    else:
        rif='85' if edi else '69'; M=GR['muratore'] if edi else {a:(v,) for a,v in MET.items()}
        rap={a:fl(r['o3'])/fl(OWW[rif][a]['o3']) for a,r in O.items() if a<=(1994 if edi else 1983) and fl(r.get('o3')) and fl((OWW[rif].get(a) or {}).get('o3'))}
        if not edi and rap and 1985 in g: rap[1985]=g[1985][0]/MET[1985]
        A=sorted(rap)
        for x,y in zip(A,A[1:]):
            if 1<y-x<=5:
                for a in range(x+1,y): rap[a]=rap[x]+(rap[y]-rap[x])*(a-x)/(y-x)
        nome='un muratore' if edi else 'un operaio metalmeccanico'; grezzo=dict(rap)
        for a in rap:
            if a<1985 and not edi: rap[a]=st.mean(grezzo[b] for b in (a-1,a,a+1) if b in grezzo)
        for a,v in rap.items():
            if a not in g and a in M:
                g[a]=(v*M[a][0],'stima','oww-nber',f'Paga di {nome} per {str(round(v,2)).replace(".",",")}: il rapporto tra le due paghe all\'ora nell\'inchiesta di ottobre'+('' if edi else ', media di tre anni'))
                if edi: BASE[(cod,a)]=BASE.get(('muratore',a))
    if 'pre' in op and 1953 in g:
        o=operaio_vecchio(op['pre']); k0=g[1953][0]/o[1953][0]
        dice(f'   {cod}: 1953 livello / minimo di {o[1953][4]} = {k0:.3f}')
        for a in range(1947,1953): v,r,f,q,ci=o[a]; g[a]=(v*k0,'stima',f,nota_vecchia(r,q,ci)+'. Livello del 1953')
    elif 'pre' in op:
        for a,(v,r,f,q,ci) in operaio_vecchio(op['pre']).items(): g[a]=(v,'stima',f,nota_vecchia(r,q,ci))
    if cod=='bracciante':
        for a in range(1948,1953): g[a]=(g[1953][0]*BRACCIANTI[a]/BRACCIANTI[1953],'stima','istat-asi-1952' if a<1952 else 'istat-asi-1954','Paga del 1953 riportata indietro con l\'indice Istat delle paghe dei braccianti')
    for a,(v,x,y) in buchi(g,3).items(): g[a]=(val(v,a),'stima',g[x][2],f'Tra il {x} e il {y}, i due anni più vicini con una cifra')
    lo,hi=int(op.get('dal',0)),int(op.get('al',9999)); g={a:v for a,v in g.items() if lo<=a<=hi}
    def cambia(a,t_):
        if min(g)<a<=max(g): CAMBI.append((cod,a,t_))
    citta=(op.get('pre','')+'::').split(':')[2] or 'Torino'
    if cod=='bracciante':
        cambia(1953,'Fino al 1952 la paga segue l\'indice Istat dei braccianti'); cambia(1995,'Fino al 1985 è la paga media di tutti gli operai agricoli; dal 1995 è quella scritta nel contratto per una sola qualifica. In mezzo la cifra è ricostruita')
    elif 'pre' in op and 1960 in g: cambia(1953,f'Fino al 1952 la paga segue quella minima al giorno degli operai di {citta}')
    elif 'pre' in op: cambia(1985,f'Fino al 1953 la paga segue quella minima al giorno degli operai di {citta}; dal 1985 è quella scritta nel contratto')
    if cod=='muratore': cambia(1995,'Fino al 1985 è la paga media di un muratore; dal 1995 è quella scritta nel contratto. In mezzo la cifra è ricostruita con l\'indice Istat')
    elif edi: cambia(1995,'Fino al 1994 la paga è ricavata da quella di un muratore; dal 1995 è quella scritta nel contratto')
    elif cod=='minatore': cambia(1985,'Fino al 1984 è la paga media di un minatore; dal 1985 è quella scritta nel contratto')
    elif any(1953<a<1985 for a in g): cambia(1985,'Fino al 1984 la paga è ricavata da quella di un operaio metalmeccanico; dal 1985 è quella scritta nel contratto')
    if edi: cambia(2001,'Dal 2001 la fonte dà la paga all\'ora, qui portata al mese')
    else:
        for a in (1995,2001,2003,2005):
            if a in g and a-1 in g and cambio_qualifica(k,a): cambia(a,f'Dal {a} la fonte indica per questo lavoro un\'altra qualifica del contratto')
    if any(v[2]=='istat-sdmx-155_318' for v in g.values()): cambia(2007,'Dal 2007 la paga del 2005 e del 2006 è aggiornata con l\'indice Istat del contratto')
    return g
def serie_operaio():
    """paga totale all'ora dell'operaio metalmeccanico nella stessa tavola del Sommario"""
    d=json.load(open('sommario85.json')); return {int(a):v[2] for a,v in d['operaio'].items()} if 'operaio' in d else {}
BASE={}; GR={}
def fuori_linea(d):
    """anni lontani dai vicini: conguagli, arretrati o errori di chi ha trasmesso i dati. Un vero salto di livello invece resta"""
    A=sorted(d); o=set()
    for a in A:
        v=[d[b] for b in A if abs(b-a)<=2 and b!=a]; dopo=[d[b] for b in A if a<b<=a+3]; prima=[d[b] for b in A if a-3<=b<a]
        if len(v)>=2 and abs(d[a]/st.median(v)-1)>.10 and not (len(dopo)>=2 and abs(d[a]/st.median(dopo)-1)<=.06) and not (len(prima)>=2 and abs(d[a]/st.median(prima)-1)<=.06): o.add(a)
        if a-1 in d and a+1 in d:      # una punta di un solo anno, in su o in giu'
            x,y=d[a]/d[a-1]-1,d[a]/d[a+1]-1
            if x*y>0 and min(abs(x),abs(y))>.055 and abs(d[a]/math.sqrt(d[a-1]*d[a+1])-1)>.07 and a-1 not in o: o.add(a)
    return o
# ---------------------------------------------------------------- paga media di un contratto
def medio(cod,par):
    indice,qual=par[0],par[1]; nome=' '.join(p for p in par[2:] if not p.startswith(('ctr=','ope='))); d=ANNUI[(nome,qual)]; q={'operai':'6','impiegati':'23','totale':'10'}[qual]
    strani=fuori_linea(d); g={a:(v/13,'dato','istat-contratti-annui',f'Paga annua media del contratto «{nome}» divisa per 13') for a,v in d.items() if a not in strani}
    for a,(v,x,y) in buchi(g,2).items(): g[a]=(v,'stima','istat-contratti-annui',f'Tra il {x} e il {y}: la cifra pubblicata per il {a} è fuori linea, di solito per arretrati')
    if indice!='-': avanti(g,indice,q,(2010,) if 2010 in d else (max(d),),max(d)+1,2025,'Paga del 2010 aggiornata con l\'indice Istat delle retribuzioni del contratto')
    for p in par[2:]:
        if p.startswith('ope='):
            for a,(v,r,f,q,ci) in operaio_vecchio(p[4:]).items(): g[a]=(v,'stima',f,nota_vecchia(r,q,ci))
        if p.startswith('ctr='):
            for a,r in OWW[p[4:]].items():
                if a<1998 and fl(r['m3']): g[a]=(fl(r['m1'] or 0) or fl(r['m3'])/1.0605,'stima','oww-nber','Paga mensile del contratto raccolta in ottobre')
            CAMBI.append((cod,min(d),f'Fino al 1994 è la paga scritta nel contratto per una qualifica; dal {min(d)} è la media di tutti gli operai'))
        if p.startswith('ope='): CAMBI.append((cod,min(d),f'Fino al 1953 la paga segue quella minima al giorno degli operai di Torino; dal {min(d)} è la media di tutti gli operai del contratto'))
    if max(g)>max(d): CAMBI.append((cod,max(d)+1,f'Dal {max(d)+1} la paga del {max(d)} è aggiornata con l\'indice Istat del contratto'))
    return g
# ---------------------------------------------------------------- dipendenti pubblici: spesa dello Stato diviso persone
def pubblico(cod,par):
    indice=par[0]; op=dict(p.split('=') for p in par[1:]); d=dict(CONTO[op.get('da',cod)])
    proprio=CONTO.get(cod,{}) if op.get('da') else {}
    lo=int(op.get('dal',2001)); no=set()
    for x in op.get('no','').split(','):
        if x: y=[int(z) for z in x.split('-')]; no|=set(range(y[0],y[-1]+1))
    d={a:v for a,v in d.items() if a>=lo and a not in no}
    # un anno lontano piu' del 10% dai vicini e' un conguaglio o un errore di chi ha trasmesso i dati: si usa il percorso tra i due vicini
    strani=fuori_linea(d)
    g={a:(v/13,'dato','rgs-conto-annuale','Spesa dello Stato per stipendio, tredicesima e indennità fisse, divisa per le persone in servizio e per 13') for a,v in d.items() if a not in strani}
    for a,(v,x,y) in buchi(g,3,no,True).items():
        if a in strani: g[a]=(v,'stima','rgs-conto-annuale',f'Tra il {x} e il {y}: la spesa pubblicata per il {a} è fuori linea, di solito per arretrati')
    if proprio:
        for a in list(g):
            if a not in proprio: g[a]=(g[a][0],'stima',g[a][2],'Paga media degli infermieri, il gruppo che allora comprendeva le ostetriche')
            else: g[a]=(proprio[a]/13,'dato',g[a][2],g[a][3])
    elif op.get('da'): g={a:(v,'stima',f,n) for a,(v,e,f,n) in g.items()}
    g={a:((v*L if a==2001 else v),e,f,n) for a,(v,e,f,n) in g.items()}
    u=max(g)
    if u>=2023 and u<2025 and indice!='-':
        CAMBI.append((cod,u+1,f'Dal {u+1} la paga del {u} è aggiornata con l\'indice Istat del contratto'))
        avanti(g,indice,'10',(u,),u+1,2025,f'Paga del {u} aggiornata con l\'indice Istat delle retribuzioni del contratto')
    if 'ist' in op:
        k=op['ist']; s={}
        for a in range(1985,2006):
            v=fl(ISTAT.get(k,{}).get(str(a))) if a>=1998 else None
            if v and a==2001: v*=L
            if not v:
                r=OWW.get(k,{}).get(a) or {}; v=fl(r.get('m1')) if a<2001 else None
                if not v and a<2001 and fl(r.get('m3')): v=fl(r['m3'])/1.0605
            if v: s[a]=v
        for x in (2001,1995):          # la serie del contratto da' solo l'andamento: si tolgono i cambi di qualifica
            z=cambio_qualifica(k,x)
            if z:
                for a in s:
                    if a<x: s[a]*=z
        com=[a for a in range(2001,2006) if a in g and a in s and g[a][1]=='dato']
        CAMBI.append((cod,min(g),f'Fino al {min(g)-1} la paga è ricavata da quella scritta nel contratto; dal {min(g)} è quella pagata davvero, in media'))
        rap=st.mean(g[a][0]/s[a] for a in com); dice(f'   {cod}: paga vera / contratto = {rap:.3f} ({[round(g[a][0]/s[a],3) for a in com]})')
        for a in range(int(op.get('ist_dal',1985)),min(g)):
            if a in s: g[a]=(s[a]*rap,'stima','oww-nber' if a<1998 else 'istat-retribuzioni-professioni',f'Paga del contratto, aumentata delle altre voci fisse nella misura degli anni {min(com)}-{max(com)}')
        for a,(v,x,y) in buchi({a:v for a,v in g.items() if a<2001},3).items(): g[a]=(val(v,a),'stima',g[x][2],f'Tra il {x} e il {y}, i due anni più vicini con una cifra')
    return g
# ---------------------------------------------------------------- lavoro in proprio
def autonomo(cod,par):
    C=par[0].split('+'); g={}; perdita=[]
    for a in range(2005,2025):
        if a==2017 and not C[0].startswith('K'): perdita.append(a); continue   # il regime di cassa falsa il reddito di quell'anno
        x=[MEF[c][a] for c in C if c in MEF and a in MEF[c] and MEF[c][a][0]>0]; n=sum(p for p,_ in x)
        if n>=100 and sum(p*r for p,r in x)<=0: perdita.append(a); continue   # in media hanno perso soldi: nessuna paga da mostrare
        if n>=100: g[a]=(sum(p*r for p,r in x)/n/13,'dato','mef-studi-settore','Reddito medio dell\'anno, prima delle imposte, diviso per 13. Senza chi è nel regime forfettario')
    if perdita: dice(f'   {cod}: in perdita nel {perdita}')
    for a,(v,x,y) in buchi(g,2,[b for b in perdita if b!=2017]).items(): g[a]=(v,'stima','mef-studi-settore',f'Tra il {x} e il {y}: nel 2017 cambia il modo di calcolare il reddito delle piccole imprese e la cifra pubblicata non si può confrontare' if a==2017 else f'Tra il {x} e il {y}: per il {a} manca il dato')
    if 2017 in g and 2018 in g: CAMBI.append((cod,2018,'Dal 2018 il Ministero dell\'economia usa gli indici di affidabilità (Isa) al posto degli studi di settore: cambia il gruppo di chi è contato'))
    if min(g)<=2018<max(g): CAMBI.append((cod,2019,'Dal 2019 molti piccoli autonomi passano al regime forfettario ed escono dai conti: il reddito medio di chi resta è più alto'))
    return g
def cassa(cod,par):
    g={}
    for a,(v,e,f) in CASSE[cod].items(): g[a]=(val(v,a)/13,e,FONTE_CASSA(f),'Reddito medio dell\'anno, prima delle imposte, diviso per 13')
    for a,(v,x,y) in buchi(g,4).items(): g[a]=(val(v,a),'stima',g[x][2],f'Tra il {x} e il {y}, i due anni più vicini con una cifra pubblicata')
    if cod=='avvocato': CAMBI.append((cod,2013,'Dal 2013 la media comprende tutti gli iscritti all\'albo: prima chi guadagnava poco poteva restare fuori dalla Cassa'))
    return g
CASSA={'cassaforense':'cassa-forense','inarcassa':'inarcassa','informazionefiscale':'commercialisti-redditi','enpap':'enpap-rapporti','ntplusdiritto':'rapporto-avvocatura-2026'}
def FONTE_CASSA(u):
    for k,v in CASSA.items():
        if k in u: return v
    raise SystemExit('fonte senza codice: '+u)
# ---------------------------------------------------------------- cifre lette a mano, sondaggio, Inps
UNITA={'lire/mese x12':12/13,'euro/mese x12':12/13,'euro/mese x13':1,'lire/anno':1/13,'euro/anno':1/13,'lire/giorno x365':365/13,'euro/giorno x365':365/13,'lire/giorno x285':285/13,'euro/ora x173':173.33}
COME={'x12':'Somma del mese per 12, divisa per 13','x13':'Paga del mese','anno':'Somma dell\'anno divisa per 13','x365':'Paga al giorno per 365 giorni, divisa per 13','x285':'Paga al giorno per 285 giorni, divisa per 13','x173':'Paga all\'ora per 173 ore al mese'}
def a_mano(cod,par):
    g={}
    for r in MANO[cod]:
        y=[int(x) for x in r['anni'].split('-')]; u=r['unita']; k=re.split(r'[ /]',u)[-1]
        for a in range(y[0],y[-1]+1): g[a]=(float(r['importo'])*UNITA[u],'stima' if k in('x285','x173') or 'Media dell' in r['nota'] or 'Aumento da luglio' in r['nota'] else 'dato',r['fonte'],COME[k]+('. '+r['nota'] if r['nota'] else ''))
    return g
def sondaggio(cod,par): return {a:(v/13,'stima','stackoverflow-sondaggio',f'Valore centrale di {n} risposte dall\'Italia, diviso per 13: metà guadagna di più, metà di meno') for a,(n,v) in SOND[par[0]].items() if n>=10 and a<=2025}
def inps(cod,par):
    o,v=' '.join(par).split(':'); o={'collab':'collaboratori','chiamata':'a chiamata'}.get(o,o); k=next(k for k in INPS if k[0]==o and k[1].lower().startswith(v.lower()))
    return {a:(x/13,'dato','inps-osservatori','Media di quanto ricevuto davvero in un anno, divisa per 13') for a,x in INPS[k].items()}
def spettacolo(cod,par,fondo='spettacolo'):
    n=' '.join(par).lower(); k=[k for k in SPETT if k[0]==fondo and k[1].lower().startswith(n)]; assert len(k)==1,(cod,n,k); g={}
    for a,(v,gi) in SPETT[k[0]].items(): g[a]=(v/13,'dato','inps-spettacolo',f'Media di quanto ricevuto in un anno, con {round(gi)} giornate pagate, divisa per 13')
    for a,(v,x,y) in buchi(g,5,range(2020,2024)).items(): g[a]=(v,'stima','inps-spettacolo',f'Tra il {x} e il {y}, i due anni più vicini con una cifra pubblicata')
    return g
def salariato(cod,par):
    """lavoratori assunti per un anno intero nelle aziende agricole: media delle stesse province in tutti gli anni"""
    g={}; pezzi=par[0].split('/')
    for i,z in enumerate(pezzi):
        P=z.split('+'); D=[SALARIATI[cod][p] for p in P]; A=sorted(set.intersection(*[set(d) for d in D])); h={}
        if i>0: A=[a for a in A if a>max(g)]
        dove=P[0] if len(P)==1 else ', '.join(P[:-1])+' e '+P[-1]
        for a in A: h[a]=(st.mean(d[a][0] for d in D)/13,'dato','istat-asi-'+D[0][a][1],f'Paga dell\'annata agraria {a-1}-{a%100:02d}, in denaro e in natura, divisa per 13. {"Provincia" if len(P)==1 else "Media delle province"} di {dove}')
        for a,(v,x,y) in buchi(h,3).items(): h[a]=(val(v,a),'stima',h[x][2],f'Tra il {x} e il {y}, i due anni più vicini con una cifra')
        if i>0: CAMBI.append((cod,min(h),f'Dal {min(h)} la paga è quella di {dove}: prima era quella di '+pezzi[i-1].replace('+',', ')))
        g.update(h)
    return g
def operaio_1947(cod,par): return {a:(v,'stima',f,nota_vecchia(r,q,ci)) for a,(v,r,f,q,ci) in operaio_vecchio(par[0]).items()}
METODI={'sal':salariato,'ope':operaio_1947,'ctr':contratto,'ann':medio,'pub':pubblico,'mef':autonomo,'cas':cassa,'man':a_mano,'son':sondaggio,'inp':inps,'spe':spettacolo,'spo':lambda c,p:spettacolo(c,p,'sport')}
MISURA={'sal':'contratto-agricolo','ope':'contratto','sito':'contratto','ctr':'contratto','ann':'contratto-medio','pub':'pubblico','mef':'autonomo','cas':'autonomo','son':'sondaggio','inp':'inps','spe':'inps','spo':'inps'}
MANO_M={'mondina':'contratto-agricolo','colf':'contratto-di-casa','baby-sitter':'contratto-di-casa','badante':'contratto-di-casa'}
SOLO_LORDO={'sal','mef','cas','man','spe','spo'}; CON_NETTO_INP={'dirigente-d-azienda','quadro-aziendale','impiegato-privato','operaio-privato'}
# che cosa misura la paga di ogni gruppo di lavori, e perche' ad alcuni manca il netto
MISURE=[
 ('contratto','Paga del contratto, senza straordinari e premi','Paga mensile secondo il contratto di lavoro, prima di contributi e imposte. È la paga di un anno divisa per 13, senza straordinari e premi.','Prima del 1974 il netto si ricava dalle trattenute di un operaio e di un impiegato: per le paghe molto più alte non si può calcolare.'),
 ('contratto-agricolo','Paga del contratto, senza straordinari e premi','Paga mensile secondo il contratto di lavoro, prima di contributi e imposte. È la paga di un anno divisa per 13, senza straordinari e premi.','Una parte della paga era in natura, e contributi e imposte avevano regole proprie: il netto non si può calcolare.'),
 ('contratto-di-casa','Paga minima del contratto nazionale, senza straordinari','Paga mensile minima secondo il contratto nazionale del lavoro domestico, prima di contributi e imposte. È la paga di un anno divisa per 13, senza straordinari.','Chi lavora in casa di una famiglia versa le imposte da solo e paga contributi fissi per ogni ora: il netto non si può calcolare.'),
 ('contratto-medio','Paga media del contratto, con tutti i livelli insieme','Paga mensile media secondo il contratto di lavoro, con tutti i livelli insieme, prima di contributi e imposte. È la paga di un anno divisa per 13, senza straordinari e premi.',''),
 ('pubblico','Paga media nel settore pubblico, senza straordinari e arretrati','Paga mensile media di chi fa questo lavoro nel settore pubblico, prima di contributi e imposte. Conta stipendio, tredicesima e indennità fisse di un anno, divisi per 13, senza straordinari e arretrati.',''),
 ('autonomo','Reddito medio di chi lavora in proprio, tolte le spese','Reddito medio di chi fa questo lavoro in proprio, prima di contributi e imposte. È il reddito di un anno, tolte le spese, diviso per 13.','Chi lavora in proprio paga contributi e imposte con regole diverse da caso a caso: il netto non si può calcolare.'),
 ('inps','Media di quanto ricevuto in un anno: conta anche chi ha lavorato pochi mesi o pochi giorni','Quanto ha ricevuto davvero in un anno, in media, chi ha fatto questo lavoro, diviso per 13, prima di contributi e imposte. Conta anche chi ha lavorato solo pochi mesi o pochi giorni.','I contratti sono troppo diversi tra loro: il netto non si può calcolare.'),
 ('sondaggio','Valore centrale delle risposte a un sondaggio: metà prende di più, metà di meno','Paga dichiarata da chi lavora in Italia in un sondaggio annuale tra chi scrive programmi: metà prende di più, metà di meno. È la paga di un anno divisa per 13, prima di contributi e imposte.',''),
 ('fissata','Importo fissato da una legge o da un accordo','Importo fissato da una legge o da un accordo per chi ha questo incarico, prima di eventuali contributi e imposte. È la somma di un anno divisa per 13.','Per questo incarico contributi e imposte seguono regole proprie: il netto non si può calcolare.')]
# ---------------------------------------------------------------- elenco
LAVORI=[]; settore=None; SETTORI=[]; GRUPPO={}
for l in open('lavori.txt',encoding='utf-8'):
    l=l.rstrip('\n')
    if not l or l[0]=='#': continue
    m=re.match(r'\{(.+)\} (.+)$',l)
    if m:
        for x in m[2].split(): assert x not in GRUPPO and any(j['codice']==x for j in LAVORI),x; GRUPPO[x]=m[1]
        continue
    m=re.match(r'\[([a-z-]+)\] (.+)$',l)
    if m: settore=m[1]; SETTORI.append((m[1],m[2])); continue
    c=[x.strip() for x in l.split('|')]; LAVORI.append(dict(codice=c[0],nome=c[1],genere=c[2],settore=settore,sinonimi=c[3],metodo=c[4].split()[0],par=c[4].split()[1:],nota=c[5]))
for j in sorted(LAVORI,key=lambda j:j['codice']!='muratore'):   # il muratore per primo: serve agli altri mestieri dell'edilizia
    if j['metodo']!='sito': GR[j['codice']]=METODI[j['metodo']](j['codice'],j['par'])
# ---------------------------------------------------------------- fonti complete
FM={int(r['anno']):r['fonte'] for r in righe(f'{DATI}/paga-operaio-metalmeccanico-lorda.csv')}
def tutte_le_fonti(j,a):
    """una paga ricavata da un'altra cita anche la fonte dell'altra"""
    f,n=GR[j['codice']][a][2:]; v=[f]
    if f=='istat-sdmx-155_318': v=[{'ctr':'istat-retribuzioni-professioni','ann':'istat-contratti-annui','pub':'rgs-conto-annuale'}[j['metodo']],f]
    elif n.startswith('Paga di un muratore per'): v=[f,GR['muratore'][a][2]]
    elif n.startswith('Paga di un operaio metalmeccanico per') or 'volte quella di un operaio metalmeccanico' in n: v=[f,*FM[a].split(';')]
    elif 'aumentata delle altre voci fisse' in n: v=[f,'rgs-conto-annuale']
    elif f=='istat150-10.21' or 'dei braccianti' in n: v=['istat-sommario-1985-17.2',f]
    return ';'.join(dict.fromkeys(v))
FN={int(r['anno']):r['fonte'] for r in righe(f'{DATI}/paga-operaio-metalmeccanico-netta.csv')}
IR='irpef-scaglioni-unito;irpef-scaglioni-utifin'
def come_netta(j,a,v):
    """(fonte, spiegazione) della paga netta: segue le stesse strade di quota_netta"""
    if a>=2000:
        if eur(v,a)*13>CASI[-1][0][a]: return 'eurostat-earn_nt_net;'+IR,'Trattenute calcolate da Eurostat per la paga più alta che considera; sul resto gli scaglioni Irpef'
        return 'eurostat-earn_nt_net','Trattenute calcolate da Eurostat per una persona sola senza figli'
    if (j['codice'],a) in BASE:
        som=any(p.startswith('som=') for p in j['par']); f='istat-sommario-1985-17.2'
        if som: return f,'Lordo meno contributi e imposte, per chi non ha familiari a carico'
        return (f+';'+IR,'Trattenute di un muratore, corrette con gli scaglioni Irpef') if a>=1974 else (f,'Stessa quota di trattenute di un muratore')
    if a>=1974: return FN[a]+';'+IR,'Trattenute di un operaio metalmeccanico, corrette con gli scaglioni Irpef'
    return (FN[a],'Stessa quota di trattenute di un operaio metalmeccanico') if v<=MET[a] or IMP[a]<=MET[a] else (FN[a]+';istat-sommario-1985-17.2','Trattenute tra quelle di un operaio metalmeccanico e quelle di un impiegato dell\'industria')
AP="Dati aperti per legge (art. 52, comma 2, D.Lgs. 82/2005). Citare la fonte"; V='Da verificare'; LEGGE="Testo di legge, senza diritto d'autore (art. 5, L. 633/1941)"
EB='https://ebiblio.istat.it/digibib/'; EE='edizionieuropee.it'; FT='https://www.fiscoetasse.com/'
FONTI={f'istat-asi-{e}':('Istat',f'Annuario statistico italiano {e}, tavole sulle paghe',f'{EB}Annuario%20Statistico%20Italiano/RAV0040597ASI{e.replace("-","_")}.pdf',AP) for e in ('1949-50','1960','1961','1962','1963','1964','1965')}
FONTI.update({
 'istat-retribuzioni-professioni':('Istat','Lavoro e retribuzioni 2005-2006 ed edizioni precedenti: paghe scritte nei contratti per 150 professioni, 1998-2006',EB+'Lavoro/Lavoro_Retribuzioni/MIL0236662Lavoro_retribuzioni2005_2006.pdf',AP),
 'istat-contratti-annui':('Istat','Retribuzioni contrattuali annue di cassa e di competenza, anni 2005-2010','https://www.istat.it/tavole-di-dati/retribuzioni-contrattuali-annue-valori-di-cassa-e-di-competenza-anni-2005-2010/','CC BY 4.0'),
 'oww-nber':('National Bureau of Economic Research (NBER)',"Occupational Wages around the World: paghe di 161 professioni raccolte ogni ottobre dall'Organizzazione internazionale del lavoro, 1953-2008",'https://www.nber.org/research/data/occupational-wages-around-world-oww-database',V),
 'rgs-conto-annuale':('Ragioneria generale dello Stato','Conto annuale del personale pubblico: spesa e persone per ogni qualifica, 2001-2024','https://contoannuale.rgs.mef.gov.it/',AP),
 'mef-studi-settore':("Ministero dell'economia, Dipartimento delle finanze",'Studi di settore e indici di affidabilità (Isa): reddito medio per attività, 2005-2024','https://www1.finanze.gov.it/finanze/pagina_dichiarazioni/public/studisettore.php',AP),
 'inps-osservatori':('Inps','Osservatori statistici: dipendenti privati, collaboratori, lavoratori a chiamata e interinali, 2008-2025','https://servizi2.inps.it/servizi/osservatoristatistici/',AP),
 'inps-spettacolo':('Inps','Osservatorio sui lavoratori dello spettacolo e dello sport: giornate e paghe medie, 2010-2025','https://servizi2.inps.it/servizi/osservatoristatistici/',AP),
 'stackoverflow-sondaggio':('Stack Overflow','Stack Overflow Developer Survey, edizioni 2018-2025: stipendi dichiarati da chi lavora in Italia','https://survey.stackoverflow.co/','ODbL 1.0. Citare la fonte'),
 'cassa-forense':('Cassa forense','Bilancio consuntivo 2024: reddito medio degli avvocati dal 1996 al 2023','https://www.cassaforense.it/media/jvginxtm/cassa-forense-bilancio-consuntivo-2024.pdf',V),
 'rapporto-avvocatura-2026':('Il Sole 24 Ore, NT+ Diritto',"Rapporto sull'avvocatura 2026 di Censis e Cassa forense: reddito medio degli avvocati nel 2024",'https://ntplusdiritto.ilsole24ore.com/art/avvocati-numeri-ripresa-ma-futuro-incerto-pesa-ricambio-generazionale-AI1siInC',V),
 'inarcassa':('Inarcassa','Inarcassa in cifre 2025: redditi medi di architetti e ingegneri','https://www.inarcassa.it/sites/default/files/legacy/documents/2025-06/Inarcassa_in_Cifre_2025.pdf',V),
 'commercialisti-redditi':('Fondazione nazionale dei commercialisti','Dinamica dei redditi dei commercialisti, 4 aprile 2025','https://informazionefiscale.it/IMG/pdf/2025_04_04_dinamica-redditi.pdf',V),
 'enpap-rapporti':('Enpap','Rapporti sulla previdenza dei liberi professionisti: redditi medi di psicologi, infermieri, biologi e giornalisti','https://www.enpap.it/DOC/TRENTANNI_103/RAPPORTO_ENTI_103.PDF',V),
 'irpef-scaglioni-unito':('Università di Torino, archivio Iris',"Pellegrino e Panteghini, Le riforme dell'Irpef: scaglioni e aliquote dal 1974",'https://iris.unito.it/retrieve/handle/2318/1736916/606004/zzz_pelle_pante.pdf',V),
 'irpef-scaglioni-utifin':('Utifin','Scaglioni e aliquote Irpef anno per anno','https://www.utifin.com/tabelle-irpef-scaglioni-aliquote-irpef.htm',V),
 'legge-816-1985':('Edizioni Europee, testi di legge','Legge 27 dicembre 1985, n. 816: indennità degli amministratori locali',f'https://www.{EE}/law/html/18/zn41_01_116.html',LEGGE),
 'dm-119-2000':('Edizioni Europee, testi di legge','Decreto 4 aprile 2000, n. 119: indennità di sindaci e assessori',f'http://www.{EE}/law/html/19/zn41_05_059.html',LEGGE),
 'legge-372-1985':('Edizioni Europee, testi di legge','Legge 23 luglio 1985, n. 372: assegno del Presidente della Repubblica',f'https://www.{EE}/LAW/HTML/21/zn43_01_050.html',LEGGE),
 'camera-indennita-sindaci':('Camera dei deputati',"Temi dell'attività parlamentare: le indennità degli amministratori locali",'https://temi.camera.it/leg19DIL/post/la-disciplina-previgente.html',V),
 'camera-trattamento-economico':('Camera dei deputati','Trattamento economico dei deputati','https://www.camera.it/deputati/trattamento-economico',V),
 'camera-dossier-indennita':('Camera dei deputati',"Dossier della XV legislatura: l'indennità dei parlamentari",'https://documenti.camera.it/leg15/dossier/testi/id0011a.htm',V),
 'la-lumia-indennita':('Forum di Quaderni costituzionali',"Saggio sulla storia dell'indennità parlamentare",'https://www.forumcostituzionale.it/wordpress/images/stories/pdf/documenti_forum/paper/0169_la_lumia.pdf',V),
 'anci-indennita-2022':('Anci Lombardia',"Le indennità dei sindaci dopo la legge 234/2021",'https://anci.lombardia.it/documenti/13542-Presentazione-Scarsella.pdf',V),
 'limbeccata-sindaci':("L'Imbeccata",'Quanto guadagna un sindaco, 18 dicembre 2026','https://www.limbeccata.it/2026/12/18/quanto-guadagna-un-sindaco/',V),
 'euronews-europarlamentari':('Euronews','Indennità e pensione degli europarlamentari, 4 aprile 2019','https://it.euronews.com/2019/04/04/indennita-paracadute-d-oro-e-pensione-tutti-i-benefit-degli-europarlamentari',V,'solo nel riassunto di una ricerca'),
 'open-europarlamentari':('Open','Quanto guadagna un parlamentare europeo, 31 maggio 2024','https://www.open.online/2024/05/31/quanto-guadagna-parlamentare-europeo-fc/',V),
 'mur-borse-dottorato-2008':("Ministero dell'università e della ricerca",'Decreto 18 giugno 2008: importo delle borse di dottorato','https://www.uninsubria.it/sites/default/files/2023-05/DM%2018-06-2008%20-%20Aumento%20Importo%20Borse%20di%20Studio.pdf',LEGGE),
 'mur-borse-dottorato-2022':("Ministero dell'università e della ricerca",'Decreto 23 febbraio 2022, n. 247: importo delle borse di dottorato','https://www.dottorato.polimi.it/fileadmin/user_upload/Regolamenti/DM_n._247_del_23-02-2022.pdf',LEGGE),
 'mur-specializzandi-2024':("Ministero dell'università e della ricerca",'Decreto del Presidente del Consiglio 4 novembre 2024: paga dei medici in formazione','https://www.mur.gov.it/sites/default/files/2024-12/DPCM%20del%204-11-2024.pdf',LEGGE),
 'ticonsiglio-servizio-civile':('Ti Consiglio','Quanto si prende con il servizio civile','https://www.ticonsiglio.com/stipendio-servizio-civile/',V),
 'wikipedia-leva':('Wikipedia','Servizio militare di leva in Italia: la paga dei soldati','https://it.wikipedia.org/wiki/Servizio_militare_di_leva_in_Italia','CC BY-SA 4.0'),
 'avvenire-clero-2022':('Avvenire','Sostentamento del clero: gli importi del 2021 e del 2022','https://www.avvenire.it/rubriche/previdenza-e-clero/sostentamento-confermato-per-il-2022_55933',V),
 'avvenire-clero-2024':('Avvenire','Sostentamento del clero: gli importi del 2024','https://www.avvenire.it/rubriche/previdenza-e-clero/novita-2024-per-il-clero-punto-base-e-trattamento_70775',V),
 'ispettorato-colf-2018':('Ispettorato nazionale del lavoro','Contratto del lavoro domestico 2018: paghe minime','https://www.ispettorato.gov.it/files/2023/02/ITL-Bari-CCNL-lavoro-domestico-2018-sintesi-normativa-retribuzioni-e-contributi.pdf',AP),
 'leggioggi-colf-2022':('LeggiOggi','Paghe minime di colf, badanti e baby-sitter nel 2022','https://www.leggioggi.it/stipendio-colf-badanti-baby-sitter-2022/',V),
 'noidonne-mondine':('Noi Donne','Le mondariso: la paga del 1946','https://www.noidonne.org/articoli/le-mondariso-04331.php',V),
 'istorbive-mondine-2004':('Istituto per la storia della Resistenza nel Biellese, nel Vercellese e in Valsesia',"L'impegno, 2/2004: le lotte delle mondine",'https://impegno.istorbive.it/wp-content/uploads/2020/04/impegno-02-04.pdf',V),
 'istorbive-mondine-1982':('Istituto per la storia della Resistenza nel Biellese, nel Vercellese e in Valsesia',"L'impegno, 1/1982: le lotte delle mondine",'https://impegno.istorbive.it/wp-content/uploads/2020/04/Sassone-n.-1-1982.pdf',V),
 'crosio-leghe':('roberto-crosio.net','Le leghe del Vercellese nel dopoguerra: la paga delle mondine nel 1962','http://www.roberto-crosio.net/1_vercellese/900_leghe_dopoguerra.htm',V)})
for a,u in ((2017,'rassegna-stampa/22841-lavoro-domestico-ecco-i-minimi-retributivi-colf-e-badanti-2017.html'),(2019,'rassegna-stampa/26228-minimi-retributivi-lavoro-domestico-2019-in-aumento.html'),(2020,'BusinessCenter/download/CCNL-colf-2020-e-tabelle-2020-2021.pdf'),(2023,'normativa-prassi/13210-lavoro-domestico-tabelle-retribuzioni-2023.html'),(2024,'rassegna-stampa/31872-lavoro-domestico-tabella-stipendi-minimi-2024.html'),(2025,'rassegna-stampa/31872-lavoro-domestico-tabella-stipendi-minimi-2025.html')):
    FONTI[f'fiscoetasse-colf-{a}']=('Fisco e Tasse',f'Paghe minime di colf, badanti e baby-sitter nel {"2020 e nel 2021" if a==2020 else a}',FT+u,V)
# ---------------------------------------------------------------- netto e scrittura
def fmt(v,a,e): return testo(v if e=='dato' else cifre(v),0) if a<=2001 else (testo(v,2) if e=='dato' else testo(cifre(v),0 if v>=100 else 1))
RIGHE=[]; ELENCO=[]; NETTI={}
for j in LAVORI:
    c=j['codice']; mis=MANO_M.get(c,'fissata') if j['metodo']=='man' else MISURA[j['metodo']]
    if j['metodo']=='sito': lo=serie(f'paga-{c}-lorda'); ne=serie(f'paga-{c}-netta'); A=sorted(lo)
    else:
        g=GR[c]; A=sorted(g); ne={}
        senza=j['metodo'] in SOLO_LORDO or (j['metodo']=='inp' and c not in CON_NETTO_INP)
        for a in A:
            v,e,f,n=g[a]; q=None if senza else quota_netta(a,v,BASE.get((c,a)))
            if q: ne[a]=v*q
            RIGHE.append([c,a,fmt(v,a,e),fmt(v*q,a,'stima') if q else '','lire al mese' if a<=2001 else 'euro al mese',e,tutte_le_fonti(j,a),n,*(come_netta(j,a,v) if q else ('',''))])
        NETTI[c]={a:ne[a]/g[a][0] for a in ne}
        for a,t_ in ((1974,'Dal 1974 le trattenute sono calcolate con gli scaglioni dell\'Irpef'),(2000,'Dal 2000 le trattenute sono quelle calcolate da Eurostat')):
            if ne and min(ne)<a<=max(ne): CAMBI.append((c,a,t_,'netta'))
    ELENCO.append([c,j['nome'],j['genere'],j['settore'],mis,j['sinonimi'],A[0],A[-1],len(A),'sì' if ne else 'no',GRUPPO.get(c,''),j['nota']])
with open(f'{DATI}/mestieri.csv','w',newline='',encoding='utf-8') as f:
    w=csv.writer(f,lineterminator='\n'); w.writerow(['mestiere','nome','genere','settore','misura','altri_nomi','primo_anno','ultimo_anno','anni_con_una_paga','paga_netta','gruppo','nota']); w.writerows(ELENCO)
with open(f'{DATI}/mestieri-settori.csv','w',newline='',encoding='utf-8') as f:
    w=csv.writer(f,lineterminator='\n'); w.writerow(['settore','nome']); w.writerows(SETTORI)
assert {r[4] for r in ELENCO}=={m[0] for m in MISURE}; assert all(m[3] for m in MISURE if any(r[4]==m[0] and r[9]=='no' for r in ELENCO))
with open(f'{DATI}/mestieri-misure.csv','w',newline='',encoding='utf-8') as f:
    w=csv.writer(f,lineterminator='\n'); w.writerow(['misura','in_breve','che_cosa_misura','perche_manca_il_netto']); w.writerows(MISURE)
with open(f'{DATI}/mestieri-paghe.csv','w',newline='',encoding='utf-8') as f:
    w=csv.writer(f,lineterminator='\n'); w.writerow(['mestiere','anno','lorda','netta','unita','etichetta_lorda','fonte','nota','fonte_netta','nota_netta']); w.writerows(RIGHE)
CAMBI=[(x[0],min(a for a in GR[x[0]] if a>=x[1]),*x[2:]) for x in CAMBI]      # se quell'anno manca, il cambio si vede dal primo anno che c'e'
with open(f'{DATI}/mestieri-cambi.csv','w',newline='',encoding='utf-8') as f:
    w=csv.writer(f,lineterminator='\n'); w.writerow(['mestiere','anno','che_cosa_cambia','solo_per_la_paga']); w.writerows(sorted((x[0],x[1],x[2],x[3] if len(x)>3 else '') for x in CAMBI))
GIA=[r for r in csv.reader(open(f'{DATI}/fonti.csv',encoding='utf-8')) if r[0] not in FONTI]; usate={c for r in RIGHE for c in (r[6]+';'+r[8]).strip(';').split(';')}
assert usate<=set(FONTI)|{r[0] for r in GIA},usate-set(FONTI)-{r[0] for r in GIA}; assert set(FONTI)<=usate,set(FONTI)-usate
with open(f'{DATI}/fonti.csv','w',newline='',encoding='utf-8') as f:
    w=csv.writer(f,lineterminator='\n'); w.writerows(GIA); w.writerows([k,*v[:4],v[4] if len(v)>4 else 'sì'] for k,v in FONTI.items())
print(len(ELENCO),'lavori,',len(RIGHE),'righe,',sum(r[5]=='dato' for r in RIGHE),'dati,',len(usate),'fonti, di cui nuove',len(FONTI))
