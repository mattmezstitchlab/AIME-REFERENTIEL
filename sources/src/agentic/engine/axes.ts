import type {AgentId} from './types';
import type {CapabilityBody} from './capabilities';

// Deux classifications de la même opération. Les clés ne sont ni des outils
// supplémentaires ni des instances de l’orchestrateur.
export const professions={
  organisation:/organis|planning|retard|horaire|calendrier|programme|ceremonie|evenement/,
  finances:/budget|facture|finance|economie|depense|cagnotte/,
  invites:/invit|convive|rsvp|presence/,
  reception:/reception|repas|couvert|places? (?:a|par) table|plan de table|\btables\b/,
  gastronomie:/gastronom|cuisine|portion|plat|menu|traiteur|dessert|patisserie|ingredient/,
  musique:/musique|musici|musical|saxo|\bdj\b|guitare|artiste|concert|chant|orchestre|playlist|piano/,
  image:/photo|video|image|prise de vue|portrait|tournage/,
  decoration:/decor|fleur|bouquet|centres? de table|scenographie|floral/,
  mode:/\bmode\b|beaute|coiff|bijou|maquill|robe|textile|accessoire|couture|soie|tissu/,
  artisanat:/artisan|objet|ceramique|poterie|bois|menuiser|bougie|atelier|meuble|bracelet|fabrication|marque[ -]?place|laser/,
  digital:/affiche|visuel|carte|numerique|digital|faire[ -]?part|graphique|logo|banniere|flyer|gabarit|brochure|site web|mini[ -]?site|\bsvg\b|etiquette/,
  memoire:/memoire|administra|contrat|archive|document|signature|echeance/,
};
export const cognition=['observer','comprendre','rechercher','connecter','organiser','calculer','anticiper','simuler','verifier','executer','creer','memoriser'] as const;
export type Faculty=typeof cognition[number];
export type Trade=keyof typeof professions;
export const isTrade=(v:unknown):v is Trade=>typeof v==='string'&&Object.hasOwn(professions,v);
export const normalizeWords=(s:string)=>s.toLocaleLowerCase('fr').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’']/g,' ').replace(/\s+/g,' ').trim();
// Routage uniquement, jamais preuve d'autorité. La génération n'existe pas dans ces opérations.
export function wantsMarriageFile(text:string,wedding=false){
 const s=normalizeWords(text);
 const nuptial=/\b(mariages?|maries?|noces|nuptial|wedding|couple)\b/.test(s);
 return /\bpoint[ -]?(?:zero|0)\b/.test(s)||/\bdossiers?\b/.test(s)&&(wedding||nuptial)||
   nuptial&&/\b(synthese|recapitulatif|rapport complet)\b/.test(s);
}
export interface Axes {
  faculties:Faculty[]; trades:Trade[]|'tous';
  // Une capacité sans adaptateur reste disponible dans son outil d’origine.
  // Une expression identifie une sortie demandable, jamais une autorisation.
  automatic?:boolean; match?:RegExp; marriage?:boolean; study?:boolean; studioOnly?:boolean;
}
const tag=(faculties:Faculty[],trades:Trade[]|'tous',options:Partial<Axes>={}):Axes=>({faculties,trades,...options});
export const classification:Record<string,Axes>={
 'planning.shift_timeline':tag(['organiser','anticiper','simuler'],['organisation','musique','reception'],{automatic:true,study:true,match:/retard|decaler|decalage|repousser|changement d horaire/}),
 'planning.activate_plan_b':tag(['anticiper','simuler'],['organisation','reception','decoration'],{marriage:true}),
 'invites.update_rsvp':tag(['observer','comprendre'],['invites','reception'],{marriage:true}),
 'placement.rebalance_tables':tag(['organiser','verifier'],['invites','reception'],{marriage:true}),
 'budget.recalc_catering':tag(['calculer','verifier'],['gastronomie','reception','finances'],{marriage:true}),
 'budget.savings_plan':tag(['calculer','anticiper','simuler'],['finances'],{automatic:true,study:true,match:/economis|economie|reduire (?:le |mon |les |mes )?(?:budget|depense)/}),
 'cagnotte.register_contribution':tag(['observer','calculer','simuler'],['finances','invites'],{marriage:true}),
 'cagnotte.collect_payment':tag(['executer'],['finances'],{match:/\b(?:encaisse|paie|paye|vire|preleve|regle)r?\b|paiement|virement/}),
 'prestataires.prepare_update':tag(['comprendre','connecter','organiser'],['organisation','memoire'],{marriage:true}),
 'contrats.check_deadlines':tag(['observer','anticiper','verifier'],['memoire','finances'],{automatic:true,marriage:true,match:/echeance|contrats?\b|acompte/}),
 'contrats.esign':tag(['executer'],['memoire'],{match:/\bsigner?\b|signature electronique/}),
 'logistique.check_dependencies':tag(['organiser','verifier','anticiper'],['organisation','reception','decoration'],{marriage:true}),
 'musique.adapt_set':tag(['organiser','simuler'],['musique','organisation'],{marriage:true}),
 'communication.draft_notice':tag(['comprendre','creer'],['invites','memoire'],{marriage:true}),
 'communication.send_external':tag(['executer'],['invites','memoire','digital'],{match:/\benvoi(?:e)?\b|envoyer|\b(?:expedie|publie|diffuse)r?\b|mettre en ligne/}),
 'souvenirs.log_event':tag(['memoriser'],'tous'),
 'securite.audit_gates':tag(['verifier'],'tous'),
};

