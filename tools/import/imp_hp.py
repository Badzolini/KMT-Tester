import json
from common import *
d=json.load(open('SzaZo-Halycomp_keyboard_tester/templates/hp_elitebook_840_g5_g6_hu.json'))
M={'ESC':'Escape','GRAVE':'Backquote','MINUS':'Minus','EQUAL':'Equal','BACKSPACE':'Backspace','HOME':'Home','END':'End','PAGEUP':'PageUp','PAGEDOWN':'PageDown','TAB':'Tab','LEFTBRACE':'BracketLeft','RIGHTBRACE':'BracketRight','ENTER':'Enter','CAPSLOCK':'CapsLock','SEMICOLON':'Semicolon','APOSTROPHE':'Quote','BACKSLASH':'Backslash','LEFTSHIFT':'ShiftLeft','RIGHTSHIFT':'ShiftRight','102ND':'IntlBackslash','COMMA':'Comma','DOT':'Period','SLASH':'Slash','LEFTCTRL':'ControlLeft','RIGHTCTRL':'ControlRight','LEFTMETA':'MetaLeft','LEFTALT':'AltLeft','RIGHTALT':'AltRight','SPACE':'Space','UP':'ArrowUp','DOWN':'ArrowDown','LEFT':'ArrowLeft','RIGHT':'ArrowRight','DELETE':'Delete','PICKUP_PHONE':'PickupPhone','HANGUP_PHONE':'HangupPhone','COMPOSE':'ContextMenu','FN':'Fn'}
for i in range(1,13): M[f'F{i}']=f'F{i}'
for i in range(10): M[str(i)]=f'Digit{i}'
if __name__=='__main__':
    for r in d['rows']: print([((k.get('codes') or ['-'])[0],k.get('w',1),*[(a,k[a]) for a in k if a not in('label','codes','w','name','combo','accept_scan','mode_probe','silent_in_action_mode')]) if 'label' in k or 'codes' in k else k for k in r])
