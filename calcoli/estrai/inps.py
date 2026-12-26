# Inps, osservatori statistici: quante persone e quanto hanno ricevuto in un anno, per qualifica o per tipo di rapporto.
# La media divide tutto il pagato per tutte le persone: conta anche chi ha lavorato pochi mesi.
# Uso: python3 inps.py uscita.csv        (chiede le tabelle al sito dell'Inps, una alla volta: qualche minuto)
import csv,gzip,json,sys,time,urllib.request
SERVIZIO='https://servizi2.inps.it/servizi/osservatoristatistici/api/'
def chiedi(comando,corpo):
    # il servizio vuole il JSON senza spazi e risponde compresso anche se non glielo si chiede
    r=urllib.request.Request(f'{SERVIZIO}{comando}/',data=json.dumps(corpo,separators=(',',':')).encode(),headers={'Content-Type':'application/json','User-Agent':'Mozilla/5.0 (compatible; ricerca-dati/1.0)'})
    for prova in range(3):
        try: b=urllib.request.urlopen(r,timeout=90).read(); break
        except OSError:
            if prova==2: raise
            time.sleep(3)
    return json.loads((gzip.decompress(b) if b[:2]==b'\x1f\x8b' else b).decode('utf-8','replace'))
def numero(s):
    s=str(s).strip(); return None if s in ('-','','null','None') else float(s.replace('.','').replace(',','.'))
def tabella(osservatorio,riga,colonna,misure):
    # {riga: {colonna: [misura, ...]}}; riga e colonna sono i nomi che si leggono nel sito
    d=chiedi('getStrutturaOsservatorio',{'id_osservatorio':osservatorio,'language':'it'}); campi={f['id']:f for f in d['definition']['fields']}
    def voce(nome):
        g=next(g for g in d['definition']['Hierarchy'] if nome in (g['Name'],g['label'])); return {'id':g['Name'],'label':g['Name'],'order':1,'aggregate':campi[g['Component'][0]['id']]['aggregate'],'expand':'','hide':False}
    r=chiedi('getDatiOsservatorio',{'id_osservatorio':osservatorio,'nome_osservatorio':d['nome_osservatorio'],'language':'','totalRow':True,'totalColumn':True,'subtotalRow':True,'subtotalColumn':True,
        'selections':{'rows':[voce(riga)],'cols':[voce(colonna)],'measures':[{'id':m,'label':campi[m]['label'],'order':campi[m]['cardinality'],'statistic':'SUM'} for m in misure],'filters':[]}})
    T={}
    for v in r['values']:
        t=T.setdefault((v.get('description') or v['value']).strip().rstrip(':'),{})
        for c in v.get('columns',[]):
            for w in c['values']: m={x['label']:numero(x['value']) for x in w['measures']}; t[str(w['value']).strip()]=[m.get(x) for x in misure]
    return T
if __name__=='__main__':
    # nome nella tabella, osservatorio, riga, misure: dipendenti (quattro osservatori, uno per periodo), interinali, a chiamata, collaboratori
    CHIEDERE=[('qualifica','348','Qualifica',('lav_annoSUM','RRSUM')),('qualifica','347','Qualifica',('lav_annoSUM','RRSUM')),('qualifica','492','Qualifica',('lav_annoSUM','RRSUM')),('qualifica','525','Qualifica',('lav_annoSUM','RRSUM')),
     ('interinali','328','Qualifica',('lav_annoSUM','RRSUM')),('a chiamata','336','Qualifica',('lav_annoSUM','RRSUM')),('collaboratori','352','Tipo rapporto',('num_rip2SUM','red_ripSUM'))]
    out=[]
    for nome,osservatorio,riga,misure in CHIEDERE:
        print(nome,osservatorio,flush=True)
        for v,anni in tabella(osservatorio,riga,'Anno',misure).items(): out+=[[nome,v,int(a),round(n),round(s),round(s/n,2)] for a,(n,s) in anni.items() if a.isdigit() and n and s]
        time.sleep(1)
    with open(sys.argv[1],'w',newline='',encoding='utf-8') as f:
        w=csv.writer(f,lineterminator='\n'); w.writerow(['osservatorio','voce','anno','persone','importo_dell_anno_euro','media_euro']); w.writerows(sorted(out))
    print(len(out),'righe')