// Les nouvelles opérations ont les mêmes contrats que les anciennes. Le métier
// décrit une affinité, pas une exclusivité : un artisan peut aussi créer une affiche.
function node(id:string,name:string,agentId:AgentId,inputs:string[],outputs:string[],axes:Axes,description:string,conditions:string[]=[],dependencies:AgentId[]=[]):CapabilityBody & Axes{
 const blocked=!axes.automatic;
 const gate=id==='atelier.dossier';
 return {id,name,agentId,inputs,outputs,...axes,description,conditions,dependencies,studioOnly:true,
   permissionMode:blocked?'bloque':gate?'validation':'auto',requiresHumanValidation:gate||blocked,
   status:blocked?'a_connecter':axes.study?'simule':'operationnel',estimatedAiCostEur:0};
}
export const operations=()=>[
 node('atelier.intention','Lire l’intention','planning',['intention','métier'],['conception'],tag(['observer','comprendre','rechercher'],'tous',{automatic:true}),'Identifier les objectifs et retrouver les recettes compatibles dans cet espace.'),
 node('atelier.visuel','Composition graphique','communication',['conception','titre','dimensions','style','quantité'],['maquette'],tag(['creer','organiser'],['digital','image','invites','decoration','mode','gastronomie'],{automatic:true,match:/faire[ -]?part|invitation|affiche|visuel|logo|\bcartes?\b|flyer|graphique|etiquette|\bsvg\b|banniere|gabarit|brochure|dessin|poster|marque[ -]?places?|maquette|signaletique|adn artistique/}),'Composer un gabarit vectoriel éditable avec les textes et l’ADN artistique choisis.',['Proportions lisibles','Couleurs contrastées']),
 node('atelier.matieres','Nomenclature et fournitures','logistique',['conception','quantité','matières'],['nomenclature'],tag(['organiser','calculer'],['artisanat','decoration','mode','gastronomie','reception'],{automatic:true,match:/nomenclature|fourniture|composant|materia|matiere|ingredient|stock|besoins? materiels/}),'Multiplier les quantités et regrouper les fournitures par désignation et unité.'),
 node('atelier.cout','Chiffrage de la série','budget',['nomenclature','tarif','quantité'],['chiffrage'],tag(['calculer','simuler'],['finances','gastronomie','artisanat','mode','decoration'],{automatic:true,study:true,match:/chiffr|tarif|\bcout(?:s|e|er|era|ent)?\b|devis|prix de revient|estim(?:er|ation)/}),'Estimer les matières et la prestation, sans modifier le budget.'),
 node('atelier.sequence','Séquence de production','planning',['conception','quantité','cadence','étapes'],['séquence'],tag(['organiser','anticiper','simuler'],'tous',{automatic:true,study:true,match:/etapes|delai|planifier|production|fabri|assembl|sequence|cadence|par jour/}),'Ordonner les étapes déclarées et comparer la capacité quotidienne au délai disponible.'),
 node('atelier.fiche','Fiche technique','logistique',['conception','quantité','dimensions'],['fiche'],tag(['comprendre','creer','organiser'],'tous',{automatic:true,match:/\bfiche|prepar|document|memoire|dossier|cahier des charges|specification|fabrication/}),'Rassembler les paramètres et les points de contrôle dans une fiche de travail.'),
 node('atelier.annuaire','Talents et prestations','prestataires',['conception','besoin'],['correspondances'],tag(['rechercher','connecter'],'tous',{automatic:true,match:/cherche|trouv|talent|collabor|prestataire|qui peut|besoin d un|competence|connecte|comparer les offres|partenaire|savoir[ -]faire/}),'Chercher dans les déclarations autorisées de l’annuaire local, sans contacter les personnes.'),
 node('atelier.repas','Repas et tables','invites',['conception','effectif','places','prix du repas'],['réception'],tag(['observer','calculer','simuler'],['reception','invites','gastronomie','finances'],{automatic:true,study:true,match:/repas|convive|couvert|\binvites\b|nombre de tables|places? (?:a|par) table|plan de table|\btables\b|reception pour|traiteur pour/}),'Utiliser le simulateur de réception, sans changer les réponses ni les engagements.',['Nombre de convives, places et prix par repas'],['budget','placement','prestataires']),
 node('atelier.bilan','Bilan du budget','budget',['conception','budget'],['bilan'],tag(['observer','calculer','verifier'],['finances','organisation'],{automatic:true,match:/budget|depenses?|enveloppe|finance|solde|marge/}),'Relire les montants engagés, réglés et disponibles de l’espace.'),
 node('atelier.programme','Programme des interventions','planning',['conception','calendrier'],['programme'],tag(['observer','organiser','anticiper'],['musique','organisation','reception'],{automatic:true,match:/planning|horaire|programme|calendrier|playlist|deroule/}),'Lire les horaires, leurs contraintes et les séquences musicales disponibles.',['Un moment ou un morceau programmé'],['musique']),
 node('atelier.dossier','Produire les fichiers métier','souvenirs',['conception'],['dossier'],tag(['verifier','executer','memoriser'],'tous',{automatic:true}),'Produire les fichiers techniques après validation, puis archiver sur demande dans ME. Aucun dossier mariage : Point zéro uniquement.',['Simulation complète','Validation humaine']),
 node('atelier.machine','Fabrication physique','logistique',['contrôles métier'],['pièce fabriquée'],tag(['executer'],['artisanat','decoration','gastronomie','mode','image','digital'],{match:/\b(?:fabrique|imprime|usine|decoupe|brode)r?\b|produire physiquement|fabrication reelle|impression 3d|laser|g[ -]?code|\bcnc\b|piloter (?:la |une )?machine|pret[es]* (?:a|pour) (?:la )?fabri/}),'Aucun pilotage de machine ni bon à fabriquer. Une vérification métier indépendante est nécessaire.'),
 node('atelier.commande','Réservation ou commande réelle','prestataires',['accord du prestataire'],['commande confirmée'],tag(['executer'],'tous',{match:/\breserv(?:er?|ation)\b|\b(?:commander|acheter)\b|passer (?:la |une )?commande/}),'Aucune commande ni réservation externe. Les disponibilités doivent être confirmées avec le prestataire.'),
];
