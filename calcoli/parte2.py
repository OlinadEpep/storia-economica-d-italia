from comune import *
B={k:{int(a):v for a,v in d.items()} for k,d in json.load(open(f'{QUI}/base2.json')).items()}
from conti import O,fonte
def e(f,*filtro):
    ids,o=eurostat(f'{S}/estat/{f}.json'); h=[v for k,v in o.items() if all(x in k for x in filtro)]; assert len(h)==1,(f,filtro,len(h)); return h[0]
D='dato'
# --- conti dello Stato: fino al 1994 le fonti di conti.py, dal 1995 Istat/Eurostat (notifica ottobre 2026)
def miste(cod,eur,dec,seg=1,f2='eurostat-gov_10dd_edpt1',primo=1995,n1='',n2=''):
    r={}
    for a in ANNI:
        if a<primo and a in O[cod]: r[a]=(testo(seg*O[cod][a],dec),'% del PIL',D,*fonte(cod,a))
        elif a>=primo and a in eur: r[a]=(testo(seg*eur[a],dec),'% del PIL',D,f2,n2)
    return r
scrivi('debito-pubblico',miste('D',e('edp','PC_GDP','GD'),1))
scrivi('deficit',miste('E',e('edp','PC_GDP','B9'),1,-1))
scrivi('interessi-sul-debito',miste('I',e('edp','PC_GDP','D41PAY'),1))
def mld(milioni,a): return (testo(milioni*L/1000,0),'miliardi di lire') if a<=2001 else (testo(milioni/1000,1),'miliardi di euro')
for nome,cod,eur,f2 in (('pil','B',e('pil','CP_MNAC'),'eurostat-nama_10_gdp'),('debito-pubblico-importo','C',e('edp','MIO_NAC','GD'),'eurostat-gov_10dd_edpt1')):
    scrivi(nome,{a:(*mld(O[cod][a] if a<1995 else eur[a],a),D,fonte(cod,a)[0] if a<1995 else f2,'') for a in ANNI if (a<1995 and a in O[cod]) or (a>=1995 and a in eur)})
g=e('pil','CLV_PCH_PRE')
scrivi('crescita-pil',{a:(testo(O['N'][a] if a<1996 else g[a],1),'% sull\'anno precedente',D,fonte('N',a)[0] if a<1996 else 'eurostat-nama_10_gdp','') for a in ANNI if (a<1996 and a in O['N']) or a in g})
t=e('tasse','D2_D5_D91_D61_M_D995'); r={}
for a in ANNI:
    if a in B['tasse'] and a<1995: r[a]=(testo(B['tasse'][a][2],1),'% del PIL',D,'istat150-12.19','')
    elif a in t: r[a]=(testo(t[a],1),'% del PIL',D,'eurostat-gov_10a_taxag','Cambio di fonte: per il 1995 la serie precedente dava 41,2' if a==1995 else '')
scrivi('pressione-fiscale',r)
# --- popolazione
P=B['pop']; J=e('demo','JAN'); N=e('demo','LBIRTH'); M=e('demo','DEATH')
scrivi('residenti',{a:(testo(P[a][2] if a<2002 else J[a]/1000,0),'migliaia al 1° gennaio',D,'istat150-2.3' if a<2002 else 'eurostat-demo_gind','') for a in ANNI})
for nome,c,eu in (('nati',3,N),('morti',4,M)):
    scrivi(nome,{a:(testo(P[a][c] if a<2010 else eu[a]/1000,1 if a>=2010 else 0),'migliaia',D,'istat150-2.3' if a<2010 else 'eurostat-demo_gind','Dato provvisorio' if a==2025 else '') for a in ANNI})
for nome,c in (('emigrati',0),('rimpatriati',1)):
    r={a:(testo(v[c],0),'persone',D,'istat150-2.9','') for a,v in B['emi'].items() if v[c] is not None}
    eu=e('emi' if c==0 else 'imm','NAT'); fe='eurostat-migr_'+('emi' if c==0 else 'imm')+'1ctz'
    r.update({a:(testo(v,0),'persone',D,fe,'Cittadini italiani che spostano la residenza '+("all'estero" if c==0 else 'in Italia') if a==2011 else '') for a,v in eu.items() if a>=2011})
    # 2008: comunicato Istat del 2 dicembre 2010, tabella 6 (cittadini italiani cancellati e iscritti)
    ist=39536 if c==0 else 32118
    r[2008]=(testo(ist,0),'persone',D,'istat-trasferimenti-2008','')
    r.update({a:('','','','',f"La cifra Eurostat non è confrontabile: per il 2008 dà {eu[2008]:,.0f} persone, Istat {ist:,.0f}".replace(',','.').replace('confrontabile:','confrontabile:').replace('persone. Istat','persone, Istat')) for a in (2009,2010)})
    scrivi(nome,r)
