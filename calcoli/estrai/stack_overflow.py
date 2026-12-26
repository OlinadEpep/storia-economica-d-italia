# Stack Overflow Developer Survey (licenza ODbL 1.0): paga annua lorda di chi lavora in Italia a tempo pieno, per ruolo e anno.
# Media senza il 5% piu' alto e il 5% piu' basso. Fino al 2022 chi risponde puo' indicare piu' ruoli.
# Uso: python3 stack_overflow.py cartella uscita.csv     (nella cartella: i file del sondaggio, chiamati so_AAAA.csv; si leggono solo le righe dell'Italia)
import csv,re,statistics,sys
RUOLI={'sviluppatore-full-stack':r'full.?stack','sviluppatore-back-end':r'back.?end','sviluppatore-front-end':r'front.?end','sviluppatore-app-mobili':r'mobile','sviluppatore-programmi-aziendali':r'desktop or enterprise',
 'sviluppatore-software-integrato':r'embedded','collaudatore-software':r'\bQA\b|quality assurance','sviluppatore-videogiochi':r'\bgame','specialista-devops':r'devops','ingegnere-dei-dati':r'engineer, data|data engineer',
 'scienziato-dei-dati':r'data scientist|machine learning|AI/ML','analista-dei-dati':r'data or business analyst','sistemista':r'system administrator','amministratore-di-database':r'database administrator','ingegnere-cloud':r'cloud infrastructure',
 'esperto-di-sicurezza-informatica':r'security professional|cybersecurity|infosec','responsabile-di-sviluppo':r'engineering manager','architetto-del-software':r'architect','responsabile-di-prodotto':r'product manager','direttore-informatico':r'C.?suite|senior executive',
 'ricercatore-informatico':r'academic researcher|scientist$|R&D|research & development','grafico-di-interfacce':r'^designer$|UX'}
def num(s):
    try: return float(str(s).replace(',','').strip())
    except ValueError: return None
def media(v):
    v=sorted(v); k=int(len(v)*.05); return statistics.mean(v[k:len(v)-k])
out=[]
for a in range(2018,2027):
    righe=[r for r in csv.DictReader(open(f'{sys.argv[1]}/so_{a}.csv',encoding='utf-8-sig')) if 'Italy' in r.values()]; V={'tutti':[]}
    for r in righe:
        g=lambda *k: next((r[x] for x in k if r.get(x)),'')
        if not re.search(r'full.?time|^Employed$',g('Employment'),re.I) or 'eur' not in g('Currency','CurrencyDesc').lower()+g('CurrencySymbol').lower(): continue
        t=num(g('Salary','CompTotal','Compensation')); f={2018:g('SalaryType')}.get(a,g('CompFreq') if a<=2022 else 'Yearly')
        if not t: continue
        annua=t*{'Yearly':1,'Monthly':12,'Weekly':52}.get(f,1 if t>9000 else 12 if t>600 else 0)
        if not 8000<=annua<=250000: continue
        V['tutti'].append(annua)
        for q in g('DevType','Role').split(';'):
            for ruolo,forma in RUOLI.items():
                if re.search(forma,q.strip(),re.I): V.setdefault(ruolo,[]).append(annua)
    out+=[[a,k,len(v),round(media(v)),round(statistics.median(v))] for k,v in V.items() if len(v)>=8]
with open(sys.argv[2],'w',newline='',encoding='utf-8') as f:
    w=csv.writer(f,lineterminator='\n'); w.writerow(['anno','ruolo','risposte','media_annua','mediana_annua']); w.writerows(out)
D={}
for a,k,n,m,_ in out: D.setdefault(k,{})[a]=(n,m)
for k,d in D.items(): print(f'{k[:30]:30}',*(f'{d[a][0]:>3}:{d[a][1]/1000:4.1f}' if a in d else '   -    ' for a in range(2018,2027)))
