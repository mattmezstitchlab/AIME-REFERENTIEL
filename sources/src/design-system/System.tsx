import {useEffect,useRef,useState,type ComponentType} from 'react';
import {ArrowUpRight,Box,ChevronRight,CircleDot,ClipboardCheck,Component,Compass,Cpu,Grid2X2,Layers3,Menu,Network,Orbit,RefreshCw,UsersRound,Workflow,X} from 'lucide-react';
import {AGENT_ORDER} from '../agentic/data/demoWedding';
import {CAPABILITY_REGISTRY,TRANSVERSAL_CAPABILITIES} from '../agentic/engine/capabilities';
import type {AgentId} from '../agentic/engine/types';
import {isTool} from '../wedding/presentation';
import {portal} from '../edition';
import {useSettings} from '../settings';
import {LaboratoryContext,library,pens,pillars,pilot,url,useLab,type Part,type Library} from './reference';
import {Sign} from './Ink';
import {Toggle} from './Board';
import {Dial,CircleFlow} from './Dial';
import {AssemblyView,Stacks} from './Assembly';
import {Foundations,Glyphs,Rose} from './Graphic';
import {Agents,Capabilities,Formulas,Engines,Audit} from './Register';
import './system.css';

const screens:Record<Part,ComponentType>={cadran:Dial,capsule:AssemblyView,couches:Stacks,flux:CircleFlow,fondations:Foundations,pictogrammes:Glyphs,rosace:Rose,agents:Agents,capacites:Capabilities,formules:Formulas,moteurs:Engines,audit:Audit};
const icons={cadran:CircleDot,capsule:Box,couches:Layers3,flux:Network,fondations:Compass,pictogrammes:Grid2X2,rosace:Orbit,agents:UsersRound,capacites:Component,formules:Workflow,moteurs:Cpu,audit:ClipboardCheck};
const totals:Partial<Record<Part,number>>={agents:AGENT_ORDER.length,capacites:CAPABILITY_REGISTRY.length,formules:pilot.formulas.length,moteurs:TRANSVERSAL_CAPABILITIES.length};
const title='AIME® — Agentic Design System — Architecture Intelligente de la Mémoire Ensemble.';
function Index({close}:{close?:()=>void}){
 const {plates,plate,fallback}=useLab();
 return <nav className="ds-index" aria-label="Planches du système">
  {close&&<div className="ds-index-top"><b>Planches</b><button className="ds-icon" aria-label="Fermer le menu" onClick={close}><X/></button></div>}
  {Array.from(new Set(plates.map(p=>p.rubrique))).map(group=><div key={group} className="ds-nav-group">
   {group!=='Révision'&&<h2 className="ds-micro">{group}</h2>}
   {plates.filter(p=>p.rubrique===group).map(item=>{
     const Icon=icons[item.id],count=totals[item.id];
     return <a key={item.id} href={url(item.id)} aria-current={plate.id===item.id?'page':undefined} onClick={close}><Icon/>{item.nom}
      {count?<small className="ds-mono">{count}</small>:item.id===plate.id?<ChevronRight className="ds-active-mark"/>:null}</a>;
   })}
  </div>)}
  {close&&<div className="ds-nav-group"><h2 className="ds-micro">AIME®</h2><a href="#/recit" onClick={close}>Découvrir<ArrowUpRight/></a><a href="#/application" onClick={close}>Ma capsule<ArrowUpRight/></a></div>}
  {fallback&&<small role="status">Catalogue en ligne indisponible. Édition intégrée.</small>}
 </nav>;
}
function Navigation(){
 const menu=useRef<HTMLDialogElement>(null);
 const {mono,monochrome}=useLab();
 return <>
  <header className="ds-mast">
   <button aria-label="Ouvrir les planches" className="ds-menu ds-icon" onClick={()=>menu.current?.showModal()}><Menu/></button>
   <a href="#/recit" className="ds-brand" aria-label="AIME · Découvrir" title="Découvrir AIME®"><Sign/><span>AIME<sup>®</sup></span></a>
   <div className="ds-name"><b>Agentic Design System</b><small>Architecture Intelligente de la Mémoire Ensemble.</small></div>
   <div className="ds-color-mode"><Toggle on={mono} change={monochrome}><span className="ds-dots" aria-hidden="true">{pillars.map(p=><i key={p} style={{background:`var(--ds-${p})`}}/>)}</span>Monochrome</Toggle></div>
   <a className="ds-return" href="#/application" aria-label="Ma capsule" title="Ma capsule"><span>Ma capsule</span><ArrowUpRight/></a>
  </header>
  <div className="ds-desktop-index"><Index/></div>
  <dialog className="ds-contents" ref={menu} aria-label="Sommaire" onClick={e=>{if(e.target===menu.current)menu.current.close()}}><Index close={()=>menu.current?.close()}/></dialog>
 </>;
}
export default function System(){
 const {path,pref,motion}=useSettings();
 const [book,store]=useState<Library>();
 const [error,fail]=useState(false),[attempt,retry]=useState(0);
 const defaultContrast=!!pref.contrast||matchMedia('(prefers-contrast: more)').matches;
 const [mono,monochrome]=useState(false),[strong,strengthen]=useState(defaultContrast);
 const [agent,pick]=useState<AgentId>('planning');
 const [revision,refresh]=useState(0),[full,focus]=useState(false),[density,dpi]=useState(window.devicePixelRatio||1);
 const target=path[2]||'',view=path[1]||'cadran',ready=!!book;
 useEffect(()=>{
  const controller=new AbortController(),signal=AbortSignal.any([controller.signal,AbortSignal.timeout(6500)]);
  async function load(){
   try{
    const local=await library(false,signal);
    if(!signal.aborted)store(local);
    if(portal||import.meta.env.VITE_PUBLICATIONS==='oui'){
     try{const data=await library(true,signal);if(!signal.aborted)store(data)}
     catch{if(!controller.signal.aborted)store({...local,fallback:true})}
    }
   }catch{if(!controller.signal.aborted)fail(true)}
  }
  void load();return()=>controller.abort();
 },[attempt]);
 useEffect(()=>{
  const old=document.title,theme=document.querySelector('meta[name=theme-color]'),color=theme?.getAttribute('content');
  document.title=title;theme?.setAttribute('content','#ffffff');
  const resize=()=>dpi(window.devicePixelRatio||1);
  const key=(e:KeyboardEvent)=>{if(e.key==='Escape')focus(false)};
  window.addEventListener('resize',resize);window.addEventListener('keydown',key);
  return()=>{document.title=old;if(color)theme?.setAttribute('content',color);window.removeEventListener('resize',resize);window.removeEventListener('keydown',key)};
 },[]);
 useEffect(()=>{
  const id=requestAnimationFrame(()=>{
    if(isTool(target))pick(target);
    focus(false);
    const jump=document.querySelector<HTMLButtonElement>('.ds-jump');
    if(target&&jump?.offsetWidth)jump.click();
    else document.querySelector<HTMLElement>('.ds-title h1')?.focus({preventScroll:true});
  });return()=>cancelAnimationFrame(id);
 },[view,target,ready]);
 if(!book)return <div className="ds-loading" role={error?'alert':'status'}><Sign/>{error?<><p>Le référentiel est indisponible.</p><button onClick={()=>{fail(false);retry(attempt+1)}}><RefreshCw/>Réessayer</button><a href="#/recit">Découvrir AIME®</a></>:'Ouverture des planches…'}</div>;
 const plate=book.plates.find(v=>v.id===view)??book.plates[0],Page=screens[plate.id];
 function reset(){
  if(['agents','pictogrammes','cadran'].includes(view))pick(isTool(target)?target:'planning');
  refresh(n=>n+1);if(plate.id==='fondations'){monochrome(false);strengthen(defaultContrast)}
  requestAnimationFrame(()=>{const h=document.querySelector<HTMLElement>('.ds-title h1');h?.focus({preventScroll:true});window.scrollTo(0,0)});
 }
 return <LaboratoryContext.Provider value={{...book,plate,target,agent,pick,mono,monochrome,strong,strengthen,full,expand:()=>focus(!full),reset}}>
  <div aria-label={title} className={'ds'+(!motion?' reduced':'')+(full?' ds-full':'')+(pref.large?' ds-large':'')} data-mono={mono} data-contrast={strong} data-page={plate.id} style={pens(mono,strong,density)}>
   <Navigation/><Page key={view+target+revision}/>
  </div>
 </LaboratoryContext.Provider>;
}
