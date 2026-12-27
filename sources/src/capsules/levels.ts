import {BadgeCheck,BookOpen,CalendarDays,Files,FolderKanban,Layers,Lightbulb,Link2,ListChecks,PackageOpen,Settings2,ShieldCheck,SlidersHorizontal,Sparkles,UserRound,WandSparkles} from 'lucide-react';
import {cleanName,kindOf,profileOf} from './model';
import type {Shell} from '../wedding/context';
import type {groups} from './Circles';

// Références de navigation. Une couche lit sa valeur dans la mémoire courante ;
// les associations enregistrées ne contiennent que deux clés, jamais la valeur.
export function layers({project:p,agenda,circle}:Pick<Shell,'project'|'agenda'>&{circle:{state?:Shell['circle']['state']}}){
 const v=profileOf(p),w=p.snapshot.wedding,wedding=kindOf(p)==='mariage',person=v.kind==='personnelle';
 const count=(n:number,noun:string)=>n+' '+noun+(n>1?'s':'');
 const known=(v.acquired?.length??0)+v.talents.length;
 const people=circle.state?.ports.filter(port=>!port.pending)??[];
 const talents=[...new Set([...v.talents,...people.filter(port=>!port.participant).flatMap(port=>port.talents)])];
 const pending=p.snapshot.validations.filter(item=>item.status==='pending').length+(circle.state?.adjustments.length??0);
 const values=(items:(string|undefined)[],fallback:string)=>items.filter(Boolean).join(' · ')||fallback;
 const layer=(group:typeof groups[number],key:string,icon:typeof Sparkles,label:string,name:string,value:string,route:string)=>({group,key,icon,label,name,value,route});
 return [
  layer('AI','talents',Sparkles,'Talents','Talents et savoir-faire',values(talents,'Déclarez un savoir-faire à proposer.'),'studio/talents/talents'),
  layer('AI','services',PackageOpen,'Services','Prestations et services',values(v.offers.map(o=>o.name),'Ajoutez un service, sa durée et ses besoins.'),'studio/talents/services'),
  layer('AI','mobilisables',BadgeCheck,'Compétences','Compétences mobilisables',v.talents.length?count(v.talents.length,'compétence')+' dans AI'+(person?' sur '+known:'')+'.':'Choisissez une compétence de ME.','studio/talents/mobilisables'),
  layer('AI','formules',Layers,'Formules','Formules et associations',v.offers.length?count(v.offers.length,'formule'):'Associez des talents à une même offre.','studio/talents/formules'),
  layer('AI','possibilites',Lightbulb,'Possibilités','Nouvelles possibilités',values([v.resources,v.objectives],'Explorez les talents adaptés à vos besoins.'),'studio/talents/possibilites'),
  layer('+','organisation',Settings2,'Organisation','Organisation',values([cleanName(p.name),w.profile.venue],'Organisation'),'studio/organisation/organisation'),
  layer('+','calendrier',CalendarDays,'Calendrier','Calendrier',agenda.day.date||'Date à préciser','application/planning'),
  layer('+','connexions',Link2,'Connexions','Connexions',values(people.map(t=>t.name),'Aucune connexion validée.'),'studio/connexions'),
  layer('+','projets',FolderKanban,'Projets','Projets',values(circle.state?.participations.map(t=>t.name)??[],cleanName(p.name)),'studio/capsules'),
  layer('+','simulations',SlidersHorizontal,'Simulations','Simulations',circle.state?.preview?.link.name||'Essayer sans modifier les engagements.',wedding?'studio/preparatifs':'studio/connexions'),
  layer('+','decisions',ListChecks,'Décisions','Décisions',pending?count(pending,'décision')+' à relire.':'Aucune décision à relire.','application/decisions'),
  layer('ME','identite',UserRound,'Identité',person?'Identité et photo':'Identité et informations',cleanName(p.name),'studio/identite/identite'),
  layer('ME','parcours',BookOpen,'Parcours',person?'Parcours et expériences':'Objectifs et expériences',values([v.background,v.objectives],'Complétez votre histoire dans ME.'),'studio/identite/parcours'),
  layer('ME','acquis',WandSparkles,'Acquis','Compétences acquises',values([...(v.acquired??[]),...v.talents],'Aucune compétence renseignée.'),person?'studio/identite/acquis':'studio/talents/mobilisables'),
  layer('ME','documents',Files,'Documents','Documents et mémoire',values([p.docs.length?count(p.docs.length,'document'):'',p.snapshot.events.length?count(p.snapshot.events.length,'entrée')+' au journal':''],'Votre mémoire privée.'),'application/documents'),
  layer('ME','preferences',ShieldCheck,'Préférences','Préférences et confidentialité',v.publish.length?count(v.publish.length,'champ')+' partageable'+(v.publish.length>1?'s':'')+' sur autorisation.':'Champs privés.','studio/identite/preferences'),
 ];
}
