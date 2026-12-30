# Slova za svaki jezik iz xkeyboard-config, preko libxkbcommon
import ctypes as C,json,unicodedata,os,re
X=C.CDLL('libxkbcommon.so.0'); V=C.c_void_p
class RN(C.Structure): _fields_=[(n,C.c_char_p) for n in('rules','model','layout','variant','options')]
X.xkb_context_new.restype=V; X.xkb_keymap_new_from_names.restype=V; X.xkb_keymap_new_from_names.argtypes=[V,C.POINTER(RN),C.c_int]
X.xkb_keymap_key_get_syms_by_level.argtypes=[V,C.c_uint32,C.c_uint32,C.c_uint32,C.POINTER(C.POINTER(C.c_uint32))]
X.xkb_keysym_to_utf32.argtypes=[C.c_uint32]; X.xkb_keysym_to_utf32.restype=C.c_uint32; X.xkb_keysym_get_name.argtypes=[C.c_uint32,C.c_char_p,C.c_size_t]
X.xkb_keymap_key_by_name.argtypes=[V,C.c_char_p]; X.xkb_keymap_key_by_name.restype=C.c_uint32
ctx=X.xkb_context_new(0)
from common import R
CODES={}
for i,c in enumerate(R['n']): CODES[c]='TLDE' if i==0 else f'AE{i:02d}'
for r,p in(('q','AD'),('a','AC'),('z','AB')):
    for i,c in enumerate(R[r]): CODES[c]=f'{p}{i+1:02d}'
CODES.update(Backslash='BKSL',IntlBackslash='LSGT',IntlRo='AB11',IntlYen='AE13')
DEAD={'dead_grave':'`','dead_acute':'´','dead_circumflex':'^','dead_tilde':'~','dead_macron':'¯','dead_breve':'˘','dead_abovedot':'˙','dead_diaeresis':'¨','dead_abovering':'°','dead_doubleacute':'˝','dead_caron':'ˇ','dead_cedilla':'¸','dead_ogonek':'˛','dead_iota':'ͺ','dead_stroke':'/','dead_belowdot':'.','dead_hook':'̉','dead_horn':'̛','dead_currency':'¤','dead_greek':'µ','dead_perispomeni':'῀','dead_abovecomma':'᾿','dead_abovereversedcomma':'῾','dead_lowline':'_'}
def sym(km,k,l):
    p=C.POINTER(C.c_uint32)(); n=X.xkb_keymap_key_get_syms_by_level(km,k,0,l,C.byref(p))
    if n<1: return ''
    b=C.create_string_buffer(64); X.xkb_keysym_get_name(p[0],b,64); nm=b.value.decode()
    if nm in DEAD: return DEAD[nm].strip() or ''
    u=X.xkb_keysym_to_utf32(p[0]); ch=chr(u) if u>32 else ''
    if ch and unicodedata.combining(ch): ch='◌'+ch
    return ch
def get(layout,variant=''):
    km=X.xkb_keymap_new_from_names(ctx,RN(b'evdev',b'pc105',layout.encode(),variant.encode(),b''),0)
    if not km: return None
    o={}
    for c,n in CODES.items():
        k=X.xkb_keymap_key_by_name(km,n.encode())
        if k==0xffffffff: continue
        a,b=sym(km,k,0),sym(km,k,1)
        if not a and not b: continue
        o[c]=[a,b]
    return o
if __name__=='__main__':
    for l in('de','rs','ru','fr','jp','ara'): print(l,{k:v for k,v in list(get(l).items())[:20]})
