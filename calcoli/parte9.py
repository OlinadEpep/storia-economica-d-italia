# Catalogo delle serie, fonti e cambi di definizione
import csv,glob,os,collections
from comune import DATI,ANNI
IS,EU='CC BY 4.0','CC BY 4.0'; V='Da verificare'
# enti pubblici che non indicano una licenza: art. 52, comma 2, del Codice dell'amministrazione digitale
AP="Dati aperti per legge (art. 52, comma 2, D.Lgs. 82/2005). Citare la fonte"
# nota nelle prime pagine dei rapporti immobiliari
OMI="Uso ed elaborazione permessi citando la fonte. Vietato vendere, affittare, trasferire o cedere i dati"
F=collections.OrderedDict()
def f(c,ente,tit,url,cond=V,letta='sì'): assert c not in F,c; F[c]=(ente,tit,url,OMI if c.startswith('omi-') else cond,letta)
# Istat
f('istat-coefficienti-2025','Istat','Coefficienti per tradurre gli importi del passato in valori del 2025','https://www.istat.it/wp-content/uploads/2026/07/Tavole30luglio2026.zip',IS)
for t,cap,tit in (('2.3',2,'popolazione, nati e morti'),('2.9',2,'espatriati e rimpatriati'),('2.13',2,'stranieri residenti ai censimenti'),('5.3',5,'pensioni e importi'),('10.5',10,'occupati e disoccupati'),('10.19',10,'retribuzioni contrattuali dei ministeri 1990-2010'),('10.20',10,'retribuzioni contrattuali di alcune categorie 1990-2010'),('10.21',10,'indici delle retribuzioni contrattuali 1955-2010'),('10.22',10,'conflitti di lavoro 1949-2009'),('12.17',12,'entrate, uscite e saldi delle amministrazioni pubbliche'),('12.19',12,'conti delle amministrazioni pubbliche in % del PIL'),('21.3',21,'prezzi medi di alcuni alimenti'),('21.7',21,'indice dei prezzi per le famiglie di operai e impiegati'),('21.8',21,"indice dei prezzi per l'intera collettività")):
    f(f'istat150-{t}','Istat',f"L'Italia in 150 anni. Sommario di statistiche storiche 1861-2010, tavola {t}: {tit}",f'https://www.istat.it/it/files//2019/03/cap_{cap}.pdf',IS)
A='https://ebiblio.istat.it/digibib/Annuario%20Statistico%20Italiano/'; EB=AP
for e,n in (('1944-48','RAV0040597ASI1944_48'),('1952','R315ASI1952'),('1953','R316ASI1953'),('1954','R317ASI1954'),('1955','RAV0040597ASI1955'),('1956','RAV0040597ASI1956'),('1957','RAV0040597ASI1957'),('1958','RAV0040597ASI1958'),('1959','RAV0040597ASI1959')):
    f(f'istat-asi-{e}','Istat',f'Annuario statistico italiano {e}, tavole sulle paghe',f'{A}{n}.pdf',EB)
f('istat-annuari-lavoro','Istat',"Annuario di statistiche del lavoro, edizioni 1959-1986. La cifra di un anno è nell'edizione dello stesso anno o in una di quelle subito dopo",'https://ebiblio.istat.it/digibib/Lavoro/',EB)
f('istat-sommario-1985-17.2','Istat','Sommario di statistiche storiche 1926-1985, tavola 17.2: retribuzioni lorde e nette','https://ebiblio.istat.it/digibib/Sommario%20Statistiche%20Storiche/FER0076937Sommario_statistiche_storiche_1926_1985.pdf',EB)
f('istat-trasferimenti-2008','Istat','Trasferimenti di residenza, anno 2008 (comunicato del 2 dicembre 2010), tabella 6','https://www.istat.it/it/files//2011/01/testointegrale20101202.pdf',IS)
for e,u in (('2015','https://www.istat.it/it/files//2015/12/C05.pdf'),('2020','https://www.istat.it/wp-content/uploads/2020/12/C05.pdf'),('2022','https://www.istat.it/storage/ASI/2022/capitoli/C05.pdf'),('2024','https://www.istat.it/storage/ASI/2024/capitoli/C05.pdf'),('2025','https://www.istat.it/storage/ASI/2025/capitoli/C05.pdf')):
    f(f'istat-asi-{e}','Istat',f'Annuario statistico italiano {e}, capitolo 5, '+('tavola 5.7: pensioni e importi' if e!='2025' else 'testo sulle pensioni del 2023'),u,IS)
