import glob,re
from common import *; from imp_rest import ron
NP={**{f'Digit{i}':f'Numpad{i}' for i in range(10)},'Slash':'NumpadDivide','Minus':'NumpadSubtract','Delete':'NumpadDecimal','Enter':'NumpadEnter'}
def clean(f):
    import imp_rest
    s=open(f).read()
    k,u=ron(f)
    # delovi istog tastera (Return3_1, 3_2...) se spajaju
    raw=[c for c,n in re.findall(r'\((\w+),\s*"([a-z_0-9]+)"\)',re.sub(r'//.*','',s[s.index('key_rows'):])) ]
    return k,raw
