from comune import *
B={}
B['cibo1']=tav(21,(20,21,22),8); B['cibo2']=tav(21,(23,24,25),8)
B['pop']=tav(2,(28,29),12); B['emi']=tav(2,(38,39,40),10)
p=tav(2,(52,),8,ANNI); B['stran']={}
B['stran']=tav(2,(54,),7)
B['pens']=tav(5,(13,),12); B['lav']=tav(10,(26,),12); B['scio']=tav(10,(70,),9); B['tasse']=tav(12,(40,),9)
for k,v in B.items(): 
    a=sorted(v); buchi=[x for x in range(a[0],a[-1]+1) if x not in v]
    print(f'{k:6s} {a[0]}-{a[-1]} righe {len(a)} buchi {buchi[:14]}{"..." if len(buchi)>14 else ""}')
json.dump(B,open(f'{QUI}/base2.json','w'))
