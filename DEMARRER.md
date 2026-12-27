# AIME® · Concevoir un site spécialisé

Architecture Intelligente de la Mémoire Ensemble · Matthieu Lecointre
Dossier de conception fondé sur la version 26 de l’application.

## Instruction à donner à l’agent

> Crée uniquement le site de mariage décrit dans briefs/mariage.md et modeles/mariage.json. Lis DEMARRER.md et les planches 1 à 7, 31 à 33, 55 à 64 et 77 à 80 de registres/planches.json. Utilise les dessins et les pictogrammes fournis. Développe les parcours par rôle et les calculs locaux. Livre le site, ses sources, ses tests et la liste des fonctions restant à connecter. Écarte du produit public l’inspecteur de conception, les autres métiers et le catalogue des formules.

Pour changer de métier, remplace les deux chemins par le même identifiant dans briefs et modeles. Consulte la planche correspondante entre 64 et 76. Pour une activité absente, suis la planche 79 puis la procédure ci-dessous.

## Construire le site

1. Lis les champs objectif, roles, public et prive. Écris une phrase par rôle décrivant son action principale. Réserve une seule destination à chaque tâche. Place les actions secondaires dans le détail de l’élément sélectionné.
2. Pour le mariage, les invités consultent le programme et modifient leur propre réponse sur invitation. Chaque prestataire accède à ses missions autorisées. Seuls les organisateurs habilités arbitrent budget, contrats et placement. Vérifie les droits au niveau des données, y compris par accès direct. En prototype sans serveur, utilise uniquement des données fictives et signale la simulation.
3. Charge tokens.css. Reprends le papier blanc, les traits noirs fins, les repères de construction, les titres à empattements et les légendes monospace. Utilise Outfit pour le texte. Garde la couleur pour une sélection ou un changement, avec un libellé visible. Évite les panneaux noirs, les boutons en dégradé et les menus en double. Sur mobile, une seule colonne. Fournis une liste équivalente à chaque cadran et une navigation clavier avec focus visible.
4. Utilise pictos/instrument-<id>.svg et radiaux/<code>.svg selon le profil. Dans les SVG intégrés en ligne, rends les identifiants de dégradés uniques et adapte leurs références. Remplace les valeurs d’exemple par des données autorisées. Si la donnée manque, affiche « À renseigner ». Sur le radial Jour, minuit est en haut, une heure vaut 15 degrés et dix minutes valent 2,5 degrés. Distingue prévu, simulé et réel. Conserve les heures d’origine en cas de retard.
5. Pour chaque action, relie une entrée, une opération autorisée, une sortie et un test. Lis conditions et statut avant de proposer une opération. Simule d’abord les effets. Demande une validation humaine pour tout engagement. N’annonce aucun paiement, envoi, partage ou signature sans connecteur actif et confirmation. Une formule de préparation ne suffit pas à implémenter une application.
6. Livre des tests de bout en bout pour le parcours nominal, le refus d’accès, les données manquantes, l’annulation et la répétition d’une demande. Vérifie le rendu mobile et ordinateur. Pour le mariage, teste aussi le retard de cérémonie, le changement de convives et les conflits de placement. Avec 100 repas à 145 € et huit places par table, attends 14 500 € et 13 tables. L’estimation ne modifie aucune réponse.

## Étendre à un autre métier

Duplique le profil le plus proche sous un nouvel identifiant. Remplace le vocabulaire, les rôles, les objets, les unités, les accès et les tests. Retire les champs mariage inutiles. Par exemple, pour un réparateur de vélos, conserve les créneaux et le calcul des matières. Sépare les vues client et atelier. Ajoute une fiche vélo et une règle de disponibilité des pièces avant de promettre une date. Marque cette règle comme à développer si elle manque au registre. Écris son contrat et ses tests avant de l’activer. Recalcule les compositions si le registre change.

## Lire les fichiers

- AIME-Atlas.pdf et AIME-Atlas.html présentent les 80 planches. Dans registres/planches.json, utilise position, titre, lead, rows et note. Le dessin correspondant est dessins/<position>.svg avec un numéro sans zéro initial.
- registres/aime.json rassemble les données principales. formulas contient les neuf scénarios mariage. flows décrit dix moteurs. operations.json détaille les trente capacités. indicateurs.json donne les mesures. associations.json décrit six rapprochements de talents.
- registres/pictos.json associe chaque clé à pictos/<key>.svg. Le kit comprend 58 médaillons, 140 références d’interface et 24 spécimens radiaux. Plusieurs usages peuvent partager un même glyphe. jour.json contient les exemples temporels. formats.json et prisme.json complètent les références.
- registres/combinaisons.json contient les compositions locales. goals désigne les résultats demandés, steps les opérations dans l’ordre et dependencies les numéros des étapes préalables, à partir de 1. Les identifiants restent ceux de l’énumération avant filtrage.
- registres/bilan.json consigne les bornes. Parmi 21 777 sélections de un à six objectifs distincts sur 17, 3 003 dépassent huit étapes et 16 517 autres dépendent d’une capacité bloquée. Les 2 257 restantes ont été vérifiées structurellement. Leur exécution métier dépend des données et permissions. Les neuf scénarios figurent dans un registre séparé. Ce décompte ne couvre ni les permutations libres ni les futurs métiers.
- sources/src contient des extraits de référence du projet original avec des dépendances hors du kit. Ne les traite pas comme un projet autonome compilable. Les ressources typographiques et les licences sont jointes. Lance python3 VERIFIER.py à la racine du kit décompressé pour contrôler les SVG, les profils et les dépendances du catalogue livré.
