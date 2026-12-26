from comune import *
# indice BIS dei prezzi nominali delle abitazioni in Italia (Q:IT:N:628, trimestrale, 2010 = 100): media dei quattro trimestri
import zipfile,io,collections
z=zipfile.ZipFile(f'{S}/bis/WS_SPP_csv_col.zip'); righe=csv.reader(io.TextIOWrapper(z.open('WS_SPP_csv_col.csv'),encoding='utf-8-sig')); testa=next(righe)
riga=next(r for r in righe if r[testa.index('Series')]=='Q:IT:N:628'); trim=collections.defaultdict(list)
for h,v in zip(testa,riga):
    if re.fullmatch(r'\d{4}-Q\d',h) and v not in ('','NaN'): trim[int(h[:4])].append(float(v))
q={a:sum(v)/4 for a,v in trim.items() if len(v)==4}
print('BIS anni',min(q),max(q),'mancanti',[a for a in range(1946,2013) if a not in q])
# valore medio e superficie media delle abitazioni vendute (Rapporti immobiliari)
omi={2012:(168300,103.5,'omi-ri2013'),2014:(171000,105.2,'omi-ri2016'),2015:(169200,106.1,'omi-ri2016'),2016:(166700,106.6,'omi-ri2017'),2017:(89.6e9/542480,105.8,'omi-cs2018'),2018:(94.3e9/578647,106.0,'omi-cs2019'),
 2019:(161503,106.2,'omi-ri2021'),2020:(159623,107.5,'omi-ri2021'),2021:(158600,108.3,'omi-ri2022'),2022:(157300,106.8,'omi-ri2023'),2023:(156600,106.1,'omi-ri2024'),2024:(158600,106.0,'omi-ri2025'),2025:(162100,107.0,'omi-ri2026')}
mq={a:v/s for a,(v,s,f) in omi.items()}; mq[2013]=(mq[2012]*mq[2014])**.5
ids,o=eurostat(f'{S}/estat/hpi.json') if __import__('os').path.exists(f'{S}/estat/hpi.json') else (0,{})
print({a:round(v) for a,v in sorted(mq.items())})
r={}
for a in ANNI:
    if a<2012: e=mq[2012]*q[a]/q[2012]; f='bis-prezzi-case;omi-ri2013'; n='Prezzo 2012 riportato indietro con l\'indice BIS dei prezzi delle case'+('; fino al 1965 l\'indice è stimato dai costi di costruzione' if a<1966 else '')
    elif a==2013: e=mq[a]; f='omi-ri2013;omi-ri2016'; n='Media tra 2012 e 2014'
    else: e=mq[a]; f=omi[a][2]; n='Valore medio diviso per superficie media delle abitazioni vendute'
    v,u=moneta(e,a,0,0); r[a]=(v,u+' al m²','stima',f,n)
scrivi('casa-prezzo-al-metro',r)
for a in (1946,1955,1973,1974,1981,1990,2001,2002,2008,2011,2012,2025): print(a,r[a][0],r[a][1],end=' | ')
print(); c=json.load(open(f'{QUI}/coeff.json')); c={int(k):v for k,v in (c.items() if isinstance(c,dict) else c)}
print('in euro 2025:',{a:round(float(r[a][0])*(c[a] if isinstance(c[a],float) else c[a])/(L if a<2002 else 1)) for a in (1946,1951,1961,1971,1973,1974,1981,1992,2001,2007,2012,2025)})
s={a:q[a]/q[a-1]-1 for a in range(1947,2013)}; print('salti annui oltre 25%:',{a:f'{x:.0%}' for a,x in s.items() if abs(x)>.25})
