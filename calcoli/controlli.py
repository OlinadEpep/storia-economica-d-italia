# Controlli su tutte le tabelle
import csv,glob,os,re,collections,json
from comune import DATI,ANNI,S,L,QUI
err=[]; T={}
for p in sorted(glob.glob(f'{DATI}/*.csv')):
    n=os.path.basename(p)[:-4]
    if n in ('governi','serie','fonti','cambi-di-definizione') or n.startswith('mestieri'): continue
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
# tutti gli altri lavori: una riga per ogni anno con una paga
righe=lambda n:list(csv.DictReader(open(f'{DATI}/{n}.csv',encoding='utf-8')))
M={r['mestiere']:r for r in righe('mestieri')}; G=collections.defaultdict(dict); err=[]; FO={r['codice'] for r in righe('fonti')}; SE={r['settore'] for r in righe('mestieri-settori')}
for r in righe('mestieri-paghe'):
    a=int(r['anno']); dove=(r['mestiere'],a); lo=float(r['lorda']); ne=float(r['netta']) if r['netta'] else None
    if a in G[r['mestiere']]: err.append((*dove,'anno doppio'))
    G[r['mestiere']][a]=lo/(L if a<2002 else 1)
    if a not in ANNI or lo<=0 or ne is not None and not 0<ne<lo: err.append((*dove,'importo',lo,ne))
    if ne is not None and M[r['mestiere']]['paga_netta']!='sì' or ne is None and a>=1974 and M[r['mestiere']]['paga_netta']=='sì': err.append((*dove,'netta'))
    if r['unita']!=('lire al mese' if a<2002 else 'euro al mese') or r['etichetta_lorda'] not in('dato','stima'): err.append((*dove,'unita o etichetta'))
    if not r['nota'] or not r['fonte'] or not set(r['fonte'].split(';'))<=FO: err.append((*dove,'fonte o nota'))
    if (ne is not None)!=bool(r['nota_netta']) or ne is not None and not set(r['fonte_netta'].split(';'))<=FO: err.append((*dove,'fonte o nota del netto'))
for k,r in M.items():
    if not re.fullmatch('[a-z0-9-]+',k) or r['genere'] not in('m','f') or r['settore'] not in SE: err.append((k,'codice, genere o settore'))
    if f'paga-{k}-lorda' in T: continue
    if (int(r['primo_anno']),int(r['ultimo_anno']),int(r['anni_con_una_paga']))!=(min(G[k]),max(G[k]),len(G[k])): err.append((k,'anni'))
for r in righe('mestieri-cambi'):
    if r['mestiere'] not in G or int(r['anno']) not in G[r['mestiere']] or int(r['anno'])==min(G[r['mestiere']]): err.append((r['mestiere'],r['anno'],'cambio'))
MI={r['misura']:r for r in righe('mestieri-misure')}
for k,r in M.items():
    if r['misura'] not in MI or r['gruppo'] not in('','spariti o quasi','nati dopo il 1946') or r['paga_netta']=='no' and not MI[r['misura']]['perche_manca_il_netto']: err.append((k,'misura o gruppo'))
nomi=collections.Counter(r['nome'].lower() for r in M.values()); err+=[(n,'nome doppio') for n,q in nomi.items() if q>1]
print('\n',len(M),'lavori,',sum(map(len,G.values())),'paghe; errori:',len(err),err[:20])
