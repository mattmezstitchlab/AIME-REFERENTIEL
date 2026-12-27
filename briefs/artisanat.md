# AIME® · Artisanat

Crée un site AIME® spécialisé en artisanat. Sa mission est la suivante. Chiffrer une série de bougies.
Présente une navigation limitée à Collection, Personnalisation, Demande. Sépare les rôles Artisan / Client. Réserve à l’espace privé les fonctions suivantes. Fournitures, coût, cadence et fiche.
Demande seulement les entrées utiles parmi quantité, matières, tarifs, cadence. Réutilise les pictogrammes et les géométries du kit. Ne montre jamais le catalogue complet du laboratoire sur le site final.
Utilise les radiaux R10, R18 selon le contexte. Retire les valeurs illustratives et branche les données autorisées. Conserve une alternative en liste. Sur mobile, une colonne et un inspecteur repliable.
Exclus le vocabulaire du mariage et tout scénario réservé au mariage. Ne suppose pas qu’un composant spécialisé est disponible pour ce métier.
Examine la composition C01792. Il s’agit d’un chemin de préparation locale, pas du moteur complet du site. N’ajoute aucune intégration externe implicite.
Teste le cas suivant. 20 pièces à 5 par jour exigent 4 jours. Un délai de 2 jours bloque la proposition.

## Contrats de la composition

1. `atelier.intention` · Lire l’intention — intention, métier → conception (operationnel, auto)

2. `atelier.matieres` · Nomenclature et fournitures — conception, quantité, matières → nomenclature (operationnel, auto)

3. `atelier.cout` · Chiffrage de la série — nomenclature, tarif, quantité → chiffrage (simule, auto)

4. `atelier.sequence` · Séquence de production — conception, quantité, cadence, étapes → séquence (simule, auto)

5. `atelier.fiche` · Fiche technique — conception, quantité, dimensions → fiche (operationnel, auto)

6. `atelier.dossier` · Produire les fichiers métier — conception → dossier (operationnel, validation)

Lire DEMARRER.md pour la direction artistique et les critères de livraison.
