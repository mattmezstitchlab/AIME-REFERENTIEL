# Médiathèque AIME®

Le [catalogue](catalogue.json) référence les dessins de l’Atlas. Il ne contient aucun lien Drive personnel. Les pictogrammes et les radiaux restent dans leurs [registres](../registres/) pour éviter un deuxième classement.

## Ajouter une vidéo ou une image

1. Dans Google Drive, classer les originaux par projet puis par type, par exemple AIME / Mariage / Vidéos. Garder les accès restreints aux personnes habilitées.
2. Sur un ordinateur, créer le dossier local `mediatheque/prive` puis le fichier `catalogue.json` à l’intérieur. Commencer par un tableau vide `[]`. Ce dossier est exclu de Git. Conserver une sauvegarde privée indépendante.
3. Ajouter une fiche par fichier selon l’exemple fictif. L’identifiant Drive est la partie située entre `/d/` et `/view` dans un lien de fichier standard. Ne jamais coller de jeton d’accès.
4. Lancer `python3 mediatheque/catalogue.py mariage` depuis la racine pour vérifier et rechercher dans les deux catalogues. Sans argument, la commande valide les fiches et affiche le nombre de ressources.

```json
[
  {
    "id": "AIME-VID-0001",
    "titre": "Arrivée des invités",
    "type": "video",
    "univers": ["mariage"],
    "drive_file_id": "REMPLACER_PAR_ID_DRIVE",
    "version": 1,
    "statut": "a_verifier",
    "droits": "a_verifier"
  }
]
```

Utiliser image, video, audio, animation, 3d ou document pour le type. Le statut peut être a_verifier, valide ou archive. Documenter les droits et la destination autorisée avant diffusion. Une fiche valide ne donne aucun droit d’accès au fichier.

La recherche est locale. Elle ne synchronise pas Drive et n’envoie aucune donnée. Un agent travaillant uniquement depuis GitHub ne voit pas le catalogue privé. Pour un projet, lui donner uniquement les médias nécessaires par un canal autorisé.
