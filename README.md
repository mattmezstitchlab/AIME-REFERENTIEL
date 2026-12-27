# AIME® · Référentiel

**Architecture Intelligente de la Mémoire Ensemble**  
Conception et direction artistique · Matthieu Lecointre

[Atlas PDF](AIME-Atlas.pdf) · [Atlas interactif à télécharger](AIME-Atlas.html) · [Kit IA initial](AIME-Kit-IA.zip) · [Guide des agents](AGENTS.md) · [Médiathèque](mediatheque/README.md)

AIME permet de concevoir des applications spécialisées à partir des mêmes dessins, règles et capacités. Pour organiser un mariage, par exemple, les invités retrouvent le programme et répondent à l’invitation. Les mariés gardent la main sur le budget et le placement. Chaque prestataire accède aux moments qui le concernent.

<p align="center"><img src="dessins/2.svg" width="560" alt="Capsule AIME composée du module AI, du cœur CIRCLE + et du module ME"></p>

## Une capsule, trois commandes

| Commande | Fonction | Exemple pour un mariage |
|---|---|---|
| **AI** | Proposer des actions selon les compétences disponibles | Simuler un nouveau plan de table |
| **CIRCLE +** | Relier besoins, personnes, calendrier et décisions | Vérifier les conséquences d’un retard |
| **ME** | Conserver les préférences et maîtriser leur partage | Choisir les informations visibles par le traiteur |

## Explorer le système

| [Cadran](dessins/1.svg) | [Couches](dessins/3.svg) | [Jour J](dessins/31.svg) |
|:---:|:---:|:---:|
| <img src="dessins/1.svg" width="245" alt="Cadran architectural"> | <img src="dessins/3.svg" width="245" alt="Couches de la capsule"> | <img src="dessins/31.svg" width="245" alt="Journée sur quatre anneaux"> |
| 12 instruments | 16 couches | 24 heures · 144 graduations |

La rosace marque le centre de décision. Les instruments donnent accès aux fonctions du métier. Sur la couronne temporelle, une graduation représente dix minutes. Le [scénario de retard](dessins/32.svg) montre comment distinguer les horaires prévus, simulés et réels.

## Créer une application avec une IA

Donne à l’agent accès à ce dépôt ou à une copie de la branche principale. Pour démarrer avec le mariage, transmets cette consigne.

> Lis AGENTS.md, DEMARRER.md, briefs/mariage.md et modeles/mariage.json. Conçois uniquement le site de mariage. Sépare les parcours des mariés, des invités et des prestataires. Reprends la capsule, les pictogrammes et le radial Jour J. Simule un changement du nombre de convives et un retard de cérémonie. Livre les sources, les tests et la liste des fonctions restant à connecter.

Pour une autre activité, sélectionne un [brief](briefs/) et le [modèle](modeles/) de même nom. Pour créer un métier supplémentaire, consulte les planches 79 et 80 du [guide](registres/planches.json).

## Où trouver la référence à modifier ?

| Domaine | Fichiers de référence |
|---|---|
| Identité et dessin | [Styles](tokens.css) · [80 planches et logo](dessins/) · [Sources graphiques](sources/src/design-system/) |
| Iconographie | [58 médaillons](pictos/) · [140 références d’interface](interface/) · [24 radiaux](radiaux/) |
| Intelligence | [30 capacités](registres/operations.json) · [Moteurs](sources/src/agentic/engine/) · [Indicateurs](registres/indicateurs.json) |
| Composition | [9 scénarios mariage dans formulas](registres/aime.json) · [2 257 compositions](registres/combinaisons.json) · [Limites du calcul](registres/bilan.json) |
| Temps | [Exemples Jour J](registres/jour.json) · [Logique du cadran](sources/src/wedding/) |
| Métiers | [13 profils](modeles/) · [Instructions par profil](briefs/) |
| Médias | [Guide de classement et catalogue](mediatheque/) |

Les fichiers dépliés sur la branche principale font référence pour les évolutions. Le ZIP, le HTML et le PDF conservent l’édition initiale. Télécharge le HTML pour l’ouvrir localement. Les extraits de code illustrent le fonctionnement du système. Ils dépendent du projet d’origine.

## Contribuer

1. Rechercher une ressource existante avant de créer un fichier.
2. Modifier la référence concernée et documenter les conséquences pour les profils.
3. Depuis la racine, lancer `python3 VERIFIER.py` puis `python3 mediatheque/catalogue.py`.
4. Proposer la modification avec un exemple avant et après. Conserver les prototypes à part jusqu’à validation.

Les contrôles portent sur la structure des compositions, les références des profils et les SVG. Chaque application doit encore tester ses calculs, ses accès et ses intégrations. Les [licences jointes](licences/) concernent Outfit et Lucide. Vérifier les autorisations propres aux autres ressources avant diffusion.
