# Governi in carica dal 1946: un governo per riga
import json,csv,datetime as dt
from comune import DATI,S
d=json.load(open(f'{S}/gov/governi.json')); W=[]
for w in d['w']:
    if w[1]>='1945-12-01' and w not in W: W.append(w)
P={'De Gasperi':'Alcide De Gasperi','Pella':'Giuseppe Pella','Fanfani':'Amintore Fanfani','Scelba':'Mario Scelba','Segni':'Antonio Segni','Zoli':'Adone Zoli','Tambroni':'Fernando Tambroni','Leone':'Giovanni Leone','Moro':'Aldo Moro','Rumor':'Mariano Rumor','Colombo':'Emilio Colombo','Andreotti':'Giulio Andreotti','Cossiga':'Francesco Cossiga','Forlani':'Arnaldo Forlani','Spadolini':'Giovanni Spadolini','Craxi':'Bettino Craxi','Goria':'Giovanni Goria','De Mita':'Ciriaco De Mita','Amato':'Giuliano Amato','Ciampi':'Carlo Azeglio Ciampi','Berlusconi':'Silvio Berlusconi','Dini':'Lamberto Dini','Prodi':'Romano Prodi',"D'Alema":"Massimo D'Alema",'Monti':'Mario Monti','Letta':'Enrico Letta','Renzi':'Matteo Renzi','Gentiloni':'Paolo Gentiloni','Conte':'Giuseppe Conte','Draghi':'Mario Draghi','Meloni':'Giorgia Meloni'}
cogn=lambda n: ' '.join(x for x in n.split() if x not in ('I','II','III','IV','V','VI','VII','VIII'))
W=[list(w) for w in {tuple(w) for w in W}]; W.sort(key=lambda w:w[1])
# controlli: nessun buco, tutti i presidenti noti, scarto dalle date ufficiali
for a,b in zip(W,W[1:]): assert a[2]==b[1],(a,b)
off={}
for n,a,b,u,s in d['g']: off.setdefault(a,[]).append(n)
sc=[]
D=lambda x: dt.date.fromisoformat(x)
for w in W:
    k=[(abs((D(a)-D(w[1])).days),n) for a,ns in off.items() for n in ns if a[:2] in('19','20') and cogn(n.replace('Governo ','').split(' (')[0])==cogn(w[0])]
    k=[x for x in k if x[0]<=5]; sc.append((w[0],min(k)[0] if k else None))
print(len(W),'governi; senza data ufficiale letta:',[n for n,x in sc if x is None]); print('scarto massimo in giorni:',max(x for _,x in sc if x is not None))
with open(f'{DATI}/governi.csv','w',newline='',encoding='utf-8') as f:
    w=csv.writer(f,lineterminator='\n'); w.writerow(['governo','presidente','inizio','fine','etichetta','fonte','nota'])
    for n,a,b in W: w.writerow([n,P[cogn(n)],a,b,'dato','wikipedia-governi','In carica a dicembre 2026' if not b else ''])
