# Ore di lavoro all'anno previste dai contratti, tolte ferie, festività e permessi
import datetime as D
from comune import *
from paghe_dati import GIORNI_PUB
from annuari import ORE_SETT,FERIE
exec(open('parte5.py').read()[open('parte5.py').read().index('def pasqua(y):'):open('parte5.py').read().index('# indici dei contratti Istat')])
LAV='istat-annuari-lavoro'; SD='istat-sdmx-149_327'
# impiegati, "meccanica generale": annuario 1973 tav. 104 parte B, annuario 1977 tav. 109 parte B
IMP_ORE={1968:44.0,1969:44.0,1970:43.0,1971:42.0,1972:40.9,1973:40.0,1974:40.0,1975:40.0,1976:40.0}; IMP_FERIE={1968:15,1969:15,1970:15,1971:15,1972:15,1973:18,1974:24,1975:24,1976:24}
OP_ORE={**ORE_SETT,1976:40.0}; OP_FERIE={**FERIE,1976:24}
def recenti(h):
    r={a:(testo(h,0),'ore',"dato",SD,'') for a in range(2005,2012)}
    r.update({a:(testo(h,0),'ore','stima',SD,"Ore del 2011, le ultime pubblicate per contratto") for a in range(2012,2026)}); return r
def industria(ore,ferie,imp):
    g={}
    for a in range(1947,1967):
        n=GIORNI_PUB.get(a) or giorni(a); f=('istat-asi-1954' if a<=1953 else f'istat-asi-{a+1}') if a<=1958 else LAV
        no=f"{n} giornate lavorate{'' if a in GIORNI_PUB else ' calcolate dal calendario'}, 8 ore al giorno"+("; orario degli operai dello stesso contratto" if imp else '')
        g[a]=(n*8,f,no)
    if 1967 not in ore: ore={**ore,1967:44.0}; ferie={**ferie,1967:15}
    for a in range(1967,1977): g[a]=(giorni(a,ferie=ferie[a])*ore[a]/6,LAV,f"{str(ore[a]).replace('.',',').replace(',0','')} ore a settimana, tolti {ferie[a]} giorni di ferie e le festività"+('; orario del 1968' if imp and a==1967 else ''))
    for a in range(1977,2005): g[a]=(g[1976][0]+(1724-g[1976][0])*(a-1976)/(2005-1976),SD,'Valore intermedio tra il 1976 e il 2005')
    r={a:(testo(v,0),'ore','stima',f,n) for a,(v,f,n) in g.items()}; r.update(recenti(1724)); return r
scrivi('ore-operaio-metalmeccanico',industria(OP_ORE,OP_FERIE,False)); scrivi('ore-impiegato-industria',industria(IMP_ORE,IMP_FERIE,True))
for n,h in (('commesso',1712),('conducente-tram',1751),('impiegato-ministeri',1555),('funzionario-ministeri',1555)): scrivi(f'ore-{n}',recenti(h))