f('istat-sdmx-155_318','Istat','Banca dati IstatData, flusso 155_318: indici delle retribuzioni contrattuali per contratto','https://esploradati.istat.it/databrowser/',IS)
f('istat-sdmx-149_327','Istat',"Banca dati IstatData, flusso 149_327: ore di lavoro all'anno previste dai contratti, 2005-2011",'https://esploradati.istat.it/databrowser/',IS)
f('istat-sdmx-167_747','Istat',"Banca dati IstatData, flusso 167_747: prezzi al consumo per l'intera collettività",'https://esploradati.istat.it/databrowser/',IS)
# Eurostat
for c,t in (('demo_gind','popolazione, nati e morti'),('migr_pop1ctz','popolazione per cittadinanza al 1° gennaio'),('migr_emi1ctz','emigrati per cittadinanza'),('migr_imm1ctz','immigrati per cittadinanza'),('gov_10dd_edpt1','deficit, debito e interessi'),('nama_10_gdp','PIL'),('gov_10a_taxag','tasse e contributi'),('lfsa_egan','occupati'),('une_rt_a','tasso di disoccupazione'),('earn_nt_net','paghe nette e trattenute')):
    f(f'eurostat-{c}','Eurostat',f'Banca dati Eurostat, tavola {c}: {t}',f'https://ec.europa.eu/eurostat/databrowser/view/{c}/default/table',EU)
# Altri enti
f('istat-pil-1861-2015',"Istat e Banca d'Italia",'Ricostruzione dei conti nazionali 1861-2015: PIL e crescita','https://seriestoriche.istat.it/api/v1/it/download/849/table','CC BY 3.0 IT')
f('bdi-debito',"Banca d'Italia",'Base dati statistica, tavola TCCE0200: debito delle amministrazioni pubbliche dal 1861','https://a2a.bancaditalia.it/infostat/dataservices/export/IT/CSV/DATA/CUBE/BANKITALIA/DIFF/TCCE0200','Uso permesso citando la fonte e segnalando le elaborazioni')
f('fmi-finanze-pubbliche','Fondo monetario internazionale','Public Finances in Modern History: entrate, uscite e interessi in % del PIL. Il deficit è uscite meno entrate','https://www.imf.org/external/datamapper/datasets/FPP','Uso permesso citando la fonte e senza alterare i dati. Per usi commerciali serve un permesso','sì, nella copia di Our World in Data')
f('bis-prezzi-case',"Banca dei regolamenti internazionali (BIS)","Residential property prices, serie Q:IT:N:628: prezzi delle abitazioni in Italia dal 1927. Fino al 1970 la BIS usa uno studio della Banca d'Italia, dal 1971 il suo indice storico, dal 1990 l'indice dei prezzi di tutte le abitazioni",'https://data.bis.org/topics/RPP',"Uso libero citando la BIS (https://data.bis.org/help/legal). Va scritto che la traduzione in italiano non è ufficiale")
G='https://www.agenziaentrate.gov.it/portale/documents/20143/'
for c,t,u in (('ri2013','Rapporto immobiliare 2013',G+'263314/Rapporto+immobiliare+2013_RI_2013_Quadro_generale_web_ret03062013.pdf/c88d730d-6294-5aa1-7b4d-52e2aef862dc'),('ri2016','Rapporto immobiliare 2016',G+'263212/rapporto+immobiliare+2016_RI_2016_QuadroGenerale_12052016.pdf/c9f4b956-1ea4-809b-72e4-fe819e76d383'),('ri2017','Rapporto immobiliare 2017',G+'263178/rapporto+immobiliare2017_RI_2017_QuadroGenerale_15052017.pdf/a5d10a1d-b106-4f0b-44d2-8010c5c40a13'),
  ('cs2018','Comunicato del 22 maggio 2018 sul Rapporto immobiliare residenziale',G+'232825/cs+22052018+Omi+sondaggio_060_Com.+st.+Rapporto+immobiliare+residenziale+22.5.2018/d22877fa-63a4-d7d3-c50f-9c0078bbc6d8'),('cs2019','Comunicato del 23 maggio 2019 sul Rapporto immobiliare residenziale',G+'232567/cs+23+maggio+2019+rapporto+res+OMI_041_Com.+st.+Rapporto+immobiliare+residenziale+23.05.2019/f3cd509d-8f3b-7cac-9fda-39d16555da55'),
  ('ri2021','Rapporto immobiliare residenziale 2021',G+'263076/RI2021_Residenziale_20210520_.pdf'),('ri2022','Rapporto immobiliare residenziale 2022','https://www.lavoripubblici.it/documenti2022/lvpb2/RI2022_Residenziale_20220519.pdf'),('ri2023','Rapporto immobiliare residenziale 2023',G+'263076/RI2023_Residenziale_20230518.pdf/'),('ri2024','Rapporto immobiliare residenziale 2024',G+'263076/RI2024_Residenziale_20240521.pdf/2ac96c07-26a6-6eeb-de79-c7d6428054f3'),
  ('ri2025','Rapporto immobiliare residenziale 2025','https://www.agenziaentrate.gov.it/portale/documents/d/guest/ri2025_residenziale20250520'),('ri2026','Rapporto immobiliare residenziale 2026',G+'263076/RI2026_Residenziale20260521.pdf/892125df-86a3-c21a-f8a1-86323f45ae93')):
    f(f'omi-{c}',"Agenzia delle Entrate, Osservatorio del mercato immobiliare",t,u,V,'solo nel riassunto di una ricerca' if c=='cs2018' else 'sì')
