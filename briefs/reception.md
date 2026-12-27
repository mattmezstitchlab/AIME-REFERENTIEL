# AIME® · Réception

Crée un site AIME® spécialisé en réception. Sa mission est la suivante. Évaluer une capacité de salle.
Présente une navigation limitée à Espaces, Menus, Accès. Sépare les rôles Responsable de salle / Client. Réserve à l’espace privé les fonctions suivantes. Capacité, tables et horaires.
Demande seulement les entrées utiles parmi places par table, effectif, prix unitaire. Réutilise les pictogrammes et les géométries du kit. Ne montre jamais le catalogue complet du laboratoire sur le site final.
Utilise les radiaux R01, R14 selon le contexte. Retire les valeurs illustratives et branche les données autorisées. Conserve une alternative en liste. Sur mobile, une colonne et un inspecteur repliable.
Exclus le vocabulaire du mariage et tout scénario réservé au mariage. Ne suppose pas qu’un composant spécialisé est disponible pour ce métier.
Examine la composition C20480. Il s’agit d’un chemin de préparation locale, pas du moteur complet du site. N’ajoute aucune intégration externe implicite.
Teste le cas suivant. 81 convives à 8 places nécessitent 11 tables.

## Contrats de la composition

1. `atelier.intention` · Lire l’intention — intention, métier → conception (operationnel, auto)

2. `atelier.repas` · Repas et tables — conception, effectif, places, prix du repas → réception (simule, auto)

3. `atelier.programme` · Programme des interventions — conception, calendrier → programme (operationnel, auto)

4. `atelier.dossier` · Produire les fichiers métier — conception → dossier (operationnel, validation)

Lire DEMARRER.md pour la direction artistique et les critères de livraison.
