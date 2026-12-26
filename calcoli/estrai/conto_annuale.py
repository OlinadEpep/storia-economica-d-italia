# Ragioneria generale dello Stato, Conto annuale 2001-2024: paga annua lorda per lavoro.
# Paga = (stipendio + contingenza + tredicesima + indennita' fisse) / persone al 31 dicembre. Straordinari e arretrati esclusi.
# Archivi: https://contoannuale.rgs.mef.gov.it/ext/CSV/AAAADati.zip e https://contoannuale.rgs.mef.gov.it/ext/CSV/AAAAAnagrafiche.zip
# Uso: python3 conto_annuale.py cartella uscita.csv    (nella cartella: i due archivi di ogni anno; circa un minuto)
# Ogni lavoro: contratto (anche piu' d'uno), poi c:categorie, q:codici di qualifica o n:nome della qualifica (espressioni regolari).
import collections,concurrent.futures,csv,io,os,re,sys,zipfile
LAVORI='''
maestro-scuola-primaria|SCLA|q:014154
maestro-scuola-dell-infanzia|SCLA|q:014155
professore-scuola-media|SCLA|q:016135
professore-scuola-superiore|SCLA|q:016132
insegnante-tecnico-pratico|SCLA|q:014143
insegnante-di-sostegno|SCLA|q:014634|014656|014714|016630|016638
insegnante-di-religione|SCLA|q:014138|016139|016693
bidello|SCLA|q:011121|0CL000
segretario-scolastico|SCLA|q:012117|0AS000
direttore-dei-servizi-scolastici|SCLA|q:013159|0FN000
preside|SCLA|q:0D0158
professore-di-conservatorio|AFAM|n:^prof.*(prima fascia|seconda fascia|i fascia|ii fascia)$|^professor[ei] di (prima|seconda) fascia$
professore-ordinario|PRUN,UNIV|q:0D0173|0D0175|0D0PO1
professore-associato|PRUN,UNIV|q:0D0169|0D0167|0D0AP2
ricercatore-universitario|PRUN,UNIV|q:0D0177|0D0178|0D0RN1
ricercatore-universitario-a-termine|PRUN|q:0D0RTP
impiegato-universita|UNIV|c:CC|CO
funzionario-universita|UNIV|c:CD|FU
ricercatore|ERIC|q:0D0093
primo-ricercatore|ERIC|q:0D0397
dirigente-di-ricerca|ERIC|q:0D0089
tecnologo|ERIC|q:0D0094
tecnico-di-ricerca|ERIC|q:012088|013088|014088
infermiere|SSNA|q:S16020|S18023|S14056|S18863|SPFINF|SPFINE
infermiere-generico|SSNA|q:S13052|S14E52
operatore-socio-sanitario|SSNA|q:T13660|KOP660
ausiliario-ospedaliero|SSNA|q:T11008
ausiliario-specializzato-ota|SSNA|q:T12058
fisioterapista|SSNA|q:S16019|S18922|S14.*|SPFRAB
tecnico-sanitario|SSNA|q:S16021|S18920|SPFTCN
tecnico-della-prevenzione|SSNA|q:S16022|S18921|SPFPRV
ostetrica|SSNA|q:SPFOST
assistente-sociale|SSNA|q:T16024|KPFASC
impiegato-ospedaliero|SSNA|q:A14005|AAT117
medico-ospedaliero|SSNA|c:MD
primario|SSNA|q:SD0033|SD0E33
veterinario-asl|SSNA|c:MV
dentista-asl|SSNA|c:MO
farmacista-ospedaliero|SSNA|n:^farmacist
biologo-ospedaliero|SSNA|n:^biolog
chimico-ospedaliero|SSNA|n:^chimic
fisico-sanitario|SSNA|n:^fisic
psicologo-asl|SSNA|n:^psicolog
dirigente-amministrativo-asl|SSNA|c:DA
direttore-generale-asl|SSNA|n:^direttore generale
segretario-comunale|RALN|c:FP
dirigente-comunale|RALN|c:DI
funzionario-comunale|RALN|c:CD|EQ
impiegato-comunale|RALN|c:CC|IR
operaio-comunale|RALN|c:CB|OE
usciere-comunale|RALN|c:CA|OP
usciere-ministeri|MNST|c:AA|1A|OP
dirigente-ministeri|MNST|c:D2
direttore-generale-ministero|MNST|c:D1
impiegato-agenzia-entrate|AGFI|c:AB|2A|AT
funzionario-agenzia-entrate|AGFI|c:AC|3A|FU
impiegato-inps|EPNE|c:AB|AT
funzionario-inps|EPNE|c:AC|FU
poliziotto|PPSS|c:AS
ispettore-di-polizia|PPSS|c:IP
commissario-di-polizia|PPSS|c:VD
carabiniere|CCSS|c:PP
brigadiere-dei-carabinieri|CCSS|c:RS|BR
maresciallo-dei-carabinieri|CCSS|c:IP|MR
finanziere|GGFF|c:PP
maresciallo-della-guardia-di-finanza|GGFF|c:IP|MR
agente-penitenziario|PPEN|c:AS
direttore-di-carcere|CPEN|q:0D0DPP
guardia-forestale|CFOR|c:AS
vigile-del-fuoco|VVFF,OVFF|q:V30.*|030115|032115|034115
capo-squadra-dei-vigili-del-fuoco|VVFF|q:Q32.*
volontario-in-ferma|EEII|c:MT|RP
graduato-dell-esercito|EEII|c:VP|GR
sergente|EEII|c:SG
maresciallo-dell-esercito|EEII|c:MR
capitano-dell-esercito|EEII|n:^capitano
colonnello|EEII|n:^colonnello
generale|EEII|n:^generale
graduato-della-marina|MMAA|c:VP|GR
graduato-dell-aeronautica|AAMM|c:VP|GR
graduato-della-guardia-costiera|CPOR|c:VP|GR
cappellano-militare|CM09,CM10|n:cappellano
magistrato|MGOR|c:G1
magistrato-della-corte-dei-conti|CCON|c:G1
consigliere-di-stato|CSTA|c:G1
avvocato-dello-stato|AVST|c:G1
diplomatico|CDIP|c:E1
ambasciatore|CDIP|n:^ambasciatore
prefetto|CPRE|n:^prefetto
viceprefetto|CPRE|n:^vice ?prefetto$
'''
def numero(x):
    x=(x or '').strip()
    if ',' in x: x=x.replace('.','').replace(',','.')
    return float(x) if x else 0.0
