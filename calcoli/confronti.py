from comune import *
B={k:{int(a):v for a,v in d.items()} for k,d in json.load(open(f'{QUI}/base2.json')).items()}
from conti import O,FMI
def e(f,*filtro):
    ids,o=eurostat(f'{S}/estat/{f}.json'); h=[v for k,v in o.items() if all(x in k for x in filtro)]; assert len(h)==1,(f,filtro,len(h)); return h[0]
def conf(nome,a,b,anni):
    print(f'{nome:42s}',' '.join(f'{x}: {a.get(x)}/{b.get(x)}' for x in anni if x in a or x in b)[:300])
r1=lambda d,n=1:{k:round(v,n) for k,v in d.items() if v is not None}
conf('debito % (serie storica/Eurostat)',r1(O['D']),e('edp','PC_GDP','GD'),(1995,1996,2000,2010,2015,2020,2022,2023,2024,2025))
conf('deficit % (serie storica/Eurostat)',r1(O['E']),e('edp','PC_GDP','B9'),(1995,1996,2000,2010,2015,2020,2022,2023,2024,2025))
conf('interessi % (serie storica/Eurostat)',r1(O['I']),e('edp','PC_GDP','D41PAY'),(1995,1996,2000,2010,2015,2020,2022,2023,2024,2025))
conf('PIL mld (serie storica/Eurostat)',{k:round(v/1000,1) for k,v in O['B'].items()},{k:round(v/1000,1) for k,v in e('pil','CP_MNAC').items()},(1995,1996,2000,2010,2020,2022,2023,2024,2025))
conf('crescita PIL (serie storica/Eurostat)',r1(O['N']),e('pil','CLV_PCH_PRE'),(1996,2000,2009,2010,2020,2021,2022,2023,2024,2025))
conf('debito mld (serie storica/Eurostat)',{k:round(v/1000,1) for k,v in O['C'].items()},{k:round(v/1000,1) for k,v in e('edp','MIO_NAC','GD').items()},(1995,2000,2010,2020,2023,2024,2025))
conf('deficit % (Fondo monetario/Istat)',{a:round(v[1],1) for a,v in FMI.items()},r1(O['E']),(1980,1981,1985,1990,1994))
conf('interessi % (Fondo monetario/Istat)',{a:round(v[2],1) for a,v in FMI.items()},r1(O['I']),(1980,1981,1985,1990,1994))
conf('tasse % (Istat 12.19/Eurostat)',{a:v[2] for a,v in B['tasse'].items()},e('tasse','D2_D5_D91_D61_M_D995'),(1995,1997,2000,2003,2005,2007,2008,2009,2010,2024,2025))
conf('nati migl. (2.3/Eurostat)',{a:v[3] for a,v in B['pop'].items()},{k:round(v/1000,1) for k,v in e('demo','LBIRTH').items()},(1960,1965,1971,1981,1991,2001,2005,2009,2010,2025))
conf('morti migl. (2.3/Eurostat)',{a:v[4] for a,v in B['pop'].items()},{k:round(v/1000,1) for k,v in e('demo','DEATH').items()},(1960,1965,1971,1981,1991,2001,2005,2009,2010,2025))
conf('residenti 1 gen (2.3/Eurostat)',{a:v[2] for a,v in B['pop'].items()},{k:round(v/1000) for k,v in e('demo','JAN').items()},(1960,1971,1981,1991,2001,2002,2005,2009,2010,2025,2026))
conf('occupati migl. (10.5/Eurostat)',{a:v[8] for a,v in B['lav'].items()},e('occ'),(1995,2000,2004,2005,2008,2009,2010,2025))
conf('disoccupati % (10.5/Eurostat)',{a:round(100*v[9]/v[10],1) for a,v in B['lav'].items()},e('une'),(2008,2009,2010,2011,2025))
conf('disoccupati % (10.5/Eurostat h)',{a:round(100*v[9]/v[10],1) for a,v in B['lav'].items()},e('une_h','Y15-74','PC_ACT'),(1993,1995,2000,2004,2006,2008,2009,2010,2020))
conf('espatriati (2.9/Eurostat italiani)',{a:v[0] for a,v in B['emi'].items()},e('emi','NAT'),(2003,2004,2005,2006,2007,2008,2009,2024))
ids,o=eurostat(f'{S}/estat/stran.json'); print('stranieri Eurostat',{k[1]:(min(v),max(v),v.get(2010),v.get(2025)) for k,v in o.items()})
