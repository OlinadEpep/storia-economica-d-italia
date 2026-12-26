from comune import *
# inflazione: NIC dal 1955, FOI prima
t=open(f'{S}/istat150/c21/c.txt').read(); foi={}; nic={}
for b in re.split(r'(?==== PAGINA)',t):
    m=re.match(r'=== PAGINA (\d+)',b); p=int(m.group(1)) if m else 0
    if p in (34,35):
        d=foi if p==34 else nic
        for l in b.split('\n'):
            tk=l.split()
            if len(tk) in (2,4,6) and all(re.fullmatch(r'(18|19|20)\d\d',tk[i]) and num(tk[i+1]) is not None for i in range(0,len(tk),2)):
                for i in range(0,len(tk),2): d[int(tk[i])]=num(tk[i+1])
print('FOI',min(foi),max(foi),len(foi),'mancanti',[a for a in range(1946,2011) if a not in foi]); print('NIC',min(nic),max(nic),len(nic),'mancanti',[a for a in range(1955,2011) if a not in nic])
print('1981 NIC',nic.get(1981),'FOI',foi.get(1981),'| massima differenza NIC-FOI',max((abs(nic[a]-foi[a]),a) for a in nic if a in foi))
json.dump({'foi':foi,'nic':nic},open(f'{QUI}/inflazione.json','w'))
# valore della moneta in euro del 2025
import zipfile,io,openpyxl,warnings; warnings.filterwarnings('ignore')
z=zipfile.ZipFile(f'{S}/coeff/t.zip'); ws=openpyxl.load_workbook(io.BytesIO(z.read('Tavole30luglio2026/Coeff_2022-2024_25.xlsx')),read_only=True,data_only=True)['2025']
co={}; secolo={}
for r in ws.iter_rows(values_only=True):
    for c in (1,4,7,10,13):
        if len(r)>c+1 and isinstance(r[c],(int,float)) and isinstance(r[c+1],(int,float)):
            base={1:1861,4:1901,7:1941,10:1981,13:2021}[c]; a=int(r[c])
            if a<1000: a=base-base%100+a; a+=100 if a<base else 0
            co[a]=r[c+1]
print('coefficienti',min(co),max(co),len(co),'mancanti',[a for a in range(1861,2026) if a not in co],'1946',co[1946],'1981',co[1981],'2025',co[2025])
# controllo incrociato: inflazione FOI della tavola 21.7 contro rapporto dei coefficienti
dif=sorted(((round(100*(co[a-1]/co[a]-1)-foi[a],2),a) for a in range(1947,2011) if a in foi),key=lambda x:-abs(x[0]))
print('FOI tavola contro coefficienti, differenze maggiori:',dif[:6])
json.dump(co,open(f'{QUI}/coeff.json','w'))
scrivi('valore-della-moneta',{a:(testo(co[a],4),'coefficiente','dato','istat-coefficienti-2025','') for a in ANNI})