# Auto
DV='https://www.dannatavintage.com/'; B='https://www.byterfly.eu/islandora/object/librib:'; UN='https://archivio.unita.news/assets/'
f('bscb-italia','Best Selling Cars Blog','Auto più vendute in Italia, anno per anno (vale per la colonna "modello")','https://bestsellingcarsblog.com/2013/12/italy-1956-2011-historical-info-now-available/')
f('focus-fiat-600','Focus','Storia della Fiat 600: prezzo di lancio nel marzo 1955','https://www.focus.it/cultura/storia/storia-automobile-una-600-per-tutti')
f('dannatavintage-anni-60','Dannata Vintage','Che cosa si poteva scegliere nei primi anni 60: listini 1960','' + DV+'2025/11/29/italia-cosa-potevi-scegliere-nei-primi-anni-60/')
f('dannatavintage-listino-1966','Dannata Vintage','Listino Fiat dalla rivista Automondo del 30 novembre 1966',DV+'2022/03/06/fiat-850-spider/')
f('dannatavintage-listino-1969','Dannata Vintage','Listino Fiat del 1969',DV+'2024/04/13/128-familiare/')
f('dannatavintage-listino-1977','Dannata Vintage','Listino della Fiat 127 nel 1977, IVA compresa',DV+'2022/05/22/fiat-127-mascherata/')
f('unita-1959-10-27',"L'Unità",'27 ottobre 1959, pagina 7: i prezzi di 600 e 1100 non cambiano',UN+'main/1959/10/27/page_007.pdf')
f('unita-1970-11-10',"L'Unità",'10 novembre 1970, pagina 2: aumento medio dei listini Fiat del 3,5%',UN+'derived/1970/11/10/issue_full.pdf')
f('unita-1979-02-15',"L'Unità",'15 febbraio 1979, pagina 13: listino della Fiat 127',UN+'derived/1979/02/15/issue_full.pdf')
f('quattroruote-500','Quattroruote','Fiat 500, tre generazioni: listino della 500 D nel 1962','https://www.quattroruote.it/prove/premium/2026/reloaded_-_fiat_500_sul_pezzo_da_settant-anni.html')
f('quotidiano-fiat-500','Quotidiano Nazionale','Storia della Fiat 500: prezzo della 500 F nel 1965','https://motori.quotidiano.net/comefare/fiat-500-storia-automobile-iconica.htm')
f('motor1-fiat-500','Motor1',"L'auto che costa meno: 245 euro (475.000 lire) nel 1968",'https://it.motor1.com/news/264269/lauto-che-costa-meno-245-euro-nel-1968-7450-euro-oggi/',V,'solo nel riassunto di una ricerca')
f('automoto-fiat-127','Automoto.it','Storia della Fiat 127: prezzi di 127 e 128 nel 1971','https://www.automoto.it/news/epoca-fiat-127.html')
f('aci-fiat-128','ACI','Rivista L\'Automobile, dicembre 2012: storia Fiat, prezzo della 128','https://www.aci.it/uploads/tx_edicolaaci/ACI12_28-33_Storia_Fiat_C.pdf')
f('fiat-bilancio-1975','Fiat (archivio Byterfly)','Bilancio 1975, pagina 15: listini in Italia +23,5% tra dicembre 1974 e dicembre 1975',B+'945449')
f('fiat-auto-1980','Fiat Auto (archivio Byterfly)','Bilancio 1980: listini in Italia +11,5%',B+'951926')
f('fiat-auto-1981','Fiat Auto (archivio Byterfly)','Bilancio 1981: listini in Italia +13,7% in media d\'anno',B+'951987')
f('fiat-auto-1982','Fiat Auto (archivio Byterfly)','Bilancio 1982: listini in Italia +14%',B+'953167')
f('autoblog-listini','Autoblog','Listini di 30, 20 e 10 anni fa: Fiat 127 nel 1979, Uno nel 1989, Punto nel 1999','https://www.autoblog.it/post/23079/listini-prezzi-sono-piu-care-le-auto-di-oggi-o-quelle-di-ieri')
f('diario-fiat-uno','Il Diario','Prezzo della Fiat Uno 45 nel 1983','https://www.ildiarioonline.it/2024/09/09/la-fiat-ricomincia-da-uno/')
f('automoto-catalogo','Automoto.it','Catalogo Fiat: ultimo listino e periodo di vendita di ogni versione','https://www.automoto.it/catalogo/fiat')
f('neifatti-fiat-punto','Nei Fatti','Trent\'anni della Punto: prezzo di lancio nel novembre 1993','https://www.neifatti.it/2023/08/29/punto-compie-30-anni-segreti-successo-ultima-utilitaria/')
f('alvolante-panda-2012','alVolante','Listino della nuova Fiat Panda, dicembre 2011','https://www.alvolante.it/news/prezzi_nuova_fiat_panda-576821044')
f('fiat-listino-panda-2017','Fiat','Listino ufficiale della Panda, 7 giugno 2017','https://motori-immagini.quotidiano.net/wp-content/uploads/2017/06/Fiat-Panda-listino-e-prezzo-di-tutte-le-versioni.pdf')
f('automoto-panda-2020','Automoto.it','Prezzo della Panda nel giugno 2020','https://www.automoto.it/promozioni/la-fiat-panda-2020-con-sconto-32-e-non-si-paga-fino-a-gennaio-2021-promo-da-post-covid.html')
# Governi
f('wikipedia-governi','Wikipedia','Governi italiani per durata: date di giuramento','https://it.wikipedia.org/wiki/Governi_italiani_per_durata','CC BY-SA 4.0')
f('governo-it','Presidenza del Consiglio dei ministri','I Governi dal 1943 ad oggi (usato per controllare le date)','https://www.governo.it/it/i-governi-dal-1943-ad-oggi/191','CC BY 3.0')

