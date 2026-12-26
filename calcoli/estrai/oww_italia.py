# Occupational Wages around the World (NBER), terza versione: le righe dell'Italia, paghe in moneta del tempo.
# m = al mese, o = all'ora; 1, 3 e 4 sono i tre modi in cui gli autori hanno reso confrontabili le cifre.
# Uso: uv run --with pandas python oww_italia.py oww3.dta uscita.csv
import csv,sys
import pandas as pd
COLONNE={'m1':'mw1wl_current','m3':'mw3wl_current','m4':'mw4wl_current','o1':'hw1wl_current','o3':'hw3wl_current','o4':'hw4wl_current'}
d=pd.read_stata(sys.argv[1],convert_categoricals=False)
d=d[d.y1=='IT'].dropna(subset=list(COLONNE.values()),how='all').sort_values(['y0','y4'])
cifra=lambda x: '' if pd.isna(x) else f'{x:.3f}'.rstrip('0').rstrip('.')
for c in COLONNE.values(): d[c]=d[c].astype(str).astype(float)     # numeri corti (float32): prima come si leggono, poi arrotondati
with open(sys.argv[2],'w',newline='',encoding='utf-8') as f:
    w=csv.writer(f,lineterminator='\n'); w.writerow(['anno','codice',*COLONNE])
    for _,r in d.iterrows(): w.writerow([int(r.y0),int(float(r.y4)),*(cifra(r[c]) for c in COLONNE.values())])
print(len(d),'righe, dal',int(d.y0.min()),'al',int(d.y0.max()))
