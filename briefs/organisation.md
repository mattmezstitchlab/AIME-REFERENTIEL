# AIME® · Organisation

Crée un site AIME® spécialisé en organisation. Sa mission est la suivante. Coordonner une équipe sur une journée.
Présente une navigation limitée à Programme, Lieux, Équipe. Sépare les rôles Coordinateur / Intervenant. Réserve à l’espace privé les fonctions suivantes. Dépendances, chevauchements et contacts.
Demande seulement les entrées utiles parmi date, lieu, durée, responsables. Réutilise les pictogrammes et les géométries du kit. Ne montre jamais le catalogue complet du laboratoire sur le site final.
Utilise les radiaux R02, R11, R18 selon le contexte. Retire les valeurs illustratives et branche les données autorisées. Conserve une alternative en liste. Sur mobile, une colonne et un inspecteur repliable.
Exclus le vocabulaire du mariage et tout scénario réservé au mariage. Ne suppose pas qu’un composant spécialisé est disponible pour ce métier.
Examine la composition C18432. Il s’agit d’un chemin de préparation locale, pas du moteur complet du site. N’ajoute aucune intégration externe implicite.
Teste le cas suivant. Un intervenant indisponible déclenche une alerte sans réaffectation automatique.

## Contrats de la composition

1. `atelier.intention` · Lire l’intention — intention, métier → conception (operationnel, auto)

2. `atelier.annuaire` · Talents et prestations — conception, besoin → correspondances (operationnel, auto)

3. `atelier.programme` · Programme des interventions — conception, calendrier → programme (operationnel, auto)

4. `atelier.dossier` · Produire les fichiers métier — conception → dossier (operationnel, validation)

Lire DEMARRER.md pour la direction artistique et les critères de livraison.
