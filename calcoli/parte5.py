# Paghe dei sei mestieri: annue / 13, lorde e nette (senza familiari a carico)
import json,csv,math
import datetime as D
from comune import *
from paghe_dati import *
from annuari import OPERAIO,IMPIEGATO,TRAM,COMM_ALIM,COMM_GEN,ORE_SETT,FERIE
SO={k:{int(a):v for a,v in d.items()} for k,d in json.load(open('sommario85.json')).items()}
I=json.load(open('indici.json')); I={k:{int(a):v for a,v in d.items()} for k,d in I.items()}
def pasqua(y):
    a=y%19;b=y//100;c=y%100;d=b//4;e=b%4;f=(b+8)//25;g=(b-f+1)//3;h=(19*a+b-d-g+15)%30;i=c//4;k=c%4;l=(32+2*e+2*i-h-k)%7;m=(a+11*h+22*l)//451
    return D.date(y,(h+l-7*m+114)//31,(h+l-7*m+114)%31+1)
def giorni(y,ferie=12,patrono=(6,24)):
    p=pasqua(y); F={D.date(y,*x) for x in ((1,1),(1,6),(3,19),(4,25),(5,1),(6,2),(6,29),(8,15),(11,1),(11,4),(12,8),(12,25),(12,26),patrono)}|{p+D.timedelta(1),p+D.timedelta(39),p+D.timedelta(60)}
    n=(D.date(y,12,31)-D.date(y,1,1)).days+1; dom=sum((D.date(y,1,1)+D.timedelta(i)).weekday()==6 for i in range(n)); return n-dom-sum(x.weekday()!=6 for x in F)-ferie
# indici dei contratti Istat (dic 2021 = 100), un'unica base 2005-2025
CON={}
for f in ('contr720.csv','contr.csv'):
    for r in csv.DictReader(open(f'{S}/sdmx/{f}')):
        if r['DATA_TYPE']=='WAGE_E_2021': CON.setdefault((r['MAIN_AGREEMENT_GROUP'],r['PROF_STATUS_EMP']),{})[int(r['TIME_PERIOD'])]=float(r['OBS_VALUE'])
# quota netta Eurostat: persona sola senza figli, al 50, 67, 80 e 100% della paga media
ids,E=eurostat(f'{S}/estat/netto.json'); pos={n:i for i,n in enumerate(ids)}
def serie_e(caso,voce):
    for k,v in E.items():
        if caso in k and voce in k: return v
CASI=[c for c in ('P1_NCH_AW50','P1_NCH_AW67','P1_NCH_AW80','P1_NCH_AW100')]
def quota_eu(a,annuo):
    P=[(serie_e(c,'GRS')[a],serie_e(c,'NET')[a]/serie_e(c,'GRS')[a]) for c in CASI]
    if annuo<=P[0][0]: return P[0][1]
    for (x0,y0),(x1,y1) in zip(P,P[1:]):
        if annuo<=x1: return y0+(y1-y0)*(annuo-x0)/(x1-x0)
    return P[-1][1]
def cifre(v,n=4):
    if v==0: return 0
    k=n-1-math.floor(math.log10(abs(v))); return round(v,k) if k>0 else float(round(v,k))
LAV='istat-annuari-lavoro'; SOM='istat-sommario-1985-17.2'
G={}   # G[lavoro][anno]=(lordo mensile nella moneta dell'anno, etichetta, fonte, nota)
R={}   # R[lavoro][anno]=(quota netta, etichetta, fonte, nota)
def lega(g,job,a0,a1,indice,nota,fonte='istat150-10.21'):
    """anni tra a0 e a1 (esclusi): forma dell'indice, corretta per arrivare al valore pubblicato in a1"""
    v0,v1=g[a0][0],g[a1][0]*(L if a1>2001 else 1); k=(v1/v0)/(indice[a1]/indice[a0])
    for a in range(a0+1,a1): g[a]=(v0*indice[a]/indice[a0]*k**((a-a0)/(a1-a0)),'stima',fonte,nota)
    print(f'   {job:12s} {a0}-{a1}: livello x{v1/v0:.3f}, indice x{indice[a1]/indice[a0]:.3f}')
def poi1990(g,col,tav_):
    src=I['me'] if tav_=='10.20' else MIN90
    for a in range(1990,2011):
        e=src[a][col]/13; g[a]=((e*L if a<=2001 else e),'dato','istat150-'+tav_,'Paga contrattuale annua divisa per 13')
def dopo2010(g,gr,ruolo):
    ix=CON[(gr,ruolo)]
    for a in range(2011,2026): g[a]=(g[2010][0]*ix[a]/ix[2010],'stima','istat-sdmx-155_318','Paga del 2010 aggiornata con l\'indice Istat delle retribuzioni del contratto')
MIN90=tav(10,[64],13,anni=range(1990,2011))
# --------------------------------------------------------------- operaio
g=G['operaio']={}; r=R['operaio']={}; q53=OP53[2]/OP53[0]
for a,ind,rif in ((1947,media47(IND_OP47),IND_OP47[5]),(1948,sum(IND_OP48)/12,IND_OP48[9])):
    g[a]=(OP_OTT[a]*ind/rif*q53*giorni(a)/13,'stima','istat-asi-1944-48','Paga al giorno di ottobre a Torino, portata alla media dell\'anno con l\'indice Istat; giorni lavorati calcolati')
for a,v in OP_GIORNO.items(): g[a]=(v*q53*giorni(a)/13,'stima','istat-asi-1952' if a<1952 else 'istat-asi-1954','Paga al giorno pubblicata per Torino; ferie, festività e tredicesima aggiunte nella misura del 1953; giorni lavorati calcolati')
g[1953]=(OP53[2]*285/13,'dato','istat-asi-1954','Paga al giorno per 285 giorni lavorati, divisa per 13')
r[1953]=(OP53[4]/OP53[2],'dato','istat-asi-1954','')
for a in range(1954,1967):
    b,di,ind,tot,rit,net=OPERAIO[a]; f=f'istat-asi-{a+1}' if a<=1958 else LAV
    g[a]=(tot*GIORNI_PUB[a]/13,'dato',f,f'Paga al giorno per {GIORNI_PUB[a]} giorni lavorati, divisa per 13'); r[a]=((tot-rit)/tot,'dato',f,'')
for a in range(1967,1975):
    b,di,ind,tot,rit,net=OPERAIO[a]; h=giorni(a,ferie=FERIE[a])*ORE_SETT[a]/6; k=8 if b=='g' else 1
    g[a]=(tot/k*h/13,'stima',LAV,f'Paga all\'ora per circa {round(h/10)*10} ore l\'anno, calcolate da orario, ferie e festività del contratto'); r[a]=((tot-rit)/tot,'stima',LAV,'')
for a in range(1975,1986):
    tot,rit,net=(OPERAIO[a][3:6] if a<1985 else SO['impiegato'][1985][2:5])
    g[a]=(tot*12/13,'dato',SOM,'Dal contratto del 1973 operai e impiegati hanno le stesse categorie'); r[a]=(net/tot,'dato',SOM,'')
poi1990(g,3,'10.20'); lega(g,'operaio',1985,1990,{a:I['op'][a][4] for a in range(1985,1991)},'Tra il 1985 e il 1990, con l\'indice Istat delle paghe metalmeccaniche'); dopo2010(g,'Z0720','6')
# --------------------------------------------------------------- impiegato
g=G['impiegato']={}; r=R['impiegato']={}
for a,ind,rif in ((1947,media47(IND_IM47),IND_IM47[5]),(1948,sum(IND_IM48)/12,IND_IM48[9])): g[a]=(IM_OTT[a]*ind/rif,'stima','istat-asi-1944-48','Stipendio di ottobre a Milano, portato alla media dell\'anno con l\'indice Istat')
for a,v in IM_MESE.items(): g[a]=(v,'dato','istat-asi-1952' if a<1952 else 'istat-asi-1953','Stipendio mensile a Milano')
g[1953]=(IM53[2]*12/13,'dato','istat-asi-1954','Paga annua divisa per 13'); r[1953]=(IM53[4]/IM53[2],'dato','istat-asi-1954','')
for a in range(1954,1974):
    tot,rit=IMPIEGATO[a][3:5]; f=f'istat-asi-{a+1}' if a<=1955 else SOM
    g[a]=(tot*12/13,'dato',f,'Paga annua divisa per 13'); r[a]=((tot-rit)/tot,'dato',f,'')
g[1974]=(175297,'dato',LAV,'Minimo mensile della 3ª categoria impiegati'); r[1974]=(OPERAIO[1974][5]/OPERAIO[1974][3],'stima',LAV,'Quota di trattenute dell\'operaio nello stesso anno')
for a in range(1975,1986):
    tot,rit,net=SO['impiegato'][a][2:5]; g[a]=(tot*12/13,'dato',SOM,'Dal contratto del 1973 operai e impiegati hanno le stesse categorie'); r[a]=(net/tot,'dato',SOM,'')
poi1990(g,4,'10.20'); lega(g,'impiegato',1985,1990,{a:I['im'][a][4] for a in range(1985,1991)},'Tra il 1985 e il 1990, con l\'indice Istat delle paghe metalmeccaniche'); dopo2010(g,'Z0720','23')
# --------------------------------------------------------------- commesso (alimentari, Roma)
g=G['commesso']={}; r=R['commesso']={}
for a,v in CO_MESE.items(): g[a]=(v,'dato','istat-asi-1952' if a<1952 else 'istat-asi-1953','Stipendio mensile nei negozi di alimentari a Roma')
g[1948]=(CO_MESE[1949]*CO_IND[1948]/CO_IND[1949],'stima','istat-asi-1952','Stipendio del 1949 riportato indietro con l\'indice Istat del commercio')
g[1947]=(g[1948][0]*media47(IND_IM47)/(sum(IND_IM48)/12),'stima','istat-asi-1944-48','Riportato indietro con l\'indice degli impiegati dell\'industria: per il commercio non c\'è un dato')
g[1953]=(math.sqrt(CO_MESE[1952]*CO_BOL[1953]/CO_BOL[1952]*COMM_ALIM[1954][1]*CO_BOL[1953]/CO_BOL[1954]),'stima','istat-asi-1954','Tra il 1952 e il 1954: il valore stampato per Roma (38.877) è fuori linea, probabile errore di stampa'); r[1953]=(CO53[2]/CO53[0],'stima','istat-asi-1954','Quota di trattenute pubblicata per Bologna')
for a in range(1954,1986):
    if a in COMM_ALIM: tot,rit=COMM_ALIM[a][3:5]
    else: tot,rit=SO['commesso'][a][2:4]
    f=LAV if a in (1954,1955,1980) else SOM; g[a]=(tot*12/13,'dato',f,'Paga annua divisa per 13'); r[a]=((tot-rit)/tot,'dato',f,'')
r[1984]=(COMM_GEN[1984][5]/COMM_GEN[1984][3],'stima',LAV,'Quota di trattenute del commercio in genere: quella stampata per gli alimentari (355.481 lire) è fuori linea')
poi1990(g,0,'10.20'); lega(g,'commesso',1985,1990,{a:I['im'][a][9] for a in range(1985,1991)},'Tra il 1985 e il 1990, con l\'indice Istat delle paghe del commercio; nel 1990 cambia la fonte'); dopo2010(g,'Z1260','10')
# --------------------------------------------------------------- conducente di tram (Roma)
g=G['tram']={}; r=R['tram']={}; m53=TR53[2]*12/13
for a,ind,rif in ((1947,media47(IND_TR47),IND_TR47[5]),(1948,sum(IND_TR48)/12,IND_TR48[9])): g[a]=(m53*TR_OTT[a]*ind/rif/TR_GIORNO[1953],'stima','istat-asi-1944-48','Paga del 1953 riportata indietro con la paga al giorno degli operai qualificati dei trasporti di Roma')
for a in range(1949,1953): g[a]=(m53*TR_GIORNO[a]/TR_GIORNO[1953],'stima','istat-asi-1952' if a<1952 else 'istat-asi-1954','Paga del 1953 riportata indietro con la paga al giorno degli operai qualificati dei trasporti di Roma')
g[1953]=(m53,'dato','istat-asi-1954','Paga annua divisa per 13'); r[1953]=(TR53[4]/TR53[2],'dato','istat-asi-1954','')
for a in range(1954,1986):
    if a in TRAM: tot,rit=TRAM[a][3:5]
    else: tot,rit=SO['tram'][a][2:4]
    f=LAV if a in (1980,1984) else SOM; g[a]=(tot*12/13,'dato',f,'Paga annua divisa per 13'); r[a]=((tot-rit)/tot,'dato',f,'')
poi1990(g,1,'10.20'); lega(g,'tram',1985,1990,{a:I['op'][a][10] for a in range(1985,1991)},'Tra il 1985 e il 1990, con l\'indice Istat delle paghe dei trasporti; nel 1990 cambia la fonte'); dopo2010(g,'Z1460','6')
# --------------------------------------------------------------- ministeri
QUAL={'impiegato':'Applicato (dal 1970 coadiutore)','funzionario':'Vicesegretario (dal luglio 1956 consigliere), a inizio carriera'}
for j,q in QUAL.items():
    n='ministeri-'+j; g=G[n]={}; r=R[n]={}
    for a,v in MIN_ANNUO[j].items(): g[a]=(v/13,'dato','istat-asi-1954',q+'; paga annua divisa per 13')
    for a,(lo,ne) in MIN_NETLOR[j].items():
        if a<1959: r[a]=(ne/lo,'stima','istat-asi-1954' if a<1954 else f'istat-asi-{a+1}','')
    for a in (1946,1947,1948): r[a]=(r[1949][0],'stima','istat-asi-1954','Quota di trattenute del 1949')
    x,y=MIN_ANNUO55[j]; g[1954]=(g[1953][0]*y/x,'stima','istat-asi-1955',q+'; paga del 1953 aggiornata con la variazione pubblicata')
    for a,d in ((a,d[j]) for a,d in MIN_COMP.items()):
        st,ac=d['st'],d['ac']; lordo=sum(m*i for m,i,_ in st+ac)+st[-1][1]; g[a]=(lordo/13,'stima',LAV if a>=1960 else f'istat-asi-{min(a+1,1959)}',q+'; stipendio e indennità del mese, senza straordinario; tredicesima calcolata sul solo stipendio')
        if a>=1959: r[a]=((lordo-sum(m*t for m,_,t in st+ac)-st[-1][2])/lordo,'stima',LAV,'')
    r[1958]=(r[1957][0],'stima','istat-asi-1958','Quota di trattenute del 1957')
    for a,d in MIN_84.items():
        st,ac,iis,x,u=d[j]; lordo=13*st+12*ac+sum(m*i for m,i in iis)+x+u; g[a]=(lordo/13,'dato',LAV,f'{q}; somma dei dodici mesi e della tredicesima, senza straordinario, divisa per 13 ({TAVOLA_MIN[a]})')
        T,N,ir,ot,oc,al=MIN_FISCO[a][j]; r[a]=((T-ot-((T-N)-oc)-(ir-al*(ot-oc)))/(T-ot),'stima',LAV,'')
    for a in range(1960,1974): g[a]=g[a][:3]+(g[a][3]+f' ({TAVOLA_MIN[a]})',)
    poi1990(g,10 if j=='impiegato' else 5,'10.19'); lega(g,n,1984,1990,{a:I['im'][a][11] for a in range(1984,1991)},q+'; tra il 1984 e il 1990, con l\'indice Istat delle paghe pubbliche; nel 1990 cambia la fonte'); dopo2010(g,'Z2700','23')
# --------------------------------------------------------------- quote nette mancanti
for n in G:
    g,r=G[n],R[n]; u=max(a for a in r if a<=1985)
    for a in range(1947,1953):
        if a not in r: r[a]=(r[1953][0],'stima',r[1953][2],'Quota di trattenute del 1953')
    for a in range(2000,2026): r[a]=(quota_eu(a,g[a][0]*13/(L if a<=2001 else 1)),'stima','eurostat-earn_nt_net','Lordo meno contributi e imposte, con la quota calcolata da Eurostat per una persona sola senza figli')
    for a in range(u+1,2000): r[a]=(r[u][0]+(r[2000][0]-r[u][0])*(a-u)/(2000-u),'stima','eurostat-earn_nt_net',f'Quota di trattenute intermedia tra il {u} (Istat) e il 2000 (Eurostat)')
NOMI={'operaio':'operaio-metalmeccanico','impiegato':'impiegato-industria','commesso':'commesso','tram':'conducente-tram','ministeri-impiegato':'impiegato-ministeri','ministeri-funzionario':'funzionario-ministeri'}
def fmt(v,a,e): return (testo(v if e=='dato' else cifre(v),0),'lire al mese') if a<=2001 else (testo(v,2) if e=='dato' else testo(cifre(v),0),'euro al mese')
def citta(n,a):   # fino all'abolizione delle zone (industria 1972, commercio 1976) la fonte stampa la paga di una citta'
    c={'operaio':'Torino' if a<=1972 else '','impiegato':('Milano' if a<=1953 else 'Torino') if a<=1972 else '','commesso':'Roma' if a<=1975 else '','tram':'Roma' if a<=1985 else ''}.get(n,''); return c
def con_citta(n,a,no):
    c=citta(n,a); return no if not c or c in no else (no+'; ' if no else '')+f'paga di {c}' if no else f'Paga di {c}'
OUT={}
for n,f in NOMI.items():
    lo,ne={},{}
    for a in ANNI:
        if a not in G[n]: lo[a]=ne[a]=('','','','','Per il 1946 si conosce solo un indice di dicembre' if a==1946 else ''); continue
        v,e,fo,no=G[n][a]; lo[a]=(*fmt(v,a,e),e,fo,con_citta(n,a,no))
        q,e2,f2,n2=R[n][a]; e3='dato' if e=='dato' and e2=='dato' else 'stima'; ne[a]=(*fmt(v*q,a,e3),e3,f2,con_citta(n,a,n2 or 'Lordo meno contributi e imposte, per chi non ha familiari a carico'))
    scrivi(f'paga-{f}-lorda',lo); scrivi(f'paga-{f}-netta',ne); OUT[n]={a:(G[n][a][0],R[n][a][0]) for a in G[n]}
