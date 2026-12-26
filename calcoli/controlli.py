# Controlli su tutte le tabelle
import csv,glob,os,re,collections,json
from comune import DATI,ANNI,S,L,QUI
err=[]; T={}
for p in sorted(glob.glob(f'{DATI}/*.csv')):
    n=os.path.basename(p)[:-4]
    if n in ('governi','serie','fonti','cambi-di-definizione'): continue
    raw=open(p,'rb').read(); assert b'\r' not in raw and raw.endswith(b'\n'),n
    R=list(csv.DictReader(open(p,encoding='utf-8'))); T[n]=R
    if [int(r['anno']) for r in R]!=ANNI: err.append((n,'anni'))
    for r in R:
        a=r['anno']; v=r['valore']; e=r['etichetta']
        if e not in('dato','stima','non disponibile'): err.append((n,a,'etichetta',e))
        if (v=='')!=(e=='non disponibile'): err.append((n,a,'valore/etichetta'))
        if v and not re.fullmatch(r'-?\d+(\.\d+)?',v): err.append((n,a,'numero',v))
        if v and (not r['fonte'] or not r['unita']): err.append((n,a,'fonte o unita vuota'))
        if e=='stima' and not r['nota']: err.append((n,a,'stima senza nota'))
        if v and 'lire' in r['unita'] and int(a)>2001 or v and 'euro' in r['unita'] and int(a)<2002: err.append((n,a,'moneta',r['unita']))
        if None in r or any(x is None for x in r.values()): err.append((n,a,'colonne'))
print(len(T),'tabelle da 80 righe; errori:',len(err)); print(err[:25])
c=collections.Counter(r['etichetta'] for R in T.values() for r in R); print(dict(c))
V={n:{int(r['anno']):float(r['valore']) for r in R if r['valore']} for n,R in T.items()}
print('\nunità per tabella:'); 
for n,R in T.items(): print(' ',n,'|',' / '.join(dict.fromkeys(r['unita'] for r in R if r['valore'])))
print('\n1981:',{n:V[n].get(1981) for n in ('inflazione','disoccupati','debito-pubblico','nati','stranieri-residenti','prezzo-pane','casa-prezzo-al-metro','auto-piu-venduta','paga-operaio-metalmeccanico-lorda','paga-operaio-metalmeccanico-netta')})
print('2025:',{n:V[n].get(2025) for n in ('inflazione','disoccupati','debito-pubblico','nati','stranieri-residenti','prezzo-pane','casa-prezzo-al-metro','auto-piu-venduta','paga-operaio-metalmeccanico-lorda','paga-operaio-metalmeccanico-netta')})
print('\nsalti oltre il 40% da un anno all\'altro (serie in livello):')
for n,d in V.items():
    if n in('inflazione','deficit','crescita-pil','scioperi','interessi-sul-debito'): continue
    s=[]
    for a in ANNI[1:]:
        if a in d and a-1 in d and d[a-1]:
            k=d[a]/d[a-1]*(L if a==2002 and 'euro' in next(r['unita'] for r in T[n] if r['anno']=='2002') else 1)-1
            if abs(k)>.4: s.append(f'{a}:{k:+.0%}')
    if s: print(' ',n,' '.join(s[:9]))
# netto sempre minore del lordo
for n in V:
    if n.endswith('-lorda'):
        m=n[:-6]+'-netta'; k=[a for a in V[m] if V[m][a]>=V[n].get(a,1e18)]; q=[V[m][a]/V[n][a] for a in V[m]]; print(' ',m,'rapporto netto/lordo',f'{min(q):.3f}-{max(q):.3f}','ERRORE' if k else 'ok', 'anni',len(q))