# --- stranieri: censimenti 1981 e 1991, poi 1° gennaio
F=e('stran','FOR_STLS'); tx=open(f'{S}/istat150/c2/c.txt').read(); b54=next(b for b in re.split(r'(?==== PAGINA)',tx) if b.startswith('=== PAGINA 54'))
tot={}
for l in b54.split('\n'):
    k=l.split()
    if len(k)==8 and re.fullmatch(r'(19|20)\d\d',k[0]): tot[int(k[0])]=num(k[-1])
print('stranieri tav 2.13 totale:',tot); print('Eurostat 1 gennaio:',{a:F[a] for a in sorted(F)})
r={a:(testo(tot[a],0),'persone',D,'istat150-2.13','Censimento di ottobre') for a in (1981,1991,2001)}
r.update({a:(testo(v,0),'persone',D,'eurostat-migr_pop1ctz','1° gennaio' if a==1998 else '') for a,v in F.items() if a in ANNI and a not in r})
scrivi('stranieri-residenti',r)
# --- lavoro
Lv=B['lav']; oc=e('occ'); un=e('une')
scrivi('occupati',{a:(testo(Lv[a][8] if a<2004 else oc[a],0),'migliaia',D,'istat150-10.5' if a<2004 else 'eurostat-lfsa_egan','Da qui serie ricostruita con le definizioni attuali' if a==2004 else '') for a in ANNI if (a<2004 and a in Lv) or a in oc and a>=2004})
scrivi('disoccupati',{a:(testo(100*Lv[a][9]/Lv[a][10] if a<2009 else un[a],1),'% delle forze di lavoro',D,'istat150-10.5' if a<2009 else 'eurostat-une_rt_a','Da qui definizione europea attuale, 15-74 anni' if a==2009 else '') for a in ANNI if (a<2009 and a in Lv) or a in un})
scrivi('scioperi',{a:(testo(v[8]/1000,1),'milioni di ore non lavorate',D,'istat150-10.22','Da qui esclusi i conflitti estranei al rapporto di lavoro' if a==1975 else '') for a,v in B['scio'].items() if v[8] is not None})
# --- pensioni: fino al 2008 tavola 5.3 del volume dei 150 anni, poi tavola 5.7 degli annuari
pe=B['pens']; PN={a:(v[9],v[11],'istat150-5.3','') for a,v in pe.items()}
for a,n,m,f in ((2009,23835812,10640,'istat-asi-2015'),(2010,23763023,10877,'istat-asi-2015'),(2011,23686348,11229,'istat-asi-2015'),(2012,23577983,11482,'istat-asi-2015'),(2013,23322278,11695,'istat-asi-2015'),
    (2014,23198474,11943,'istat-asi-2020'),(2015,23094863,12136,'istat-asi-2020'),(2016,22966016,12297,'istat-asi-2020'),(2017,22994698,12478,'istat-asi-2020'),(2018,22785711,12874,'istat-asi-2022'),(2019,22805765,13194,'istat-asi-2022'),
    (2020,22717120,13544,'istat-asi-2024'),(2021,22758797,13753,'istat-asi-2024'),(2022,22772004,14150,'istat-asi-2024')): PN[a]=(n,m,f,'')
PN[2023]=(347031e6/15141,15141,'istat-asi-2025','Spesa complessiva divisa per importo medio')
scrivi('pensioni-numero',{a:(testo(n/1000,0),'migliaia',D,f,no) for a,(n,m,f,no) in PN.items()})
r={}
for a,(n,m,f,no) in PN.items(): v,u=moneta(m,a); r[a]=(v,u+" all'anno",D,f,'Importo lordo')
scrivi('pensione-media',r)
