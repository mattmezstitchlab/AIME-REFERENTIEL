# AIME® · Finances

Crée un site AIME® spécialisé en finances. Sa mission est la suivante. Relire le coût d’un projet.
Présente une navigation limitée à Présentation, Méthode, Contact. Sépare les rôles Gestionnaire / Lecteur autorisé. Réserve à l’espace privé les fonctions suivantes. Budget, dépenses, justificatifs.
Demande seulement les entrées utiles parmi plafond, engagements, montants payés. Réutilise les pictogrammes et les géométries du kit. Ne montre jamais le catalogue complet du laboratoire sur le site final.
Utilise les radiaux R08, R23 selon le contexte. Retire les valeurs illustratives et branche les données autorisées. Conserve une alternative en liste. Sur mobile, une colonne et un inspecteur repliable.
Exclus le vocabulaire du mariage et tout scénario réservé au mariage. Ne suppose pas qu’un composant spécialisé est disponible pour ce métier.
Examine la composition C08448. Il s’agit d’un chemin de préparation locale, pas du moteur complet du site. N’ajoute aucune intégration externe implicite.
Teste le cas suivant. Un acompte inclus dans un engagement ne doit jamais augmenter le total engagé.

## Contrats de la composition

1. `atelier.intention` · Lire l’intention — intention, métier → conception (operationnel, auto)

2. `atelier.matieres` · Nomenclature et fournitures — conception, quantité, matières → nomenclature (operationnel, auto)

3. `atelier.cout` · Chiffrage de la série — nomenclature, tarif, quantité → chiffrage (simule, auto)

4. `atelier.bilan` · Bilan du budget — conception, budget → bilan (operationnel, auto)

5. `atelier.dossier` · Produire les fichiers métier — conception → dossier (operationnel, validation)

Lire DEMARRER.md pour la direction artistique et les critères de livraison.
