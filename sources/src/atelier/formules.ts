import {CAPABILITY_REGISTRY as register,getCapabilityById,requiredTools,MARRIAGE_FILE_GATE,type CapabilityDefinition} from '../agentic/engine/capabilities';
import {isTrade,normalizeWords,professions,wantsMarriageFile,type Trade} from '../agentic/engine/axes';
import {assembleFormula,executeFormula,validateFormula,type AimeFormula,type Bindings} from '../agentic/engine/formulaEngine';
import {computeBudgetTotals,computeContractTotals,computeDetailedSavingsPlan,computeGuestStats} from '../agentic/engine/calculations';
import {formatMinutes} from '../agentic/engine/radial';
import {reception} from '../wedding/Projection';
import {allowed,ident,timetable,type Project} from '../wedding/local';
import {cleanName,forDisk,isPilot,kindOf,linkOf,matchesNeed,type Source} from '../capsules/model';
import {euro} from '../settings';
import {toolName} from '../wedding/presentation';
import {amount,artwork,blank,contrast,disclaimer,estimate,filesFor,money,neutralStyle,numberIn,parts,sequence,sizeOf,technical,validRequest,validStyle,type Detail,type Grant,type Request,type Results,type Style} from './production';

export const automaticTargets=register.filter(c=>c.match);
export const asGoals=(ids:string[])=>automaticTargets.filter(c=>ids.includes(c.id));
export function support(c:CapabilityDefinition,p:Project,active=true){
 if(c.status==='a_connecter'||c.permissionMode==='bloque')return 'À intégrer';
 if(c.marriage&&kindOf(p)!=='mariage')return 'Espace Mariage';
 if(!active||!allowed(p,requiredTools(c)))return 'Verrouillé';
 const w=p.snapshot.wedding;
 if(c.id==='planning.shift_timeline'&&!w.timeline.length||c.id==='atelier.programme'&&!w.timeline.length&&!w.music.length||
    c.id==='invites.update_rsvp'&&!w.guests.length||c.id==='placement.rebalance_tables'&&!w.tables.length||
    c.id==='prestataires.prepare_update'&&!w.vendors.length||c.id==='musique.adapt_set'&&!w.timeline.length||
    c.id==='logistique.check_dependencies'&&!w.logistics.length||c.id==='budget.recalc_catering'&&!w.profile.cateringPerGuest||
    c.id==='contrats.check_deadlines'&&!w.contracts.length||c.id==='budget.savings_plan'&&!w.budget.length||
    c.id==='atelier.bilan'&&!w.budget.length&&!w.profile.budgetCap)return 'Données à compléter';
 return c.study||c.status==='simule'?'Simulable':'Disponible';
}
// Le titre d’une composition n’est pas une commande. « Budget de Noël » ne
// doit pas ajouter la lecture des finances à la création d’une affiche.
const words=(intent:string)=>normalizeWords(intent.replace(/[«“"][^»”"]+[»”"]/g,' ')).replace(/(\d) (?=\d{3}\b)/g,'$1');
export function tradeOf(intent:string){
 const s=words(intent);
 const priority:Trade[]=['mode','decoration','artisanat','musique','image','digital','gastronomie','reception','invites','memoire','finances','organisation'];
 return priority.find(id=>professions[id].test(s))??(/chiffr|prix|cout|devis/.test(s)?'finances':'organisation');
}
export function goalsFor(intent:string,trade=tradeOf(intent)){
 const s=words(intent);
 const selected=new Set(automaticTargets.filter(c=>c.match!.test(s)).map(c=>c.id));
 const sheet=/\bfiche|dossier|document|cahier des charges|specification/.test(s);
 const meal=/repas|couverts?|traiteur|tables? de \d|places? (?:a|par) table|nombre de tables/.test(s);
 if(/\d+ (?:personnes?|participants?)/.test(s)&&/budget|reception|traiteur|diner|dejeuner/.test(s))selected.add('atelier.repas');
 if(/\b(?:prevoir|preparer|calculer|lister) (?:le |les |une? )?(?:materiel|achats|besoins en )/.test(s))selected.add('atelier.matieres');
 if(/\b(?:chiffr|prix|cout|tarif)/.test(s)&&/\b(?:par piece|unitaire|par unite|la piece)\b/.test(s))selected.add('atelier.cout');
 if(/planifier/.test(s)&&!/(etapes|production|fabri|machines?|assembl|series?|fournitures?|cadence|unites?|delai)/.test(s)&&/evenement|concert|journee|mariage|programme|ceremonie|soiree/.test(s)){
  selected.delete('atelier.sequence');selected.add('atelier.programme');
 }
 if(/\bmenus?\b/.test(s)&&/composer|creer|concevoir|visuel|dessin|maquette|imprim|produire|\ba[23456]\b/.test(s))selected.add('atelier.visuel');
 if(/\b(?:mini[ -]?site|site web)\b/.test(s)&&/composer|creer|concevoir|maquette/.test(s))selected.add('atelier.visuel');
 if(/\b(?:estimer|chiffrer|calculer)\b/.test(s)&&/\b(?:budget|prix)\b/.test(s)&&/fourniture|production|prix unitai|fabrication|serie de/.test(s))selected.add('atelier.cout');
 if(selected.has('planning.shift_timeline')||/(planning|programme|calendrier) (?:de |de la |d )(?:production|fabrication|montage|assemblage)/.test(s))selected.delete('atelier.programme');
 if(selected.has('budget.savings_plan'))selected.delete('atelier.bilan');
 if(!meal&&(selected.has('atelier.visuel')||/centres? de table|tables? en bois|tables? basse/.test(s)))selected.delete('atelier.repas');
 if(!sheet&&['atelier.visuel','atelier.repas','atelier.bilan','atelier.programme','atelier.annuaire'].some(k=>selected.has(k)))selected.delete('atelier.fiche');
 if(selected.has('atelier.machine')){
  selected.add('atelier.fiche');
  if(!selected.has('atelier.visuel')||/fabriquer|production/.test(s))selected.add('atelier.sequence');
 }
 if(selected.has('atelier.repas')){
  if(!selected.has('atelier.matieres')&&!selected.has('atelier.visuel'))selected.delete('atelier.cout');
  if(!/budget (?:initial|actuel)/.test(s))selected.delete('atelier.bilan');
 }
 if(selected.has('atelier.cout')){
  selected.delete('atelier.matieres'); // producteur implicite
  if(!/budget (?:initial|actuel|disponible)|solde|marge/.test(s))selected.delete('atelier.bilan');
 }
 if(selected.has('atelier.commande'))selected.add('atelier.annuaire');
 if(!selected.size&&/creer|concevoir|realiser|composer|generer/.test(s))selected.add(['image','digital','invites'].includes(trade)?'atelier.visuel':'atelier.fiche');
 if(!selected.size&&['musique','image','decoration','gastronomie','mode','artisanat'].includes(trade))selected.add('atelier.annuaire');
 return [...selected];
}
export const sameGoals=(a:string[],b:string[])=>a.length===b.length&&a.every(s=>b.includes(s));
export function findFormula(p:Project,intent:string,trade:Trade,goals:string[]){
 const key=normalizeWords(intent);
 const live=p.formulas.filter(f=>f.enabled&&validateFormula(f).valid&&(!f.atelier||validRecipe(f)));
 return live.find(f=>key===normalizeWords(f.name)||f.atelier&&key===normalizeWords(f.atelier.request.intent))??live.find(f=>f.atelier?.request.trade===trade&&sameGoals(f.atelier.request.goals,goals));
}
export function prepare(p:Project,intent:string,chosen?:Trade,previous?:Request):Request{
 const trade=chosen??tradeOf(intent),s=words(intent),goals=goalsFor(intent,trade);
 const w=p.snapshot.wedding;
 const visual=goals.includes('atelier.visuel'),meals=goals.includes('atelier.repas');
 const support=/marque[ -]?place/.test(s)?'place':/\bmenus?\b/.test(s)?'menu':/merci|remerciement/.test(s)?'merci':/signaletique/.test(s)?'signaletique':/mini[ -]?site|site web/.test(s)?'site':'invitation';
 const creative=visual||goals.some(k=>['atelier.fiche','atelier.sequence','atelier.matieres','atelier.cout'].includes(k));
 // Réemploi dans le même espace : les valeurs extraites de la nouvelle demande
 // priment. Ne jamais reprendre le titre, les textes ni les données d’un tiers.
 const prior=previous?.trade===trade&&sameGoals(goals,previous.goals)?previous:undefined;
 const spec={...blank(support),...structuredClone(creative?prior?.spec??p.atelier?.declarations?.[trade]:undefined)};
 const attendees=s.match(/\b(\d+)\s*(?:invites?|personnes?|couverts?|convives?|repas)/)?.[1];
 const quantity=s.match(/\b(\d+)\s*(?:exemplaires?|pieces?|objets?|faire[ -]?parts?|marque[ -]?places?|cartes?|affiches?|flyers?|invitations?|menus?|portions?|bougies?|centres?|bracelets?|unites?|accessoires?|etiquettes?|copies?|paniers?|bouquets?|badges?|livrets?|panneaux?|billets?)\b(?!\s*(?:par jour|\/j))/)?.[1]??s.match(/\b(?:serie de|quantite|creer|chiffrer|produire|preparer|fabriquer)\s+(\d+)\b(?!\s*(?:mm|cm|px|x|€|euros?|minutes?|invites?|repas|couverts?|jours?|personnes?))/)?.[1]??(visual?attendees:undefined);
 if(quantity)spec.quantity=quantity;
 const size=s.match(/(\d+(?:[.,]\d+)?)\s*[x×]\s*(\d+(?:[.,]\d+)?)\s*(mm|cm|px)?/);
 const paper=s.match(/\ba([23456])\b/)?.[1];
 if(paper){const i=Number(paper)-2;spec.width=String([420,297,210,148,105][i]);spec.height=String([594,420,297,210,148][i]);spec.unit='mm'}
 if(size){const scale=size[3]==='cm'?10:1;spec.width=String(+size[1].replace(',','.')*scale);spec.height=String(+size[2].replace(',','.')*scale);spec.unit=size[3]==='px'?'px':'mm'}
 spec.days=s.match(/\b(\d+)\s*jours?\b/)?.[1]??spec.days;
 spec.daily=s.match(/\b(\d+)\s*(?:unites? |pieces? )?(?:par jour|\/j)/)?.[1]??spec.daily;
 const invitation=/faire[ -]?part|invitation/.test(s);
 const event=w.timeline.find(e=>normalizeWords(e.title).split(' ').some(k=>k.length>3&&s.includes(k)))??w.timeline.find(e=>e.id==='e4')??w.timeline[0];
 const title=intent.match(/[«“"]([^»”"]+)[»”"]/)?.[1].trim().slice(0,110)??'';
 // Un plafond n’est pas un prix par convive. Les deux peuvent être précisés
 // dans la même demande et doivent être vérifiés séparément.
 const limit=/(?:budget(?: max(?:imum|imal)?)?|plafond|limite|maximum)\s*(?:de|:|a)?\s*(\d+(?:[.,]\d+)?)\s*(?:€|euros?)/;
 const price=s.replace(limit,'').match(/(\d+(?:[.,]\d+)?)\s*(?:€|euros?)/)?.[1]?.replace(',','.');
 if(!meals)spec.fee=s.match(/(\d+(?:[.,]\d+)?)\s*(?:€|euros?)\s*(?:par piece|par unite|la piece)/)?.[1]??spec.fee;
 if(goals.includes('atelier.cout')||meals)spec.ceiling=s.match(limit)?.[1]??spec.ceiling;
 const hours=s.match(/\b(\d+)\s*h(?:eures?)?\s*(\d{1,2})?\b/);
 const delay=hours?String(+hours[1]*60+Number(hours[2]||0)):s.match(/\b(\d+)\s*min/)?.[1]??'';
 return {intent:intent.trim(),trade,goals,spec,design:{...prior?.design??p.atelier?.adn??neutralStyle},title,line:'',caption:invitation?'Invitation':'',
  guests:meals?attendees??String(computeGuestStats(w).confirmed||w.profile.expectedGuests||''):'',
  seats:meals?s.match(/(\d+)\s*(?:places?|personnes?|convives?) (?:a|par) table/)?.[1]??s.match(/(?:par table de|tables? de) (\d+)/)?.[1]??prior?.seats??String(w.tables[0]?.capacity||8):'',
  meal:meals?price??String(w.profile.cateringPerGuest||''):'',
  event:goals.includes('planning.shift_timeline')?event?.id??'':'',delay:goals.includes('planning.shift_timeline')?delay:'',saving:goals.includes('budget.savings_plan')?price??'':''};
}
export const titleOf=(r:Request,p:Project)=>r.title.trim()||cleanName(p.name);
export function graph(r:Request,name:string,id='proposition'){
 return assembleFormula({goals:r.goals,name:name.trim()||r.intent.slice(0,90),id,atelier:{request:r,grants:[]}});
}
export function validRecipe(f:AimeFormula){
 const a=f.atelier;
 if(!a||!validRequest(a.request)||!Array.isArray(a.grants)||a.grants.length>500||!a.grants.every(g=>typeof g?.target==='string'&&typeof g.since==='string'))return false;
 try{
  const expected=graph(a.request,f.name,f.id);
  return JSON.stringify(expected.steps)===JSON.stringify(f.steps)&&JSON.stringify(expected.agents)===JSON.stringify(f.agents);
 }catch{return false}
}
export type StageContext={project:Project;sources:Source[];active:boolean};
// L’orchestrateur lit uniquement les sources projetées et les outils autorisés.
// Les aperçus sont recalculés sur des copies, jamais écrits par la simulation.
export function simulate(ctx:StageContext,f:AimeFormula){
 if(!validRecipe(f))throw Error('La formule est incompatible avec le registre actuel.');
 const {project:p,sources}=ctx,r=f.atelier!.request,s=r.spec,w=p.snapshot.wedding;
 const errors:string[]=[],warnings:string[]=[],details:Detail[]=[];
 const has=(key:string)=>f.steps.some(x=>x.capabilityId===key);
 const fact:Bindings={intention:r.intent,métier:r.trade};
 const detail=(label:string,value:string,note?:string)=>details.push({label,value,note});
 if(!ctx.active)errors.push('Réactivez Mariage avant de préparer ce dossier dans cet espace.');
 for(const step of f.steps){const c=getCapabilityById(step.capabilityId)!;
  if(c.marriage&&kindOf(p)!=='mariage')errors.push(`${c.name} nécessite un espace Mariage.`);
  const tools=requiredTools(c);
  if(!allowed(p,tools))errors.push(`${c.name} : vérifiez les autorisations de ${tools.filter(k=>p.locks.includes(k)).map(toolName).join(', ')} dans ME.`);
 }
 function input(key:string,fn:()=>unknown){
  try{fact[key]=fn()}catch(err){errors.push((err as Error).message)}
 }
 if(f.steps.some(step=>getCapabilityById(step.capabilityId)?.inputs.includes('quantité')))input('quantité',()=>numberIn(s.quantity,'Quantité',1,100000,true));
 if(has('atelier.fiche')||has('atelier.visuel'))input('dimensions',()=>sizeOf(s));
 if(has('atelier.visuel')){
  fact.titre=titleOf(r,p);fact.style=r.design;
  if(contrast(r.design)<4.5)errors.push('Renforcez le contraste entre le texte et le fond.');
  if(/mini[ -]?site|site web/.test(words(r.intent)))warnings.push('Maquette graphique uniquement : ce SVG ne crée ni ne publie un site.');
 }
 if(has('atelier.matieres')){
  fact['matières']=s.materials;
  if(!s.materials.length)errors.push('Ajoutez au moins une fourniture.');
 }else if(has('atelier.fiche')&&s.materials.length&&fact.quantité){
  // Une fiche seule ne doit pas reprendre des quantités ou prix invalides.
  input('matières',()=>parts(s.materials,Number(fact.quantité)));
 }
 if(has('atelier.cout')||has('atelier.fiche')&&s.fee.trim())input('tarif',()=>money(s.fee,'Tarif par pièce (0 si gratuit)'));
 if(s.ceiling.trim())input('plafond',()=>money(s.ceiling,'Plafond de la série'));
 if(has('atelier.sequence')||has('atelier.fiche')&&s.daily.trim())input('cadence',()=>numberIn(s.daily,'Capacité par jour',.0001,1000000));
 if(s.days.trim())input('délai',()=>numberIn(s.days,'Délai maximal',1,100000,true));
 if(has('atelier.sequence')){
  fact['étapes']=s.steps;
  if(!s.steps.trim())errors.push('Décrivez au moins une étape de production.');
 }else if(s.days.trim())warnings.push('Délai déclaré, non simulé. Ajoutez la séquence de production pour le contrôler.');
 if(s.ceiling.trim()&&!has('atelier.cout')&&!has('atelier.repas'))warnings.push('Plafond déclaré, non simulé. Ajoutez le chiffrage pour le contrôler.');
 if(has('atelier.annuaire'))fact.besoin=r.intent;
 if(has('atelier.bilan'))fact.budget=w.budget;
 if(has('contrats.check_deadlines')){fact.contrats=w.contracts;fact.fondsDisponibles=computeBudgetTotals(w).remaining}
 if(has('atelier.repas')){
  input('effectif',()=>numberIn(r.guests,'Convives',1,2000,true));input('places',()=>numberIn(r.seats,'Places par table',1,500,true));input('prix du repas',()=>money(r.meal,'Prix du repas'));
 }
 if(has('budget.savings_plan'))input('objectifEconomieEur',()=>money(r.saving,'Économie visée'));
 if(has('planning.shift_timeline')){
  if(w.timeline.some(e=>e.id===r.event))fact.eventId=r.event;else errors.push('Choisissez un moment existant dans le calendrier.');
  input('deltaMinutes',()=>numberIn(r.delay,'Retard (minutes)',1,180,true));
 }
 if(has('atelier.programme'))fact.calendrier=w.timeline;
 if(has('atelier.fiche')&&!s.method.trim())warnings.push('Méthode non renseignée : à préciser avec le métier.');
 if(s.constraints.trim()||s.machines.trim())warnings.push('Les contraintes libres et les machines exigent une vérification humaine.');
 if(s.format.trim())warnings.push('Le format demandé est une indication. Seuls les formats locaux proposés sont générés.');
 const matched:string[]=[],completed:string[]=[];
 const run=executeFormula(p.snapshot,f,'simulate',{inputs:fact,errors,completed,resolve(c,v){
   const q=v.quantité as number;
   switch(c.id){
    case 'atelier.intention':return {conception:r.intent};
    case 'atelier.visuel':{
      const maquette=artwork(r,String(v.titre));detail('Gabarit',sizeOf(s).label,`SVG éditable · ${q} exemplaire${q>1?'s':''} prévu${q>1?'s':''}`);return {maquette};
    }
    case 'atelier.fiche':{
      detail('Série',`${q} unité${q>1?'s':''}`,sizeOf(s).label);return {fiche:titleOf(r,p)+'\n'+technical(s)};
    }
    case 'atelier.matieres':{
      const nomenclature=parts(v.matières as typeof s.materials,q);
      for(const m of nomenclature.supplies)detail(m.name,`${amount(m.total)} ${m.unit}`,m.cost===null?'Prix non renseigné':euro(m.cost));
      return {nomenclature};
    }
    case 'atelier.cout':{
      const chiffrage=estimate(v.nomenclature as ReturnType<typeof parts>,v.tarif as number,q);
      detail('Estimation',euro(chiffrage.total),`${euro(chiffrage.materiel)} de matières · ${euro(chiffrage.prestation)} de prestation`);
      if(typeof fact.plafond==='number'&&chiffrage.total>fact.plafond)throw Error(`Plafond de la série dépassé de ${euro(chiffrage.total-fact.plafond)}. Révisez les quantités ou les tarifs.`);
      if(w.profile.budgetCap&&chiffrage.total>computeBudgetTotals(w).remaining)warnings.push('Cette estimation dépasse le solde du budget. Aucun poste n’est ajouté.');
      return {chiffrage};
    }
    case 'atelier.sequence':{
      const seq=sequence(s,q);detail('Durée estimée',`${seq.needed} j`,`${s.daily} unités / jour`);
      if(seq.excess)throw Error(`Délai insuffisant : ${seq.needed} jours nécessaires, soit ${seq.excess} de trop.`);
      return {séquence:seq};
    }
    case 'atelier.annuaire':{
      matched.push(...sources.filter(x=>x.id!==p.id&&x.demo===p.isDemo&&!linkOf(p,x.id)?.detached&&matchesNeed(x,String(v.besoin)).length>0).map(x=>x.id));
      detail('Correspondances',`${matched.length} fiche${matched.length>1?'s':''}`,matched.length?'Disponibilités non vérifiées':'Aucun résultat dans cet annuaire.');
      return {correspondances:matched.length};
    }
    case 'atelier.repas':{
      const t=reception(w,v.effectif as number,v.places as number,v['prix du repas'] as number);
      detail('Repas',String(t.guests),euro(t.cost));detail('Tables',String(t.tables),`${v.places} places chacune`);
      if(!has('atelier.cout')&&typeof fact.plafond==='number'&&Math.round(t.cost*100)>Math.round(fact.plafond*100))throw Error(`Plafond des repas dépassé de ${euro(t.cost-fact.plafond)}.`);
      if(w.budget.some(l=>l.perGuestUnit))detail('Budget simulé',euro(t.total.actual),t.total.overBudget?'Plafond dépassé':'Poste traiteur compris');
      else if(w.profile.budgetCap)detail('Solde après repas',euro(t.total.remaining-t.cost),'Estimation si ce coût s’ajoute au budget actuel');
      if(w.tables.length&&w.tables.length<t.tables)warnings.push(`Prévoyez ${t.tables-w.tables.length} table(s) de plus à cette capacité.`);
      return {réception:{repas:t.guests,tables:t.tables,coût:t.cost}};
    }
    case 'atelier.bilan':{
      const b=computeBudgetTotals(w);
      if(!b.cap&&!w.budget.length)throw Error('Renseignez le budget de cet espace avant le bilan.');
      detail('Engagé',euro(b.actual),`Réglé : ${euro(b.paid)}`);if(b.cap)detail('Disponible',euro(b.remaining),`Sur ${euro(b.cap)}`);return {bilan:b};
    }
    case 'planning.shift_timeline':{
      const events=timetable(w,isPilot(p),{id:r.event,minutes:v.deltaMinutes as number});
      const shifted=events.filter(e=>e.deltaMinutes||e.status==='conflict');
      for(const e of shifted)detail(e.title,formatMinutes(e.recalculatedStartMinutes),`${formatMinutes(e.plannedStartMinutes)} avant · ${e.recalculatedDurationMinutes} min`);
      if(events.some(e=>e.status==='conflict'))warnings.push('Conflit horaire à revoir dans le calendrier.');
      return {timelineMiseAJour:events,evenementsDecales:shifted};
    }
    case 'atelier.programme':{
      const moments=timetable(w,isPilot(p));
      const music=forDisk(p).snapshot.wedding.music;
      if(!moments.length&&!music.length)throw Error('Ajoutez un moment au calendrier pour établir le programme.');
      for(const e of moments)detail(e.title,formatMinutes(e.recalculatedStartMinutes),`${e.recalculatedDurationMinutes} min`);
      for(const e of music)detail(e.title,formatMinutes(e.startMinutes),'Musique');
      return {programme:moments};
    }
    case 'budget.savings_plan':{
      if(!w.budget.length||!v.objectifEconomieEur)throw Error('Une économie nécessite un objectif positif et des postes de budget.');
      const plan=computeDetailedSavingsPlan(w,v.objectifEconomieEur as number);
      detail('Économie calculée',euro(plan.calculableTotal),`${euro(plan.hypotheticalTotal)} à négocier séparément`);
      return {pistesEconomie:plan,budgetProjete:computeBudgetTotals(w).actual-plan.calculableTotal};
    }
    case 'contrats.check_deadlines':{
      if(!w.contracts.length)throw Error('Aucun contrat dans cet espace.');
      const totals=computeContractTotals(w),due=w.contracts.filter(c=>c.status!=='signed'||c.amountDue>0);
      detail('À régler',euro(totals.amountDue),`Disponible : ${euro(v.fondsDisponibles as number)}`);
      for(const c of due)detail(c.title,c.dueDate,euro(c.amountDue));
      return {echeancesPrioritaires:due};
    }
    case 'atelier.dossier':return {dossier:true};
    default:throw Error('Adaptateur local absent : '+c.name+'.');
   }
 }});
 if(run.status==='blocked'&&errors!==run.logs)errors.push(...run.logs);
 // Ne pas conserver dans le résultat les tableaux et fiches lus dans la mémoire.
 const results=Object.fromEntries(['maquette','nomenclature','séquence','fiche','chiffrage'].filter(k=>k in fact).map(k=>[k,fact[k]])) as Results;
 const summary=[titleOf(r,p),r.intent,...details.map(d=>[d.label,d.value,d.note].filter(Boolean).join(' · ')),results.fiche,results.séquence?.steps.join('\n'),...warnings,'Simulation locale · aucun engagement, envoi ou paiement.',disclaimer].filter(Boolean).join('\n\n');
 const ready=!errors.length&&run.status==='ok'&&fact.dossier===true;
 return {projectId:p.id,revision:p.revision,stamp:JSON.stringify([f.steps,r,matched]),summary,results,details,completed,errors:[...new Set(errors)],warnings,people:ready?matched:[],ready};
}
export type Simulation=ReturnType<typeof simulate>;
// Les métiers restent libres dans chaque univers. Les opérations qui lisent le mariage
// (planning, budget, contrats...) ne peuvent pas servir à assembler un dossier local.
export function needsPointZero(p:Project,f:AimeFormula){
 const r=f.atelier?.request,wedding=kindOf(p)==='mariage';
 return !r||wantsMarriageFile(f.name,wedding)||wantsMarriageFile(r.intent,wedding)||
   wedding&&r.goals.some(k=>!MARRIAGE_FILE_GATE.localFiles.has(k));
}
export function deliver(ctx:StageContext,f:AimeFormula,before:Simulation,confirmed:boolean){
 if(needsPointZero(ctx.project,f))throw Error('Dossier mariage : passez par Point zéro. La simulation reste libre.');
 if(confirmed!==true||!before.ready||ctx.project.id!==before.projectId||ctx.project.revision!==before.revision)throw Error('Simulez à nouveau avant de valider.');
 const now=simulate(ctx,f);
 if(!now.ready||now.stamp!==before.stamp||now.summary!==before.summary)throw Error('Les données ont changé. Relancez la simulation.');
 return filesFor(f.atelier!.request,now.results,now.summary);
}
export function saveRecipe(p:Project,f:AimeFormula,replace?:string){
 if(!validRecipe(f)||!validateFormula(f).valid||!allowed(p,['souvenirs']))throw Error('Impossible d’enregistrer cette formule.');
 const prev=replace&&p.formulas.find(t=>t.id===replace&&t.atelier);
 if(replace&&!prev)throw Error('Formule introuvable.');
 const item={...f,id:replace||ident(),atelier:{request:structuredClone(f.atelier!.request),grants:[]}};
 return {...p,formulas:[item,...p.formulas.filter(x=>x.id!==item.id)]};
}
// Un accord actif autorise seulement une seconde autorisation explicite. Elle est
// liée à cette version de l’accord. Les valeurs du formulaire ne sont jamais lues.
export function agreement(from:Project,to:Project):Grant|undefined{
 if(from.id===to.id||from.isDemo!==to.isDemo)return;
 const link=[linkOf(to,from.id),linkOf(from,to.id)].find(l=>l&&!l.detached&&l.approvedAt);
 return link?{target:to.id,since:link.approvedAt}:undefined;
}
export type Template={format:'aime-formule-1';trade:Trade;goals:string[];design:Style};
export function template(f:AimeFormula):Template{
 if(!validRecipe(f))throw Error('Formule non reconnue.');
 const {trade,goals,design}=f.atelier!.request;
 return {format:'aime-formule-1',trade,goals:[...goals],design:{...design}};
}
export function shared(from:Project,to:Project){
 const link=agreement(from,to);
 if(!link||!allowed(from,['souvenirs']))return [];
 return from.formulas.filter(f=>f.enabled&&f.atelier?.grants.some(g=>g.target===to.id&&g.since===link.since)&&validRecipe(f)).map(template);
}
export function readTemplate(t:unknown,p:Project):Request{
 const value=t as Template;
 if(value?.format==='aime-formule-1'&&Object.keys(value).length===4&&isTrade(value.trade)&&validStyle(value.design)&&Array.isArray(value.goals)&&value.goals.length>0&&asGoals(value.goals).length===value.goals.length){
  const r=prepare(p,asGoals(value.goals).map(c=>c.name).join(' · '),value.trade);
  r.goals=[...value.goals];r.design={...value.design};graph(r,'Modèle');return r;
 }
 const local=t as {format?:string;request?:Request};
 if(local?.format==='aime-creation-1'&&validRequest(local.request)){
   const r=local.request;graph(r,'Gabarit');return r;
 }
 throw Error('Sélectionnez une formule ou un gabarit JSON d’AIME.');
}
