import {createContext,useContext,type CSSProperties} from 'react';
import {z} from 'zod';
import {AGENT_ORDER} from '../agentic/data/demoWedding';
import {AIME_COLORS,PILLAR_LABELS,type AimePillar} from '../agentic/design/tokens';
import {CAPABILITY_REGISTRY,TRANSVERSAL_CAPABILITIES} from '../agentic/engine/capabilities';
import type {AgentId} from '../agentic/engine/types';
import {createDemoProject} from '../agentic/engine/projectFactory';
import {agentIndexToAngle,generateCrownTicks,polarToCartesian} from '../agentic/engine/radial';
import {validateFormula} from '../agentic/engine/formulaEngine';
import {agendaFor,examples,type CatalogRow} from '../capsules/model';
import {layers} from '../capsules/levels';
import {catalogue,type Family} from '../atelier/catalogue';
import {adapt} from '../wedding/local';
import {portal} from '../edition';
import {download} from '../settings';

export const parts=z.enum(['cadran','capsule','couches','flux','fondations','pictogrammes','rosace','agents','capacites','formules','moteurs','audit']);
export type Part= z.infer<typeof parts>;
const plate=z.object({id:parts,position:z.number().int().positive(),nom:z.string().min(1),rubrique:z.string().min(1),titre:z.string().min(1),source:z.string(),constat:z.string()});
export type Plate=z.infer<typeof plate>;
export type Library={plates:Plate[];providers:CatalogRow[];families:Family[];fallback:boolean};
export async function library(remote:boolean,signal:AbortSignal):Promise<Library>{
 const online=remote&&(portal||import.meta.env.VITE_PUBLICATIONS==='oui');
 const [r,providers,families]=await Promise.all([
  fetch(online?'/api/planches':'/planches.json',{signal}),examples(remote),catalogue(remote,signal)
 ]);
 if(!r.ok)throw Error('Planches inaccessibles');
 const plates=plate.array().length(parts.options.length).parse(await r.json()).sort((a,b)=>a.position-b.position);
 if(!plates.every((p,i)=>p.id===parts.options[i])||!providers.length)throw Error('Référentiel incomplet');
 return {plates,providers,families,fallback:false};
}
export interface Laboratory extends Library {
 plate:Plate; target:string; agent:AgentId; pick:(id:AgentId)=>void; reset:()=>void;
 full:boolean; expand:()=>void; mono:boolean; monochrome:(v:boolean)=>void; strong:boolean; strengthen:(v:boolean)=>void;
}
export const LaboratoryContext=createContext<Laboratory|null>(null);
export function useLab(){return useContext(LaboratoryContext)!}
export const url=(part:Part,key?:string)=>'#/design-system/'+part+(key?'/'+encodeURIComponent(key):'');

