# Auto più venduta dell'anno e prezzo di listino della versione base
import json,math
from comune import *
co={int(a):v for a,v in json.load(open(f'{QUI}/coeff.json')).items()}
def C(t):
    """indice dei prezzi al consumo alla data t (1977.5 = metà 1977)"""
    y=math.floor(t-.5); f=t-.5-y; a,b=1/co[y],1/co[min(y+1,2025)]; return a*(b/a)**f
def tra(t,p0,p1):
    """prezzo alla data t fra due listini (data, prezzo): segue l'inflazione e chiude sul secondo"""
    (t0,v0),(t1,v1)=p0,p1; v=v0*C(t)/C(t0)*((v1/v0)/(C(t1)/C(t0)))**((t-t0)/(t1-t0)); return min(max(v,min(v0,v1)),max(v0,v1))   # mai fuori dai due listini
eur=lambda e: int(e*L/1000)*1000   # prezzo in lire che il catalogo riporta in euro
R={}
def dato(a,mod,ver,v,f,n=''): R[a]=(str(v),'lire' if a<=2001 else 'euro','dato',f,n,mod,ver)
def stima(a,mod,ver,v,f,n): v=round(v/1000)*1000 if a<=2001 else round(v/10)*10; R[a]=(str(int(v)),'lire' if a<=2001 else 'euro','stima',f,n,mod,ver)
def manca(a,mod,n): R[a]=('','','','',n,mod,'')
# Topolino
for a in range(1946,1955): manca(a,'Fiat Topolino','Modello più venduto: stima. Prezzo del dopoguerra non trovato')
manca(1955,'Fiat Topolino','Modello più venduto: stima. Prezzo non trovato. La Fiat 600, in vendita da marzo, costava 590.000 lire')
# 600
for a in range(1956,1959): stima(a,'Fiat 600','600',tra(a+.5,(1955.2,590000),(1959.0,655000)),'focus-fiat-600;dannatavintage-anni-60','Tra due listini: 590.000 lire nel marzo 1955 e 655.000 nel 1959-60')
stima(1959,'Fiat 600','600',655000,'dannatavintage-anni-60;unita-1959-10-27',"Listino in vigore fino all'autunno 1960. Nell'ottobre 1959 Fiat dichiara che il prezzo della 600 non cambia")
dato(1960,'Fiat 600','600 D',640000,'dannatavintage-anni-60',"Listino della 600 D, uscita in autunno. Prima dell'autunno la 600 costava 655.000 lire")
for a in range(1961,1964): stima(a,'Fiat 600','600 D',640000,'dannatavintage-anni-60;dannatavintage-listino-1966','Stesso listino nel 1960 e nel novembre 1966')
# 500
stima(1964,'Fiat 500','500 D',tra(1964.5,(1962.5,450000),(1965.2,475000)),'quattroruote-500;quotidiano-fiat-500','Tra due listini: 450.000 lire nel 1962 e 475.000 nel 1965')
dato(1965,'Fiat 500','500 F',475000,'quotidiano-fiat-500')
dato(1966,'Fiat 500','500',475000,'dannatavintage-listino-1966','Listino di novembre')
stima(1967,'Fiat 500','500',475000,'dannatavintage-listino-1966;motor1-fiat-500','Stesso listino nel 1966 e nel 1968')
dato(1968,'Fiat 500','500',475000,'motor1-fiat-500')
dato(1969,'Fiat 500','500',494000,'dannatavintage-listino-1969')
stima(1970,'Fiat 500','500',494000,'dannatavintage-listino-1969;unita-1970-11-10',"Listino del 1969. L'aumento medio Fiat del 3,5% partì il 10 novembre 1970")
stima(1971,'Fiat 500','500',494000*1.035,'dannatavintage-listino-1969;unita-1970-11-10',"Listino del 1969 più l'aumento medio Fiat del 3,5% di novembre 1970")
# 128
stima(1972,'Fiat 128','128 berlina',tra(1972.5,(1971.5,1000000),(1973.5,1322720)),'automoto-fiat-127;aci-fiat-128','Tra due listini: 1.000.000 di lire nel 1971 e 1.322.720 nel 1973')
dato(1973,'Fiat 128','128 berlina',1322720,'aci-fiat-128',"La fonte lo indica come prezzo del 1972, ma comprende l'IVA del 12% in vigore dal 1° gennaio 1973")
# 127: 1974-76 fra il listino del 1971 e quello del 1977, con l'aumento del 23,5% che Fiat dichiara per il 1975
p71,p77=920000,2867000; a0,a1,a2,a3=1971.3,1975.0,1976.0,1977.5
r=(math.log(p77/p71)-math.log(C(a1)/C(a0))-math.log(1.235)-math.log(C(a3)/C(a2)))/((a1-a0)+(a3-a2))   # scarto annuo dall'inflazione, uguale nei due tratti senza dato
d74=p71*C(a1)/C(a0)*math.exp(r*(a1-a0)); d75=d74*1.235
print(f'127: scarto annuo {r:.3f}; dicembre 1974 {d74:,.0f}, dicembre 1975 {d75:,.0f}; chiusura 1977 {d75*C(a3)/C(a2)*math.exp(r*(a3-a2)):,.0f}')
n127="Tra due listini, 920.000 lire nel 1971 e 2.867.000 nel 1977, con l'aumento Fiat del 23,5% nel corso del 1975"; f127='automoto-fiat-127;fiat-bilancio-1975;dannatavintage-listino-1977'
stima(1974,'Fiat 127','127 base',p71*C(1974.5)/C(a0)*math.exp(r*(1974.5-a0)),f127,n127)
stima(1975,'Fiat 127','127 base',d74*math.sqrt(1.235),f127,n127)
stima(1976,'Fiat 127','127 base',d75*C(1976.5)/C(a2)*math.exp(r*(1976.5-a2)),f127,n127)
dato(1977,'Fiat 127','127 base',p77,'dannatavintage-listino-1977','IVA compresa')
stima(1978,'Fiat 127','127 base',tra(1978.5,(1977.5,p77),(1979.13,2970000*1.18)),'dannatavintage-listino-1977;unita-1979-02-15','Tra due listini: 2.867.000 lire nel 1977 e 3.504.600 nel febbraio 1979')
dato(1979,'Fiat 127','127 900 L 2 porte',(3504600+4254000)//2,'unita-1979-02-15;autoblog-listini',"Media di due listini dell'anno: 3.504.600 lire a febbraio (IVA compresa) e 4.254.000 più tardi")
p80=4254000*math.sqrt(1.115); p81=p80*1.137; p82=p81*1.14
stima(1980,'Fiat 127','127 900 L 2 porte',p80,'autoblog-listini;fiat-auto-1980',"Listino di fine 1979 aggiornato con l'aumento medio Fiat in Italia: +11,5% nel 1980")
stima(1981,'Fiat 127','127 900 L 2 porte',p81,'autoblog-listini;fiat-auto-1981',"Prezzo del 1980 aggiornato con l'aumento medio Fiat in Italia: +13,7%")
stima(1982,'Fiat 127','127 900 L 2 porte',p82,'autoblog-listini;fiat-auto-1982',"Prezzo del 1981 aggiornato con l'aumento medio Fiat in Italia: +14%")
# Uno
u83,u89,u92,u93=7344000,10666000,eur(5876),eur(7390)
dato(1983,'Fiat Uno','Uno 45 3 porte',u83,'diario-fiat-uno','6.120.000 lire più IVA del 20%, da gennaio')
for a in range(1984,1989): stima(a,'Fiat Uno','Uno 45 3 porte',tra(a+.5,(1983.05,u83),(1989.5,u89)),'diario-fiat-uno;autoblog-listini','Tra due listini: 7.344.000 lire nel 1983 e 10.666.000 nel 1989')
dato(1989,'Fiat Uno','Uno 45 3 porte Sting',u89,'autoblog-listini')
for a in (1990,1991): stima(a,'Fiat Uno','Uno 45 3 porte',tra(a+.5,(1989.5,u89),(1992.5,u92)),'autoblog-listini;automoto-catalogo','Tra due listini: 10.666.000 lire nel 1989 e 11.377.000 nel 1992')
dato(1992,'Fiat Uno','Uno 45 3 porte Trend',u92,'automoto-catalogo','Ultimo listino della versione, in vendita fino al 1992')
dato(1993,'Fiat Uno','Uno 1.0 i.e. 3 porte Rap Up',u93,'automoto-catalogo','Ultimo listino della versione, in vendita fino a novembre 1993')
# Punto
u95,u99,u00=eur(8548),17700000,eur(9503)
stima(1994,'Fiat Punto','Punto 55 3 porte',tra(1994.5,(1993.85,14350000),(1995.95,u95)),'neifatti-fiat-punto;automoto-catalogo','Tra due listini: 14.350.000 lire al lancio (novembre 1993) e 16.551.000 a fine 1995')
dato(1995,'Fiat Punto','Punto 55 3 porte ED',u95,'automoto-catalogo','Ultimo listino della versione, in vendita fino a dicembre 1995')
for a in (1996,1997,1998): stima(a,'Fiat Punto','Punto 55 3 porte',tra(a+.5,(1995.95,u95),(1999.5,eur(8909))),'automoto-catalogo','Tra due listini: 16.551.000 lire a fine 1995 e 17.250.000 nel 1999')
dato(1999,'Fiat Punto','Punto 1.2 3 porte',u99,'autoblog-listini')
dato(2000,'Fiat Punto','Punto 1.2 3 porte',u00,'automoto-catalogo','Ultimo listino della versione, in vendita fino a febbraio 2001')
stima(2001,'Fiat Punto','Punto 1.2 3 porte',tra(2001.5,(2001.1,u00),(2003.5,9980*L)),'automoto-catalogo','Tra due listini: 18.400.000 lire a inizio 2001 e 9.980 euro nel 2003')
stima(2002,'Fiat Punto','Punto 1.2 3 porte',tra(2002.5,(2001.1,u00/L),(2003.5,9980)),'automoto-catalogo','Tra due listini: 18.400.000 lire a inizio 2001 e 9.980 euro nel 2003')
dato(2003,'Fiat Punto','Punto 1.2 3 porte Feel',9980,'automoto-catalogo','Ultimo listino della versione, in vendita fino al 2003')
for a in (2004,2005): stima(a,'Fiat Punto','Punto 1.2 3 porte',tra(a+.5,(2003.5,9980),(2006.95,10700)),'automoto-catalogo','Tra due listini: 9.980 euro nel 2003 e 10.700 a fine 2006')
dato(2006,'Fiat Punto','Punto 1.2 3 porte Actual',10700,'automoto-catalogo','Ultimo listino della versione, in vendita fino a gennaio 2007')
stima(2007,'Fiat Punto','Grande Punto 1.2 3 porte',11550,'automoto-catalogo','Listino della stessa versione nel 2008')
dato(2008,'Fiat Punto','Grande Punto 1.2 3 porte',11550,'automoto-catalogo','Ultimo listino della versione, in vendita fino al 2008')
for a in (2009,2010): stima(a,'Fiat Punto','Grande Punto 1.2 3 porte Actual',11600,'automoto-catalogo','Listino della stessa versione nel 2011')
dato(2011,'Fiat Punto','Grande Punto 1.2 3 porte Actual',11600,'automoto-catalogo','Ultimo listino della versione, in vendita fino al 2011')
# Panda
dato(2012,'Fiat Panda','Panda 1.2 Pop',10200,'alvolante-panda-2012','Listino di lancio, dicembre 2011')
for a in range(2013,2017): stima(a,'Fiat Panda','Panda 1.2 Pop',tra(a+.5,(2012.0,10200),(2017.43,11300)),'alvolante-panda-2012;fiat-listino-panda-2017','Tra due listini: 10.200 euro nel 2012 e 11.300 nel giugno 2017')
dato(2017,'Fiat Panda','Panda 1.2 Pop',11300,'fiat-listino-panda-2017','Listino ufficiale del 7 giugno 2017')
for a in (2018,2019): stima(a,'Fiat Panda','Panda 1.2 Pop',tra(a+.5,(2017.43,11300),(2020.45,11950)),'fiat-listino-panda-2017;automoto-panda-2020','Tra due listini: 11.300 euro nel giugno 2017 e 11.950 nel giugno 2020')
dato(2020,'Fiat Panda','Panda 1.2 Pop',11950,'automoto-panda-2020')
dato(2021,'Fiat Panda','Panda 1.2 Pop',11950,'automoto-catalogo','Ultimo listino della versione, in vendita fino a dicembre 2021')
stima(2022,'Fiat Panda','Panda 1.0 Hybrid',tra(2022.5,(2021.95,13900),(2023.95,15500)),'automoto-catalogo','La versione a benzina esce di listino. Tra due listini della ibrida: 13.900 euro nel 2021 e 15.500 nel 2023')
dato(2023,'Fiat Panda','Panda 1.0 Hybrid',15500,'automoto-catalogo','Ultimo listino della versione, in vendita fino a dicembre 2023')
dato(2024,'Fiat Panda','Panda 1.0 Hybrid',15500,'automoto-catalogo','Ultimo listino della versione, in vendita fino a gennaio 2025')
dato(2025,'Fiat Panda','Panda 1.0 Hybrid Pop',15950,'automoto-catalogo')
scrivi('auto-piu-venduta',R,extra=('modello','versione'))
P={}
for k in ('lorda','netta'): P[k]={int(r['anno']):float(r['valore']) for r in csv.DictReader(open(f'{DATI}/paga-operaio-metalmeccanico-{k}.csv')) if r['valore']}
print('anno prezzo  €2025  stipendi lordi/netti operaio')
for a in ANNI:
    if R[a][0]:
        v=float(R[a][0]); e=(v/L if a<=2001 else v)*co[a]; print(a,R[a][5][5:],R[a][2][0],f"{v:>12,.0f} {e:>8,.0f} {v/P['lorda'][a]:5.1f} {v/P['netta'][a]:5.1f}")
