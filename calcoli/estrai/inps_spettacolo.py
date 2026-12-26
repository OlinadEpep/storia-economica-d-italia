# Inps, osservatorio sui lavoratori dello spettacolo e sugli sportivi professionisti: persone, giornate pagate in media, paga media dell'anno.
#   2010-2014: allegati statistici in PDF (paga dell'anno = giornate x paga al giorno);
#   2019: tabella 2 della nota «Statistiche in breve» sull'anno 2019, ricopiata qui sotto;
#   2024 e 2025: osservatorio 318, chiesto al sito dell'Inps. Per gli altri anni l'Inps ha tolto le tabelle.
# Uso: uv run --with pymupdf python inps_spettacolo.py cartella_dei_pdf uscita.csv    (i file si chiamano spett_AAAA.pdf)
import csv,glob,os,re,sys
import pymupdf
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from inps import tabella
n=lambda x: float(x.replace('.','').replace(',','.'))
FORMA={'persone':r'\d{1,3}(?:\.\d{3})*(?![\d,.])','giornate':r'\d{1,3},\d(?!\d)','paga':r'\d{1,3}(?:\.\d{3})*,\d\d(?!\d)'}
out=[]
for f in sorted(glob.glob(sys.argv[1]+'/spett_[0-9][0-9][0-9][0-9].pdf')):
    anno=int(re.search(r'(\d{4})\.pdf',f)[1]); d=pymupdf.open(f); t=[re.sub(r'\s+',' ',p.get_text()) for p in d]; G={}
    for p in t[3:12]:
        for m in re.finditer(r'Gruppo ([^*]*?) ((?:[\d.,]+ ){2}[\d.,]+)(?= |$)',p):
            nome=re.sub(r'[ *]+$','',m[1]); k=m[2].split()
            for che,forma in FORMA.items():
                if all(re.fullmatch(forma,x) for x in k): G.setdefault(nome,{}).setdefault(che,n(k[2]))
    for nome,g in G.items():
        if len(g)==3: out.append(['spettacolo',nome,anno,int(g['persone']),g['giornate'],g['paga'],round(g['giornate']*g['paga'])])
    # Tavola 8: per ogni federazione persone, giornate e paga al giorno di atleti e allenatori
    for p in t:
        if 'F. Italiana Giuoco Calcio' not in p or 'giornaliera' not in p: continue
        for fed,atleti,tecnici in (('F. Italiana Giuoco Calcio','calciatori','allenatori di calcio'),('F. Ciclistica Italiana','ciclisti',None),('F. Italiana Pallacanestro','cestisti',None)):
            m=re.search(re.escape(fed)+r' ((?:[\d.,]+ ){5}[\d.,]+)',p)
            if not m: continue
            k=[n(x) for x in m[1].split()]
            for chi,(a,b,c) in ((atleti,k[:3]),(tecnici,k[3:6])):
                if chi: out.append(['sport',chi,anno,int(a),b,c,round(b*c)])
        break
# 2024 e 2025. I nomi dei gruppi cambiano un poco (virgole, accenti, «film» o «films»): si confrontano senza
chiave=lambda s: re.sub(r'raggruppamento|films?|[^a-z]','',s.lower().replace('à','a')); GRUPPI={chiave(r[1]):r[1] for r in out if r[0]=='spettacolo'}
for gruppo,anni in tabella('318','Gruppo professionale','Anno',('_FREQ_SUM','gg_anno_SumSUM','rr_anno_tot_SumSUM')).items():
    if chiave(gruppo) not in GRUPPI: print('gruppo non usato:',gruppo); continue
    for a in ('2024','2025'): persone,giornate,pagato=anni[a]; out.append(['spettacolo',GRUPPI[chiave(gruppo)],int(a),int(persone),round(giornate/persone,1),round(pagato/giornate,2),round(pagato/persone)])
# 2019: persone, paga dell'anno, giornate (senza i gruppi che la nota mette insieme)
NOTA2019={'attori':(83390,2818,15),'impiegati':(36029,27092,226),'conduttori e animatori':(22249,6090,55),'ballo figurazione e moda':(15522,3150,41),'tecnici':(14584,13015,120),'canto':(9351,11847,64),
 'produzione cinematografica, di audiovisivi e di spettacolo':(8995,17151,129),'registi e sceneggiatori':(7675,27473,133),'scenografi, arredatori e costumisti':(4291,16383,106),'truccatori e parrucchieri':(2301,10373,69),'amministratori':(1668,17247,181),
 'direttori di scena e di doppiaggio':(647,22609,126),'lavoratori autonomi esercenti attività musicali':(1697,5267,32),'dipendenti da imprese di noleggio films':(399,30589,248),'lavoratori degli impianti e circoli sportivi':(36713,12516,190)}
out+=[['spettacolo',g,2019,persone,giornate,'',paga] for g,(persone,paga,giornate) in NOTA2019.items()]
ordine={}
for r in out: ordine.setdefault((r[0],r[1]),[]).append(r)
with open(sys.argv[2],'w',newline='',encoding='utf-8') as h:
    w=csv.writer(h,lineterminator='\n'); w.writerow(['fondo','gruppo','anno','persone','giornate','paga_al_giorno','paga_annua'])
    for g in ordine.values(): w.writerows(sorted(g,key=lambda r:r[2]))
print(len(out),'righe')
