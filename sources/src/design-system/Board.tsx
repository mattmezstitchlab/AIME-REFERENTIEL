import {useRef,useState,type PointerEvent,type ReactNode} from 'react';
import {ArrowUp,ArrowUpRight,ChevronLeft,ChevronRight,Download,Expand,Maximize,Minimize,Minus,Plus,RotateCcw,SlidersHorizontal} from 'lucide-react';
import {num} from '../settings';
import {saveVector,useLab} from './reference';

export function Block({title,extra,children}:{title:string;extra?:ReactNode;children:ReactNode}){
 return <section className="ds-block"><div className="ds-block-head"><h3 className="ds-micro">{title}</h3>{extra}</div>{children}</section>;
}
export function Toggle({children,on,change,disabled=false}:{children:ReactNode;on:boolean;change:(on:boolean)=>void;disabled?:boolean}){
 return <button type="button" role="switch" aria-checked={on} disabled={disabled} className="ds-toggle" onClick={()=>change(!on)}><span>{children}</span><i aria-hidden="true"/></button>;
}
export function Range({label,value,change,min=0,max=100,step=1,display}:{label:string;value:number;change:(n:number)=>void;min?:number;max?:number;step?:number;display?:string}){
 return <input aria-label={label} aria-valuetext={display} className="ds-range" type="range" value={value} min={min} max={max} step={step} onChange={e=>change(+e.target.value)} style={{background:`linear-gradient(to right, var(--ink) ${(value-min)*100/(max-min)}%, var(--hair) 0)`}}/>;
}
export function Cycle({i,n,change,label}:{i:number;n:number;change:(i:number)=>void;label:string}){
 return <div className="ds-cycle"><button aria-label={label+' précédent'} onClick={()=>change((i+n-1)%n)}><ChevronLeft/></button><span className="ds-mono">{num(i+1)}<i>/</i>{num(n)}</span><button aria-label={label+' suivant'} onClick={()=>change((i+1)%n)}><ChevronRight/></button></div>;
}
export function Row({term,children}:{term:string;children:ReactNode}){return <div className="ds-line"><span>{term}</span><b>{children}</b></div>}
export function More({href,children}:{href:string;children:ReactNode}){return <a className="ds-more" href={href}>{children}<ArrowUpRight/></a>}
export function Option<K extends string>({value,change,items,label}:{value:K;change:(s:K)=>void;items:Record<K,string>;label:string}){
 return <div className="ds-options" role="group" aria-label={label}>{(Object.keys(items) as K[]).map(k=><button key={k} aria-pressed={k===value} onClick={()=>change(k)}>{items[k]}</button>)}</div>;
}
function Corners(){return <>{Array.from({length:4},(_,i)=><i aria-hidden="true" key={i} className={'ds-cross c'+i}/>)}</>}
export function Board({children,inspector,caption,under,vector=false,exportName,save,grid=true}:{children:ReactNode;inspector:ReactNode;caption?:ReactNode;under?:ReactNode;vector?:boolean;exportName?:string;save?:()=>void;grid?:boolean}){
 const {plate,expand,full,reset}=useLab();
 const page=useRef<HTMLElement>(null),panel=useRef<HTMLElement>(null),previous=useRef<HTMLElement|null>(null);
 function inspect(from:HTMLElement){
  const node=panel.current;if(!node)return;
  node.scrollTop=0;
  if(getComputedStyle(node.querySelector('.ds-back')!).display==='none')return;
  previous.current=from;
  requestAnimationFrame(()=>{node.querySelector<HTMLElement>('h2')?.focus({preventScroll:true});node.scrollIntoView({block:'start'})});
 }
 function rewind(){
  const target=previous.current?.isConnected?previous.current:page.current?.querySelector<HTMLElement>('h1');
  target?.focus({preventScroll:true});
  if(previous.current?.isConnected)target?.scrollIntoView({block:'center'});
  else page.current?.scrollIntoView({block:'start'});
 }
 const [zoom,scale]=useState(100),[offset,pan]=useState({x:0,y:0});
 const down=useRef<{x:number;y:number}|null>(null);
 const [notice,tell]=useState('');
 function frame(n=100){scale(n);pan({x:0,y:0})}
 function bound(x:number,y:number,el:HTMLElement){
  const margin=(zoom-100)/200;
  const limit=(v:number,d:number)=>Math.min(d*margin,Math.max(v,-d*margin));
  pan({x:limit(x,el.clientWidth),y:limit(y,el.clientHeight)});
 }
 function start(e:PointerEvent<HTMLDivElement>){
  if(zoom<=100||(e.target as Element).closest('[role=button],button,.ds-scrub'))return;
  down.current={x:e.clientX-offset.x,y:e.clientY-offset.y};e.currentTarget.setPointerCapture(e.pointerId);
 }
 function download(){
  try{
   if(save)save();else {
    const svg=(vector?page:panel).current?.querySelector<SVGSVGElement>('svg[data-drawing]');
    if(!svg)throw Error();saveVector(svg,plate.id);
   }
   tell('Fichier préparé');
  }catch{tell('Dessin indisponible. Réessayez.')}
  window.setTimeout(()=>tell(''),2800);
 }
 return <>
  <main className={'ds-board'+(vector?' ds-drawing-board':'')} ref={page}>
   <header className="ds-title"><div><div className="ds-micro ds-plate">Planche {num(plate.position)} <i/>{plate.rubrique}</div><h1 tabIndex={-1}>{plate.titre}</h1></div>
    <div className="ds-actions">{!vector&&<button className="ds-icon ds-jump" aria-label="Aller à l’inspecteur" onClick={e=>inspect(e.currentTarget)}><SlidersHorizontal/></button>}
    {(vector||exportName)&&<button className="ds-icon" aria-label={exportName||'Exporter en SVG'} title={exportName||'Exporter en SVG'} onClick={download}><Download/></button>}
    {vector&&<button className="ds-icon" aria-label={full?'Quitter la vue agrandie':'Agrandir la planche'} title={full?'Quitter la vue agrandie':'Agrandir la planche'} onClick={expand}>{full?<Minimize/>:<Maximize/>}</button>}
    {notice&&<output className="ds-notice">{notice}</output>}</div>
   </header>
   {vector?<>
    <div className={'ds-field'+(grid?' is-grid':'')+(zoom>100?' is-zoom':'')} tabIndex={zoom>100?0:undefined} aria-label="Planche vectorielle" onPointerDown={start}
       onPointerMove={e=>{if(down.current&&e.currentTarget.hasPointerCapture(e.pointerId))bound(e.clientX-down.current.x,e.clientY-down.current.y,e.currentTarget)}}
       onLostPointerCapture={()=>{down.current=null}}
       onKeyDown={e=>{if(e.target!==e.currentTarget||!e.key.startsWith('Arrow')||zoom<=100)return;e.preventDefault();bound(offset.x+(e.key==='ArrowLeft'?40:e.key==='ArrowRight'?-40:0),offset.y+(e.key==='ArrowUp'?40:e.key==='ArrowDown'?-40:0),e.currentTarget)}}>
     <Corners/><div className="ds-sheet" style={{transform:`translate(${offset.x}px,${offset.y}px) scale(${zoom/100})`}}>{children}</div>
    </div>
    {under}
    <div className="ds-floor"><div className="ds-caption">{zoom>100?'Glisser pour déplacer':caption}</div>
     <div className="ds-zoom"><button aria-label="Réduire" disabled={zoom<=50} onClick={()=>frame(zoom-25)}><Minus/></button><button aria-label="Échelle 100 %" title="Échelle 100 %" className="ds-mono" onClick={()=>frame()}>{zoom} %</button><button aria-label="Agrandir" disabled={zoom>=350} onClick={()=>frame(zoom+25)}><Plus/></button><i/><button aria-label="Recentrer" title="Recentrer" onClick={()=>frame()}><Expand/></button></div>
    </div>
   </>:<div className="ds-content" onClick={e=>{const row=(e.target as Element).closest<HTMLElement>('[data-inspect] button[aria-pressed]');if(row)inspect(row)}}>{children}</div>}
  </main>
  <aside ref={panel} className="ds-inspector" aria-label="Inspecteur">
   <div className="ds-inspector-head"><SlidersHorizontal/><h2 tabIndex={-1}>Inspecteur</h2><button className="ds-icon" onClick={reset} aria-label="Réinitialiser la planche" title="Réinitialiser la planche"><RotateCcw/></button><button className="ds-icon ds-back" onClick={rewind} aria-label="Retour à la planche" title="Retour à la planche"><ArrowUp/></button></div>
   {inspector}
  </aside>
 </>;
}
