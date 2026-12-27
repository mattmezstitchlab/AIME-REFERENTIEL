from pathlib import Path
import json,itertools,xml.etree.ElementTree as ET
root=Path(__file__).resolve().parent
def read(name):return json.loads((root/'registres'/(name+'.json')).read_text(encoding='utf8'))
for key,n in [('interface',140),('pictos',58),('radiaux',24),('dessins',81)]:
 files=list((root/key).glob('*.svg'))
 print(key,len(files))
 assert len(files)==n
 for file in files: ET.parse(file)
ops={x['id']:x for x in read('operations')}
b=read('bilan')
allc=read('combinaisons')
idx={c['id']:c for c in allc}
assert len(allc)==len(idx)==2257
for c in allc:
 assert len(c['steps'])==len(c['dependencies'])<=8
 for i,(step,deps) in enumerate(zip(c['steps'],c['dependencies']),1):
  assert ops[step]['status']!='a_connecter' and all(0<d<i for d in deps)
goals=[k for k in b['goals'] if ops[k]['status']!='a_connecter']
expected={frozenset(s) for i in range(1,7) for s in itertools.combinations(goals,i) if i<6 or 'atelier.cout' not in s or 'atelier.matieres' in s}
assert {frozenset(c['goals']) for c in allc}==expected
profiles=list((root/'modeles').glob('*.json'))
assert len(profiles)==13
for f in profiles:
 p=json.loads(f.read_text(encoding='utf8'))
 assert idx[p['formule']['id']]==p['formule']
 assert (root/'briefs'/(p['id']+'.md')).exists()
 for k in p['instruments']:assert (root/'pictos'/('instrument-'+k+'.svg')).exists()
 for k in p['radiaux']:assert (root/'radiaux'/(k+'.svg')).exists()
print('OK • 13 profils • 2 257 compositions')
