# Conti dello Stato fino al 1994, dalle fonti originali
import io,zipfile,openpyxl
from comune import *
DEBITO='FPI_FP.M.IT.S13.MGD.SBI3.101.112.FAV.EUR.EDP'   # debito lordo delle amministrazioni pubbliche
def pil():
    """Istat e Banca d'Italia: {anno:(PIL in milioni di euro, crescita reale in %)}"""
    r=openpyxl.load_workbook(f'{S}/conti/PIL_1861_2015.xlsx',read_only=True,data_only=True).worksheets[0].iter_rows(values_only=True)
    return {int(x[0]):(x[1],x[4]) for x in r if x and re.fullmatch(r'\d{4}',str(x[0]))}
def debito():
    """Banca d'Italia, tavola TCCE0200: {anno:debito a fine anno in milioni di euro}"""
    z=zipfile.ZipFile(f'{S}/conti/TCCE0200.zip'); q=list(csv.reader(io.TextIOWrapper(z.open(z.infolist()[0]),encoding='utf-8-sig'),delimiter=';')); k=q[0].index(DEBITO)
    return {int(x[0][:4]):float(x[k].replace('.','').replace(',','.')) for x in q[1:] if x[0].endswith('/12/31') and x[k]}
def fmi():
    """Fondo monetario: {anno:(copertura, saldo, interessi)}, in % del PIL"""
    return {int(x['anno']):(x['copertura'],float(x['entrate'])-float(x['uscite']),float(x['interessi'])) for x in csv.DictReader(open(f'{S}/conti/fmi_1946_1994.csv',encoding='utf-8'))}
PIL,DEB,FMI=pil(),debito(),fmi()
USCITE,SALDI=tav(12,[37],8),tav(12,[38],8)   # Istat, L'Italia in 150 anni, tavola 12.17: dal 1980, milioni di euro
def misto(istat,colonna,k): return {a:FMI[a][k] if a<1980 else 100*istat[a][colonna]/PIL[a][0] for a in {*FMI,*istat}}
# B PIL, N crescita, C debito, D debito in % del PIL, E saldo in % del PIL, I interessi in % del PIL
O={'B':{a:v[0] for a,v in PIL.items()},'N':{a:v[1] for a,v in PIL.items() if isinstance(v[1],float)},'C':DEB,'D':{a:100*DEB[a]/PIL[a][0] for a in PIL if a in DEB},'E':misto(SALDI,6,1),'I':misto(USCITE,5,2)}
def fonte(cod,a):
    """(codici delle fonti, nota) di una cifra fino al 1994"""
    p='istat-pil-1861-2015'
    if cod in 'BN': return p,''
    if cod=='C': return 'bdi-debito',''
    if cod=='D': return f'bdi-debito;{p}','Debito a fine anno diviso per il PIL'
    if a<1980: return 'fmi-finanze-pubbliche','Solo lo Stato centrale, senza gli enti locali' if FMI[a][0]=='stato' else ''
    return f'istat150-12.17;{p}','Importo della tavola 12.17 diviso per il PIL'