LAV={'operaio-metalmeccanico':('Operaio metalmeccanico','operaio qualificato metalmeccanico'),'impiegato-industria':("Impiegato dell'industria","impiegato d'ordine dell'industria metalmeccanica"),'commesso':('Commesso','commesso di un negozio di alimentari'),'conducente-tram':('Conducente di tram','conducente di tram e autobus'),'impiegato-ministeri':('Impiegato dei ministeri','impiegato dei ministeri'),'funzionario-ministeri':('Funzionario dei ministeri','funzionario dei ministeri')}
N=collections.OrderedDict()
N['casa-prezzo-al-metro']=('Prezzo delle case',"Potere d'acquisto","Quanto costa in media un metro quadrato di un'abitazione venduta in Italia. Moltiplicato per 90 dà la casa, per 30 il monolocale.")
N['auto-piu-venduta']=('Auto più venduta',"Potere d'acquisto",'Il modello di auto nuova più venduto in Italia e il prezzo di listino della sua versione base.')
for k,(n,d) in LAV.items():
    N[f'paga-{k}-lorda']=(f'Paga lorda: {n.lower()}',"Potere d'acquisto",f'Paga mensile di un {d} secondo il contratto nazionale, prima di contributi e imposte. È la paga di un anno divisa per 13, senza straordinari e premi.')
    N[f'paga-{k}-netta']=(f'Paga netta: {n.lower()}',"Potere d'acquisto",'La stessa paga dopo contributi e imposte, per chi non ha familiari a carico.')
