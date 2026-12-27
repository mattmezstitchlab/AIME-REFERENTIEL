"""Contrôle et recherche locale, sans dépendance réseau."""
import json
import sys
import unicodedata
from pathlib import Path

base = Path(__file__).resolve().parent

def normalise(value):
    return ''.join(c for c in unicodedata.normalize('NFD', value.casefold())
                   if not unicodedata.combining(c))

def lire():
    ids, fichiers = set(), set()
    for prive in (False, True):
        chemin = base / ('prive/catalogue.json' if prive else 'catalogue.json')
        if prive and not chemin.exists():
            continue
        for f in json.loads(chemin.read_text(encoding='utf8')):
            ident = f['id']
            cle = 'drive_file_id' if prive else 'fichier'
            cible = f[cle]
            if not ident or ident in ids or not cible or cible in fichiers:
                raise ValueError(f'Identifiant ou source en double ou vide pour {ident}')
            if not prive and ('drive_file_id' in f or not (base.parent / cible).is_file()):
                raise ValueError(f'Référence publique incorrecte pour {ident}')
            if prive and cible == 'REMPLACER_PAR_ID_DRIVE':
                raise ValueError('Remplacer la valeur d’exemple dans le catalogue privé')
            if (not f['titre'] or not f['droits'] or not isinstance(f['univers'],list)
                or f['version'] < 1 or f['statut'] not in ('valide','a_verifier','archive')
                or f['type'] not in ('image','video','audio','animation','3d','document')):
                raise ValueError(f'Fiche incorrecte pour {ident}')
            ids.add(ident)
            fichiers.add(cible)
            yield f

if __name__ == '__main__':
    fiches = list(lire())
    mots = normalise(' '.join(sys.argv[1:])).split()
    if mots:
        for f in fiches:
            texte = normalise(' '.join([f['id'], f['titre'], f['type'], *f['univers']]))
            if all(m in texte for m in mots):
                print(f['id'], f['titre'], f['statut'], f['droits'], f.get('fichier','Drive privé'), sep=' · ')
    print(len(fiches), 'fiches contrôlées')
