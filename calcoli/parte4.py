# Prezzi degli alimenti e inflazione
import csv
from comune import *
B={k:{int(a):v for a,v in d.items()} for k,d in json.load(open(f'{QUI}/base2.json')).items()}
N={}
for f in ('nic_prodotti.csv','nic_prodotti2.csv'):
    for x in csv.reader(open(f'{S}/sdmx/{f}')):
        if x[0].startswith('DATAFLOW'): continue
        N.setdefault((x[5].split(':')[0].strip(),x[3].split(':')[0].strip()),{})[int(x[6])]=float(x[7])
def indice(cod,cod16,a):
    """indice con 2010 = 100: base 2010 fino al 2015, poi base 2015 agganciata"""
    v15=N[(cod,'10')]
    return v15[a] if a<=2015 else v15[2015]*N[(cod16,'40')][a]/100
C=[('prezzo-pane','cibo1',0,'01113','01113','kg'),('prezzo-pasta','cibo1',1,'01115','01115','kg'),('prezzo-carne','cibo1',4,'01122','011221','kg'),('prezzo-latte','cibo2',0,'01141','01141','litro'),('prezzo-olio','cibo2',4,'01153','01153','litro'),('prezzo-caffe','cibo2',6,'01220','01220','kg'),('prezzo-zucchero','cibo2',7,'01181','01181','kg')]
FINE={'prezzo-pane':1949,'prezzo-pasta':1949,'prezzo-olio':1950,'prezzo-zucchero':1950}
for nome,t,c,cod,cod16,u in C:
    r={}
    for a in ANNI:
        if a<=2010:
            if B[t][a][c] is None: continue
            v,m=moneta(B[t][a][c],a,1 if a<1960 else 0,2); r[a]=(v,f'{m} al {u}','dato','istat150-21.3','Media tra prezzo di tessera e prezzo libero' if a<=FINE.get(nome,0) else '')
        else: r[a]=(testo(B[t][2010][c]*indice(cod,cod16,a)/100,2),f'euro al {u}','stima','istat-sdmx-167_747','Prezzo del 2010 aggiornato con l\'indice Istat del prodotto')
    scrivi(nome,r); s=[(a,round(B[t][a][c]/B[t][a-1][c]-1,2)) for a in range(1947,2011) if B[t][a][c] and B[t][a-1][c] and abs(B[t][a][c]/B[t][a-1][c]-1)>.35]
    print('   1946',r.get(1946,('-',))[0],'1948',r.get(1948,('-',))[0],'1960',r[1960][0],'1981',r[1981][0],'2010',r[2010][0],'2015',r[2015][0],'2025',r[2025][0],'| salti >35%:',s)
I={k:{int(a):v for a,v in d.items()} for k,d in json.load(open(f'{QUI}/inflazione.json')).items()}
V={int(x[6]):float(x[7]) for x in csv.reader(open(f'{S}/sdmx/nic_var.csv')) if not x[0].startswith('DATAFLOW')}
r={}
for a in ANNI:
    if a<=1954: r[a]=(testo(I['foi'][a],1),"% rispetto all'anno prima",'dato','istat150-21.7',"Indice per le famiglie di operai e impiegati: quello per l'intera collettività parte dal 1955")
    elif a<=2010: r[a]=(testo(I['nic'][a],1),"% rispetto all'anno prima",'dato','istat150-21.8','')
    else: r[a]=(testo(V[a],1),"% rispetto all'anno prima",'dato','istat-sdmx-167_747','')
scrivi('inflazione',r); print({a:r[a][0] for a in (1946,1947,1948,1954,1955,1959,1974,1980,1981,2010,2011,2022,2025)}); print('differenze 1997-2010',[(a,I['nic'][a],V[a]) for a in range(1997,2011) if abs(I['nic'][a]-V[a])>.05])