for k,(n,d) in LAV.items(): N[f'ore-{k}']=(f'Ore di lavoro: {n.lower()}',"Potere d'acquisto","Ore di lavoro all'anno previste dal contratto, tolte ferie, festività e permessi. Servono a calcolare i minuti di lavoro.")
N['valore-della-moneta']=('Valore della moneta','Prezzi',"Per quanto moltiplicare un importo di quell'anno per riportarlo al valore del 2025. Un importo in lire va poi diviso per 1936,27 per averlo in euro.")
N['inflazione']=('Inflazione','Prezzi',"Di quanto sono cambiati in media i prezzi al consumo rispetto all'anno prima.")
for k,n,d in (('pane','Pane','un chilo di pane'),('pasta','Pasta','un chilo di pasta'),('latte','Latte','un litro di latte'),('carne','Carne','un chilo di carne bovina'),('olio','Olio','un litro di olio di oliva'),('zucchero','Zucchero','un chilo di zucchero'),('caffe','Caffè','un chilo di caffè tostato')): N[f'prezzo-{k}']=(n,'Prezzi',f'Prezzo medio in Italia di {d}.')
N['debito-pubblico']=('Debito pubblico','Conti dello Stato','Quanto devono Stato, regioni, comuni ed enti pubblici, in rapporto a ciò che il Paese produce in un anno (il PIL).')
N['debito-pubblico-importo']=('Debito pubblico, importo','Conti dello Stato',"Il debito pubblico a fine anno, nella moneta dell'epoca.")
N['deficit']=('Deficit','Conti dello Stato',"Di quanto le spese pubbliche superano le entrate nell'anno, in rapporto al PIL. Fino al 1967 riguarda solo lo Stato centrale, poi tutte le amministrazioni pubbliche.")
N['interessi-sul-debito']=('Interessi sul debito','Conti dello Stato',"Quanto si paga di interessi sul debito pubblico nell'anno, in rapporto al PIL. Fino al 1967 riguarda solo lo Stato centrale, poi tutte le amministrazioni pubbliche.")
N['pressione-fiscale']=('Tasse e contributi','Conti dello Stato','Il totale di imposte e contributi sociali, in rapporto al PIL.')
N['pil']=('PIL','Conti dello Stato',"Il valore dei beni e dei servizi prodotti in Italia nell'anno, ai prezzi di quell'anno.")
N['crescita-pil']=('Crescita del PIL','Conti dello Stato',"Di quanto è cambiata la produzione del Paese rispetto all'anno prima, tolto l'effetto dei prezzi.")
N['occupati']=('Occupati','Lavoro','Quante persone lavorano.')
N['disoccupati']=('Disoccupati','Lavoro','Quante persone cercano lavoro senza trovarlo, ogni 100 che lavorano o cercano lavoro.')
N['scioperi']=('Scioperi','Lavoro',"Ore di lavoro non svolte nell'anno per scioperi.")
N['residenti']=('Residenti','Popolazione','Quante persone risiedono in Italia al 1° gennaio.')
N['nati']=('Nati','Popolazione',"Quanti bambini sono nati nell'anno."); N['morti']=('Morti','Popolazione',"Quante persone sono morte nell'anno.")
N['emigrati']=('Italiani partiti','Popolazione',"Quanti italiani si sono trasferiti all'estero nell'anno."); N['rimpatriati']=('Italiani tornati','Popolazione',"Quanti italiani sono tornati a vivere in Italia nell'anno.")
N['stranieri-residenti']=('Stranieri residenti','Immigrazione','Quante persone con cittadinanza straniera risiedono in Italia.')
N['pensioni-numero']=('Pensioni pagate','Pensioni','Quante pensioni sono pagate a fine anno. Una persona può riceverne più di una.')
N['pensione-media']=('Pensione media','Pensioni',"Importo medio di una pensione in un anno, prima delle imposte.")