def tabella(archivio,parola):
    # una tabella dentro l'archivio: testata pulita e righe complete (il separatore e la codifica cambiano da un anno all'altro)
    z=zipfile.ZipFile(archivio); b=z.read(next(x for x in z.namelist() if parola in os.path.basename(x).upper()))
    try: s=b.decode('utf-8-sig')
    except UnicodeDecodeError: s=b.decode('latin-1')
    s=s.lstrip('\ufeff'); prima=s[:s.find('\n')]; r=csv.reader(io.StringIO(s),delimiter=';' if prima.count(';')>=prima.count(',') else ',')
    return [re.sub(r'[^A-Z0-9%]+','_',x.strip().upper()) for x in next(r)],r
def anno_per_qualifica(a):
    # (contratto, categoria, qualifica) -> nome, persone al 31 dicembre, spesa per le voci fisse. Il codice della qualifica ha sei cifre: in alcuni anni mancano gli zeri davanti
    chiave=lambda r: (r[1].strip(),r[2].strip(),r[3].strip().zfill(6)); nomi,persone,spesa={},collections.Counter(),collections.Counter()
    h,R=tabella(f'{sys.argv[1]}/{a}Anagrafiche.zip','CATEGQUALIF'); g=[h.index(k) for k in ('CODI_CONTRATTO','CODI_CATEGORIA','CODI_QUALIFICA','DESC_QUALIFICA')]
    for r in R:
        if len(r)==len(h): nomi[(r[g[0]].strip(),r[g[1]].strip(),r[g[2]].strip().zfill(6))]=r[g[3]].strip()
    h,R=tabella(f'{sys.argv[1]}/{a}Dati.zip','OCCUPAZIONE')
    for r in R:
        if len(r)==len(h): persone[chiave(r)]+=sum(numero(x) for x in r[4:10])
    # voci di spesa: A... = stipendio, contingenza e tredicesima (A045 = arretrati, A070 = altro: escluse), I... = indennita' fisse
    h,R=tabella(f'{sys.argv[1]}/{a}Dati.zip','COMPOSIZIONE_RETRIBUZIONE')
    for r in R:
        if len(r)>=6 and r[4].strip()[0] in 'AI' and r[4].strip() not in ('A045','A070'): spesa[chiave(r)]+=numero(r[5])
    return a,[(*k,nomi.get(k,''),round(persone[k]),round(spesa[k])) for k in sorted({*persone,*spesa})]
F=[]
for r in LAVORI.strip().split('\n'):
    i,c,f=r.split('|',2); F.append((i,set(c.split(',')),{'c':1,'q':2,'n':3}[f[0]],re.compile(f[2:] if f[0]=='n' else f'({f[2:]})$',re.I)))
if __name__=='__main__':
    out=[]
    with concurrent.futures.ProcessPoolExecutor(3) as insieme:
        for a,righe in insieme.map(anno_per_qualifica,range(2001,2025)):
            T={}
            for r in righe:
                for i,c,k,f in F:
                    if r[0] in c and (f.search if k==3 else f.match)(r[k].strip()): t=T.setdefault(i,[0,0]); t[0]+=r[4]; t[1]+=r[5]
            out+=[[i,a,n,round(s/n)] for i,(n,s) in T.items() if n>=5 and s>0]
    with open(sys.argv[2],'w',newline='',encoding='utf-8') as f:
        w=csv.writer(f,lineterminator='\n'); w.writerow(['lavoro','anno','persone','paga_annua']); w.writerows(sorted(out,key=lambda r:([x[0] for x in F].index(r[0]),r[1])))
    D={}
    for i,a,n,p in out: D.setdefault(i,{})[a]=(n,p)
    for i,*_ in F:
        d=D.get(i,{}); print(f'{i[:34]:34}',' '.join(f'{d[a][1]/1000:5.1f}' if a in d else '  -  ' for a in range(2001,2025)),'|',d[max(d)][0] if d else 'NESSUNO')
