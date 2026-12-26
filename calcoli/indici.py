from comune import *
from annuari import *
T=open(f'{S}/istat150/c10/c.txt').read(); BL=re.split(r'(?==== PAGINA \d+)',T)
def tab(p,n):
    b=next(x for x in BL if x.startswith(f'=== PAGINA {p} ')); r={}
    for l in b.split('\n'):
        m=re.match(r'\s*((?:19|20)\d\d)\s+(.*)',l)
        if not m: continue
        k=re.findall(r'\d[\d.]*,\d+|\d{1,3}(?:\.\d{3})+|…\.|\.\.\.\.|…',m.group(2)); 
        if len(k)>=n-1: r[int(m.group(1))]=[None if '…' in x or x=='....' else float(x.replace('.','').replace(',','.')) for x in k]
    print('pagina',p,'righe',len(r),min(r),max(r),'colonne',{len(v) for v in r.values()},'righe con numero diverso',[a for a,v in r.items() if len(v)!=n][:8]); return r
op,im,tt,me=tab(66,13),tab(67,13),tab(68,13),tab(65,5)
json.dump({'op':op,'im':im,'tot':tt,'me':me},open('indici.json','w'))
if __name__=='__main__':
    print('indice 1981-1990: metalm. operai',[op[a][4] for a in range(1981,1991)]); print('  metalm. impiegati',[im[a][4] for a in range(1981,1991)]); print('  commercio operai',[op[a][9] for a in range(1981,1991)]); print('  commercio impiegati',[im[a][9] for a in range(1981,1991)]); print('  trasporti operai',[op[a][10] for a in range(1981,1991)]); print('  trasporti impiegati',[im[a][10] for a in range(1981,1991)])
    print('impiegati metalm. prima del 1982',{a:im[a][4] for a in sorted(im) if a<1982 and im[a][4]}); print('impiegati industria',{a:im[a][0] for a in sorted(im) if a in (1973,1974,1976,1978,1980,1981,1982,1990)})
    f=lambda n,a:TUTTI[n][a][3]*12
    for n,c,ix in (('operaio',3,op),('commesso-genere',0,op),('commesso-alimentari',0,op),('tram',1,op)):
        j={'operaio':4,'commesso-genere':9,'commesso-alimentari':9,'tram':10}[n]; print(f'{n:20s} 1984 {f(n,1984):.0f} -> 1990 {me[1990][c]*L:.0f}: x{me[1990][c]*L/f(n,1984):.3f}; indice operai x{ix[1990][j]/ix[1984][j]:.3f}, impiegati x{im[1990][j]/im[1984][j]:.3f}')
    y=TUTTI['impiegato'][1973][3]*12; print(f'impiegato 1973 {y} -> 1990 {me[1990][4]*L:.0f}: x{me[1990][4]*L/y:.3f}; indice x{im[1990][4]/im[1973][4] if im[1973][4] else 0:.3f}; industria impiegati x{im[1990][0]/im[1973][0]:.3f}')