T={os.path.basename(p)[:-4]:list(csv.DictReader(open(p,encoding='utf-8'))) for p in sorted(glob.glob(f'{DATI}/*.csv')) if os.path.basename(p)[:-4] not in('governi','serie','fonti','cambi-di-definizione') and not os.path.basename(p).startswith('mestieri')}
assert set(T)==set(N),(set(T)^set(N))
usate=collections.Counter(c for R in T.values() for r in R if r['fonte'] for c in r['fonte'].split(';'))
print('codici usati ma non spiegati:',sorted(set(usate)-set(F))); print('fonti non usate nelle tabelle annuali:',sorted(set(F)-set(usate)))
with open(f'{DATI}/fonti.csv','w',newline='',encoding='utf-8') as h:
    w=csv.writer(h,lineterminator='\n'); w.writerow(['codice','ente','titolo','url','condizioni_d_uso','pagina_letta']); [w.writerow([c,*F[c]]) for c in F]
with open(f'{DATI}/serie.csv','w',newline='',encoding='utf-8') as h:
    w=csv.writer(h,lineterminator='\n'); w.writerow(['serie','nome','campo','che_cosa_misura','primo_anno','ultimo_anno','dati','stime','non_disponibili'])
    for s,(n,c,d) in N.items():
        R=T[s]; a=[int(r['anno']) for r in R if r['valore']]; e=collections.Counter(r['etichetta'] for r in R); w.writerow([s,n,c,d,min(a),max(a),e['dato'],e['stima'],e['non disponibile']])
C=[]
def c(serie,anno,nota):
    for s in serie.split():
        assert s in T,s; C.append((s,anno,nota))
