# AIME® · Décoration

Crée un site AIME® spécialisé en décoration. Sa mission est la suivante. Décliner un décor de table.
Présente une navigation limitée à Collections, Inspirations, Demande. Sépare les rôles Scénographe / Client. Réserve à l’espace privé les fonctions suivantes. Matériaux, quantités, montage.
Demande seulement les entrées utiles parmi dimensions, quantité, matières, délai. Réutilise les pictogrammes et les géométries du kit. Ne montre jamais le catalogue complet du laboratoire sur le site final.
Utilise les radiaux R07, R11 selon le contexte. Retire les valeurs illustratives et branche les données autorisées. Conserve une alternative en liste. Sur mobile, une colonne et un inspecteur repliable.
Exclus le vocabulaire du mariage et tout scénario réservé au mariage. Ne suppose pas qu’un composant spécialisé est disponible pour ce métier.
Examine la composition C00960. Il s’agit d’un chemin de préparation locale, pas du moteur complet du site. N’ajoute aucune intégration externe implicite.
Teste le cas suivant. Recalculer les fournitures quand le nombre de tables change.

## Contrats de la composition

1. `atelier.intention` · Lire l’intention — intention, métier → conception (operationnel, auto)

2. `atelier.visuel` · Composition graphique — conception, titre, dimensions, style, quantité → maquette (operationnel, auto)

3. `atelier.matieres` · Nomenclature et fournitures — conception, quantité, matières → nomenclature (operationnel, auto)

4. `atelier.cout` · Chiffrage de la série — nomenclature, tarif, quantité → chiffrage (simule, auto)

5. `atelier.sequence` · Séquence de production — conception, quantité, cadence, étapes → séquence (simule, auto)

6. `atelier.dossier` · Produire les fichiers métier — conception → dossier (operationnel, validation)

Lire DEMARRER.md pour la direction artistique et les critères de livraison.
