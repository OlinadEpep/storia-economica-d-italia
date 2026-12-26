# Istat, indici annui delle retribuzioni contrattuali per contratto e qualifica, 2005-2025 (base 2021 = 100).
# Dal servizio dati: https://esploradati.istat.it/SDMXWS/rest/data/IT1,155_318,1.0/A..WAGE_E_2021...  (chiedere «application/vnd.sdmx.data+csv»)
# e, per i nomi dei contratti:  https://esploradati.istat.it/SDMXWS/rest/dataflow/IT1/155_318/1.0?references=all&detail=full
# Uso: python3 contratti_indici.py indici.csv flusso.xml uscita.csv
import csv,re,sys
t=open(sys.argv[2],encoding='utf-8').read(); i=t.find('id="CL_TIPO_CONTRATTO"'); N={}
for m in re.finditer(r'<structure:Code id="([^"]+)"(.*?)</structure:Code>',t[i:t.find('</structure:Codelist>',i)],re.S):
    x=re.search(r'<common:Name xml:lang="it">([^<]+)<',m[2]); N[m[1]]=x[1] if x else '?'
V={}
for x in csv.DictReader(open(sys.argv[1],encoding='utf-8-sig')):
    if x['OBS_VALUE']: V.setdefault((x['MAIN_AGREEMENT_GROUP'],x['PROF_STATUS_EMP']),{})[int(x['TIME_PERIOD'])]=float(x['OBS_VALUE'])
cifra=lambda x: '' if x is None else f'{x:.3f}'.rstrip('0').rstrip('.')
with open(sys.argv[3],'w',newline='',encoding='utf-8') as f:
    w=csv.writer(f,lineterminator='\n'); w.writerow(['contratto','qualifica','nome',*range(2005,2026)])
    for k in sorted(V,key='|'.join): w.writerow([*k,N.get(k[0],''),*(cifra(V[k].get(a)) for a in range(2005,2026))])
print(len(V),'serie')