c('casa-prezzo-al-metro',1966,"Fino al 1965 l'indice dei prezzi è stimato dai costi di costruzione; dal 1966 dai prezzi delle case")
c('casa-prezzo-al-metro',1971,"Fino al 1970 l'indice BIS usa uno studio della Banca d'Italia; dal 1971 usa l'indice storico della Banca d'Italia")
c('casa-prezzo-al-metro',1990,"Dal 1990 l'indice BIS usa i prezzi di tutte le abitazioni, nuove ed esistenti")
c('casa-prezzo-al-metro',2012,"Fino al 2011 stima con l'indice BIS dei prezzi delle case; dal 2012 valore medio delle case vendute, Agenzia delle Entrate")
c('inflazione',1955,"Fino al 1954 prezzi per le famiglie di operai e impiegati; dal 1955 prezzi per l'intera collettività")
c('prezzo-pane prezzo-pasta',1950,'Fino al 1949 media tra prezzo di tessera e prezzo libero; dal 1950 solo prezzo libero')
c('prezzo-olio prezzo-zucchero',1951,'Fino al 1950 media tra prezzo di tessera e prezzo libero; dal 1951 solo prezzo libero')
c('prezzo-pane prezzo-pasta prezzo-latte prezzo-carne prezzo-olio prezzo-zucchero prezzo-caffe',2011,"Fino al 2010 prezzo medio rilevato; dal 2011 prezzo del 2010 aggiornato con l'indice Istat del prodotto")
c('deficit interessi-sul-debito',1968,'Fino al 1967 solo lo Stato centrale; dal 1968 tutte le amministrazioni pubbliche, compresi gli enti locali')
c('deficit',1980,'Cambia la fonte: per il 1980 la serie precedente dava 7 invece di 6,8')
c('interessi-sul-debito',1980,'Cambia la fonte: per il 1980 la serie precedente dava 4,4 invece di 4,3')
c('debito-pubblico',1995,'Cambia la fonte: per il 1995 la serie precedente dava 119,8 invece di 119,1')
c('deficit',1995,'Cambia la fonte: per il 1995 la serie precedente dava 7,1 invece di 7,2')
c('pil',1995,'Cambia la fonte: per il 1995 la serie precedente dava una cifra più bassa dello 0,6%')
c('pressione-fiscale',1995,'Cambia la fonte: per il 1995 la serie precedente dava 41,2 invece di 40,2')
c('occupati disoccupati',1977,'Dal 1959 al 1976 dati ricostruiti da Istat; dal 1977 dati rilevati')
c('occupati disoccupati',1993,'Fino al 1992 sono compresi i quattordicenni; dal 1993 si parte da 15 anni')
c('occupati',2004,'Dal 2004 serie ricostruita con le definizioni attuali')
c('disoccupati',2004,'Dal 2004 i disoccupati sono le persone di 15-74 anni')
c('disoccupati',2009,'Dal 2009 serie ricostruita con la definizione europea attuale')
c('scioperi',1975,'Dal 1975 sono esclusi gli scioperi estranei al rapporto di lavoro')
c('stranieri-residenti',1998,'Fino al 1991 stranieri contati dal censimento di ottobre; dal 1998 residenti al 1° gennaio')
c('stranieri-residenti',2001,'Nel 2001 stranieri contati dal censimento di ottobre; negli anni vicini residenti al 1° gennaio')
c('stranieri-residenti',2002,'Nel 2001 stranieri contati dal censimento di ottobre; dal 2002 residenti al 1° gennaio')
c('pensioni-numero pensione-media',1975,'Fino al 1974 dati dei principali enti che pagano le pensioni; dal 1975 indagine Istat')
c('pensioni-numero pensione-media',1997,"Fino al 1996 indagine Istat; dal 1997 archivio Inps dei pensionati")
c('emigrati rimpatriati',2011,'Fino al 2008 dati Istat; dal 2011 dati Eurostat sui cittadini italiani')
priv='paga-operaio-metalmeccanico-lorda paga-impiegato-industria-lorda paga-commesso-lorda paga-conducente-tram-lorda'; mini='paga-impiegato-ministeri-lorda paga-funzionario-ministeri-lorda'
net=lambda s: s.replace('-lorda','-netta')
c(priv+' '+net(priv),1990,'Fino al 1985 e dal 1990 le tavole Istat usano categorie diverse: il livello non è confrontabile con precisione')
c(mini+' '+net(mini),1990,'Fino al 1984 e dal 1990 le tavole Istat usano categorie diverse: il livello non è confrontabile con precisione')
c(priv+' '+mini+' '+net(priv+' '+mini),2011,"Dal 2011 la paga del 2010 è aggiornata con l'indice Istat del contratto")
c(net(priv+' '+mini),2000,'Dal 2000 le trattenute sono quelle calcolate da Eurostat')
c('ore-operaio-metalmeccanico ore-impiegato-industria',1967,"Fino al 1966 giornate lavorate per 8 ore; dal 1967 orario settimanale del contratto")
c('ore-operaio-metalmeccanico ore-impiegato-industria',2005,"Fino al 2004 ore calcolate; dal 2005 ore pubblicate da Istat per contratto")
for s in ('lorda','netta'):
    c(f'paga-funzionario-ministeri-{s}',1956,'Da luglio 1956 la qualifica di partenza passa da vicesegretario a consigliere')
    c(f'paga-impiegato-ministeri-{s}',1970,'Da luglio 1970 la qualifica passa da applicato a coadiutore')
    c(f'paga-operaio-metalmeccanico-{s} paga-impiegato-industria-{s}',1975,'Dal contratto del 1973 operai e impiegati hanno le stesse categorie: dal 1975 al 1985 le due paghe coincidono')
    c(f'paga-impiegato-industria-{s}',1954,'Fino al 1953 paga di Milano; dal 1954 paga di Torino')
    c(f'paga-operaio-metalmeccanico-{s} paga-impiegato-industria-{s}',1973,'Fino al 1972 paga di Torino; dal 1973 paga uguale in tutta Italia')
    c(f'paga-commesso-{s}',1976,'Fino al 1975 paga di Roma; dal 1976 paga uguale in tutta Italia')
    c(f'paga-conducente-tram-{s}',1986,'Fino al 1985 paga di Roma')
C.sort(key=lambda x:(x[0],x[1]))
with open(f'{DATI}/cambi-di-definizione.csv','w',newline='',encoding='utf-8') as h:
    w=csv.writer(h,lineterminator='\n'); w.writerow(['serie','anno','che_cosa_cambia']); w.writerows(C)
print(len(N),'serie;',len(F),'fonti;',len(C),'cambi di definizione')