// Modèle isolé de référence ; aucun montage de Workspace, aucun accès aux projets sauvegardés.
export const pilot=adapt(createDemoProject());
export const {agents}=pilot.snapshot;
export const levels=layers({project:pilot,agenda:agendaFor(pilot,[pilot]),circle:{}});
export const modules=Array.from(new Set(levels.map(row=>row.group)));
export const ticks=generateCrownTicks(0,0,267,316,144);
export const angle=(id:AgentId)=>agentIndexToAngle(AGENT_ORDER.indexOf(id),AGENT_ORDER.length);
export const polar=(r:number,a:number)=>polarToCartesian(0,0,r,a);
export const pillars=Object.keys(PILLAR_LABELS) as AimePillar[];
export const statuses={operationnel:'Opérationnel',simule:'Simulé',a_connecter:'À connecter'};
export const rules={auto:'Interne',validation:'Validation humaine',bloque:'Bloqué'};
export const strokes={
 construction:[.5,'Construction géométrique'], detail:[.75,'Détails secondaires'], contour:[1,'Contours structurels'],
 picto:[1.5,'Pictogrammes'], principal:[2,'Éléments principaux'], actif:[2.5,'Sélection active']
} as const;
// CSS px, sans conversion en taille physique. Le contraste est une correction optique, non un autre gabarit.
export function pens(mono:boolean,strong:boolean,density:number){
 const css:Record<string,string>={};
 for(const [id,[n]] of Object.entries(strokes))css['--ds-'+id]=Math.max(.5/Math.max(.5,density),n*(strong?1.28:1))+'px';
 for(const id of pillars)css['--ds-'+id]=mono?'#000000':AIME_COLORS[id];
 return css as CSSProperties;
}
export const tone=(name:AimePillar)=>({'--signal':`var(--ds-${name})`}) as CSSProperties;
export function checkReference(){
 const caps=CAPABILITY_REGISTRY,flows=TRANSVERSAL_CAPABILITIES,models=pilot.formulas;
 const repeats=(items:string[])=>items.length-new Set(items).size;
 const known=new Set(caps.map(c=>c.id));
 const orphans=[...flows.flatMap(f=>f.reusedCapabilityIds),...models.flatMap(f=>f.steps.map(s=>s.capabilityId))].filter(key=>!known.has(key));
 const problems=models.filter(f=>!validateFormula(f).valid);
 const double=repeats(caps.map(c=>c.id))+repeats(flows.map(f=>f.id))+repeats(models.map(m=>m.id))+repeats(levels.map(t=>t.key));
 return [
  {label:'Positions du cadran',value:`${AGENT_ORDER.length} × 30°`,ok:AGENT_ORDER.length===12&&AGENT_ORDER.every((k,i)=>agents[k].index===i&&angle(k)===-90+i*30)},
  {label:'Couronne temporelle',value:`${ticks.length} × 10 min`,ok:ticks.length===144&&ticks.every((t,i)=>t.minutes===i*10)},
  {label:'Couches par module',value:modules.map(m=>levels.filter(r=>r.group===m).length).join(' / '),ok:levels.length===16&&modules.length===3},
  {label:'Clés en double par registre',value:String(double),ok:!double},
  {label:'Capacités sans agent',value:String(caps.filter(c=>!agents[c.agentId]).length),ok:caps.every(c=>!!agents[c.agentId])},
  {label:'Références de capacité absentes',value:String(orphans.length),ok:!orphans.length},
  {label:'Formules valides',value:`${models.length-problems.length} / ${models.length}`,ok:!problems.length},
 ];
}
// Exporter uniquement le dessin de référence. Les attributs d’interface, les classes et les événements ne voyagent pas.
export function saveVector(svg:SVGSVGElement,name:string){
 const copy=svg.cloneNode(true) as SVGSVGElement;
 const sources=[svg,...svg.querySelectorAll('*')],targets=[copy,...copy.querySelectorAll('*')];
 const attrs=['stroke','stroke-width','vector-effect','stroke-linecap','stroke-linejoin','stroke-dasharray','fill','opacity','paint-order','font-size','font-weight','font-family','letter-spacing','text-anchor','dominant-baseline','visibility','display'];
 sources.forEach((node,i)=>{
  const dest=targets[i],style=getComputedStyle(node);
  for(const a of Array.from(dest.attributes))if(/^(class|style|role|tabindex|focusable|on|aria-|data-)/i.test(a.name))dest.removeAttribute(a.name);
  for(const key of attrs){
   const v=style.getPropertyValue(key);
   if(v&&(!v.includes('url(')))dest.setAttribute(key,v);
  }
  if(node instanceof SVGSVGElement&&i){dest.setAttribute('width',style.width);dest.setAttribute('height',style.height)}
 });
 copy.querySelectorAll('[visibility="hidden"],[display="none"],title').forEach(el=>el.remove());
 copy.setAttribute('xmlns','http://www.w3.org/2000/svg');
 const vb=svg.viewBox.baseVal,scale=svg.hasAttribute('width')?svg.width.baseVal.value/vb.width:Math.max(1,680/vb.width);
 copy.setAttribute('width',String(Math.round(vb.width*scale)));copy.setAttribute('height',String(Math.round(vb.height*scale)));
 const bg=document.createElementNS('http://www.w3.org/2000/svg','rect');
 Object.entries({width:vb.width,height:vb.height,x:vb.x,y:vb.y,fill:'white',stroke:'none'}).forEach(([k,v])=>bg.setAttribute(k,String(v)));
 copy.prepend(bg);
 download('aime-'+name+'.svg',new XMLSerializer().serializeToString(copy),'image/svg+xml;charset=utf-8');
}
