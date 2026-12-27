import { getCapabilityById, requiredTools } from '../agentic/engine/capabilities';
import type { Trade } from '../agentic/engine/axes';
import { computeGuestStats } from '../agentic/engine/calculations';
import { formatMinutes } from '../agentic/engine/radial';
import { kindOf, linkOf, matchesNeed, profileOf, sceneTrial } from '../capsules/model';
import { coordinate } from '../capsules/circle';
import type { Shell } from '../wedding/context';
import type { Project } from '../wedding/local';
import { automaticTargets, graph, prepare, simulate, support } from './formules';
import { blank, neutralStyle } from './production';

// Des raccourcis vers des sorties du registre, et non de nouvelles capacités.
const purpose=(id:string,label:string,trade:Trade,intent:string,goals:string[],alternative:string)=>({id,label,trade,intent,goals,alternative});
export const paths=[
 purpose('repas','Prévoir les repas, les tables et le coût','reception','Calculer les repas et les tables pour la réception',['atelier.repas'],'Comparez un autre prix par convive ou une autre capacité par table. Confirmez la livraison avec le traiteur.'),
 purpose('sax','Trouver un créneau pour le saxophoniste','musique','Rechercher un saxophoniste et vérifier le programme',['atelier.annuaire','atelier.programme'],'Essayez un autre créneau ou cherchez un musicien dans les talents déclarés.'),
 purpose('papier','Créer une invitation personnalisée','digital','Créer une invitation personnalisée',['atelier.visuel'],'Utilisez un titre neutre ou modifiez le gabarit. Aucun destinataire n’est sélectionné.'),
 purpose('artisan','Estimer une commande et préparer la production','artisanat','Chiffrer une série artisanale, planifier les étapes et préparer la fiche technique',['atelier.cout','atelier.sequence','atelier.fiche'],'Réduisez la quantité, revoyez la cadence ou préparez seulement la fiche. Aucun pilotage de machine.'),
 purpose('besoins','Trouver une compétence pour un projet','organisation','Rechercher un talent pour le projet',['atelier.annuaire'],'Précisez le besoin ou activez dans AI un savoir-faire de ME. Un talent déclaré n’est pas une certification.'),
 ...automaticTargets.filter(c=>!['atelier.repas','atelier.visuel','atelier.annuaire'].includes(c.id)).map(c=>purpose(c.id,c.name,c.trades==='tous'?'organisation':c.trades[0],c.name,[c.id],c.status==='a_connecter'?'Retirez cette action et préparez un document de travail local.':'Modifiez les paramètres ou retirez le résultat facultatif dans l’atelier.')),
];
export function resolvePath(key:string,p:Project){
 return paths.find(t=>t.id===key)??paths[kindOf(p)==='mariage'?0:3];
}
export function suggested(layer:string|undefined,p:Project){
 if(['identite','preferences','documents'].includes(layer??''))return 'papier';
 if(['connexions','calendrier'].includes(layer??''))return 'sax';
 if(['acquis','mobilisables','talents','possibilites'].includes(layer??''))return 'besoins';
 return kindOf(p)==='mariage'?'repas':'artisan';
}
export function requestFor(p:Project,key:string,model=false){
 const path=resolvePath(key,p);
 const r=prepare(p,path.intent,path.trade);
 r.goals=path.goals.slice();
 if(path.id==='besoins'&&!model)r.intent=profileOf(p).objectives.trim()||path.intent;
 // Seul le mode d’emploi est conservé. Ni la demande de travail, ni les saisies,
 // ni les réglages privés, ni les estimations ne sont une partie de ce modèle.
 if(model)return {...r,spec:blank(),design:{...neutralStyle},title:'',caption:'',line:'',guests:'',seats:'',meal:'',delay:'',event:'',saving:''};
 return r;
}
export const facets=['Besoin','Capacités','Sources','Décisions'];
export type Exposure={key:string;at:number;reason:string;necessary:boolean};
export function explore(shell:Pick<Shell,'project'|'sources'|'active'|'projects'>,key:string){
 const {project:p,sources,active}=shell;
 const path=resolvePath(key,p),w=p.snapshot.wedding,profile=profileOf(p);
 const recipe=graph(requestFor(p,path.id),path.label);
 const definitions=recipe.steps.map(s=>getCapabilityById(s.capabilityId)!);
 const outputs=definitions.filter(c=>c.match);
 const caps=definitions.map(c=>({c,status:support(c,p,active)}));
 const tools=new Set(outputs.flatMap(requiredTools));
 const unavailable=caps.filter(({status})=>!['Simulable','Disponible'].includes(status));
 const relevant=p.snapshot.validations.filter(d=>tools.has(d.agentId));
 const decisions={approved:relevant.filter(d=>d.status==='approved').length,waiting:relevant.filter(d=>d.status==='pending').length};
 const peers=sources.filter(s=>s.id!==p.id&&s.demo===p.isDemo&&!linkOf(p,s.id)?.detached);
 const visible=(id:string,field:'contrats'|'planning'|'musique'|'budget')=>{
  const s=peers.find(x=>x.id===id),link=linkOf(p,id);
  return !!s?.access.includes(field)&&(!link||link.fields.includes(field));
 };
 const authorized=peers.filter(s=>linkOf(p,s.id)?.approvedAt&&visible(s.id,'contrats')&&s.sheet);
 const performer=path.id==='sax'?peers.find(s=>visible(s.id,'planning')&&matchesNeed(s,'sax').length&&s.offers.some(o=>o.duration>0)):undefined;
 const offer=performer?.offers.find(o=>o.duration>0);
 const layers:Exposure[]=[];
 function add(at:number,key:string,reason:string,necessary=true){
  const prior=layers.find(l=>l.key===key);
  if(prior){prior.at=Math.min(prior.at,at);prior.reason+=' '+reason;prior.necessary||=necessary;return}
  layers.push({at,key,reason,necessary});
 }
 const specific=path.id==='artisan'||path.id==='sax';
 add(1,'organisation',path.intent+'.');
 if(specific||path.id==='besoins')add(1,'projets','Le besoin est limité à cet espace. Les autres projets gardent leurs propres accords.');
 if(path.id==='repas'){
  const stats=computeGuestStats(w);
  add(1,'projets',stats.confirmed?`${stats.confirmed} présences confirmées · source : réponses du projet.`:w.profile.expectedGuests?`${w.profile.expectedGuests} invités prévus, pas encore confirmés.`:'Effectif à renseigner dans l’atelier.');
  add(2,'services','Le tarif par repas vient des paramètres de la réception, pas d’un devis supposé.');
  add(3,'connexions','Vérifier le devis du traiteur et la livraison. Le calcul seul ne réserve rien.',false);
  add(3,'calendrier','À coordonner : livraison, installation et début du service.',false);
 }
 if(path.id==='papier'){
  add(1,'identite','Le nom de cet espace sert de titre par défaut, en privé. Modifiez-le avant diffusion.');
  add(2,'talents','La composition réutilise les couleurs et le style visuel de cet espace.');
  add(3,'preferences','Le style reste local. Ni le portrait ni les préférences privées ne sont transmis.',false);
 }
 if(path.id==='sax'||path.id==='besoins'){
  add(2,'mobilisables','Seuls les talents activés et les prestations déclarées alimentent la recherche.');
  add(2,'talents','Les compétences restées dans ME sont exclues du rapprochement.');
  add(3,'connexions',performer&&offer?`Créneau déclaré : ${formatMinutes(offer.at)} · ${offer.duration} min. ${linkOf(p,performer.id)?.approvedAt&&visible(performer.id,'musique')?'Répertoire accessible selon l’accord.':'Répertoire non autorisé dans cet espace.'}`:path.id==='sax'?'Aucun créneau de saxophone autorisé dans cet espace.':'Recherche locale dans les fiches disponibles.');
  add(3,'preferences','Comparez vos préférences musicales en privé. Il n’y a pas d’interprétation automatique des textes libres.',false);
 }
 if(path.id==='artisan'||path.goals.some(k=>['atelier.fiche','atelier.matieres','atelier.cout','atelier.sequence'].includes(k))){
  add(2,'services','Quantité, tarif et fournitures de la commande. Les valeurs déclarées restent à vérifier.');
  add(2,'possibilites','Ressources et méthode de production : vérifier matériaux, équipements et contrôles métier.',false);
  add(3,'calendrier','La cadence et le délai servent à estimer la durée, sans réserver la machine.',path.goals.includes('atelier.sequence'));
 }
 if(tools.has('planning'))add(3,'calendrier',w.timeline.length?'Programme du projet et dépendances enregistrées.':'Aucun moment dans le calendrier.');
 if(tools.has('budget'))add(3,'projets','Lecture du tarif ou du budget selon le calcul, sans modifier les dépenses.');
 if(tools.has('contrats')||path.id==='artisan'||tools.has('prestataires'))add(3,'documents',`${authorized.length} fiche(s) autorisée(s) par les deux côtés du +. Les documents privés ne sont pas lus.`,false);
 add(2,'formules',outputs.map(c=>c.name).join(' · ')+'. Les étapes communes ne sont calculées qu’une fois.');
 add(4,'simulations','Les résultats restent sur une copie. Comparez-les avant toute décision.');
 add(4,'decisions','L’accord humain est requis pour produire ou partager un fichier. Une simulation ne vaut pas validation.');
 for(const [a,b] of profile.layerLinks??[]){
  const k=layers.some(l=>l.key===a&&l.necessary)?b:layers.some(l=>l.key===b&&l.necessary)?a:'';
  if(k&&!layers.some(l=>l.key===k))add(3,k,'Lien privé que vous avez créé. Ce n’est pas une règle de calcul.',false);
 }
 const needs=!profile.objectives.trim()&&path.id==='besoins';
 const gaps=[...unavailable.map(({c,status})=>c.name+' · '+status),...(needs?['Précisez le besoin du projet.']:[])];
 if(path.id==='sax'&&!offer)gaps.push('Disponibilité à demander : aucun horaire autorisé.');
 if(path.id==='repas'&&!w.profile.cateringPerGuest)gaps.push('Prix par repas à préciser ou à confirmer si offert.');
 const refs=new Set(definitions.flatMap(c=>c.outputs));
 const inputs=[...new Set(outputs.flatMap(c=>c.inputs).filter(input=>!refs.has(input)))];
 return {layers,recipe,caps,path,inputs,decisions,performer,offer,gaps,blocked:unavailable.length>0};
}
export function trialOf(shell:Pick<Shell,'project'|'sources'|'active'|'projects'>,study:ReturnType<typeof explore>){
 const {recipe,performer,offer,path}=study;
 const result=simulate(shell,recipe);
 const notes=[...result.warnings];const errors=[...result.errors];
 const facts=result.details.map(d=>[d.label,d.value,d.note].filter(Boolean).join(' · '));
 let conflict=false;
 if(path.id==='sax'&&performer&&offer&&!study.blocked){
  const {project:p,projects,sources}=shell;
  const initial=sceneTrial(p,performer,offer.id);
  const agreed=linkOf(p,performer.id);
  const trial={...initial,fields:initial.fields.filter(f=>(f==='planning'||f==='musique'||f==='logistique')&&(!agreed||agreed.fields.includes(f)))};
  const evaluation=coordinate(p,projects,sources,trial),preview=evaluation.preview;
  const overlap=evaluation.ports.find(port=>port.id===performer.id)?.back.overlap;
  if(preview){
   conflict=preview.errors.length>0||!!overlap;
   errors.push(...preview.errors);notes.push(...preview.cautions,...preview.effects);
   if(overlap)notes.push('Chevauchement musical à coordonner : '+overlap+' min.');
   if(!preview.slots.length)notes.push('Pas d’horaire exploitable. Contactez le musicien.');
   if(!conflict&&preview.slots.length)facts.unshift('Créneau compatible avec les contraintes vérifiées. Disponibilité à confirmer.');
  }
 }
 if(path.id==='repas'&&result.ready){
  notes.push(`Logistique : prévoir ${recipe.atelier!.request.guests} couverts et ${result.details.find(d=>d.label==='Tables')?.value} tables. Confirmer le transport et l’installation.`);
 }
 return {facts,notes,errors,conflict};
}
