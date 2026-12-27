import {lazy,Suspense,useState} from 'react';
import {ArrowRight,Layers3} from 'lucide-react';
import type {Assembly,Camera} from '../scene/viewer';
import {num} from '../settings';
import {Block,Board,Option,Row,Toggle,More} from './Board';
import {Axes,CapsulePlan,Core,Key,Mark} from './Ink';
import {levels,modules,url,useLab} from './reference';
const Volume=lazy(()=>import('./Volume'));
const states:Record<Assembly,string>={assembled:'Assemblé',separated:'Séparé',exploded:'Éclaté'};
const faces:Record<Camera,string>={front:'Face',side:'Profil',top:'Dessus',back:'Dos','34':'Trois quarts'};
const parts={rim:'Couronne',inner:'Lunette',light:'Filet',weave:'Rosace',touch:'Point zéro'};
const views={capsule:'Capsule',core:'Cœur CIRCLE +'};
const phrases={AI:'Talents et prestations','+':'Connexions et organisation',ME:'Identité et mémoire'};
function Dimension({a,b,y,caption}:{a:number;b:number;y:number;caption:string}){
 return <g className="ds-dimension"><path d={`M${a} ${y+12}v-95m0 83h${b-a}m0 12v-95 M${a+10} ${y-4}l-10 4 10 4 M${b-10} ${y-4}l10 4 -10 4`}/><text textAnchor="middle" fontSize="23" y={y-15} x={(a+b)/2}>{caption}</text></g>;
}
export function AssemblyView(){
 const [model,mode]=useState<keyof typeof views>('capsule');
 const [camera,look]=useState<Camera>('front'),[asm,position]=useState<Assembly>('assembled');
 const [wire,mesh]=useState(false),[axes,guide]=useState(true),[labels,label]=useState(true),[dimensions,dimension]=useState(true);
 const [part,identify]=useState<typeof modules[number]>();
 const whole=model==='capsule',open=asm!=='assembled',spread=asm==='exploded',shift=open?119:0;
 const half=526+shift;
 return <Board vector caption={<>{whole?'AI + ME':faces[camera]} <i/>{states[asm]}{wire?' · Filaire':''}</>} grid={axes} inspector={<>
  <Block title="Composant"><Option items={views} label="Composant" value={model} change={v=>{mode(v);if(v==='core'&&camera==='front')look('34')}}/></Block>
  <Block title="Point de vue"><div className="ds-views">{(['front','side','top','back','34'] as Camera[]).map(k=><button key={k} aria-pressed={(whole?'front':camera)===k} onClick={()=>{look(k);if(k!=='front')mode('core')}}>{faces[k]}</button>)}</div>
   <p>La capsule complète existe de face. Les autres vues montrent les cinq pièces modélisées du cœur.</p></Block>
  <Block title="Assemblage"><Option items={states} label="Assemblage" change={position} value={asm}/>
   {!whole&&spread&&(camera==='front'||camera==='back')&&<p>Les pièces se superposent dans cet axe. Passez de trois quarts pour lire la profondeur.</p>}
  </Block>
  <Block title="Tracé"><Toggle on={wire} change={mesh}>Filaire</Toggle><Toggle on={axes} change={guide}>Axes de construction</Toggle><Toggle on={labels} change={label}>Légendes</Toggle>{whole&&<Toggle on={dimensions} change={dimension}>Proportions</Toggle>}</Block>
  {whole?<Block title={part==='+'?'CIRCLE +':part??'Lecture du plan'}>{part&&<strong>{phrases[part]}</strong>}<p>Cotes relatives au diamètre du cœur (D). Aucune dimension de fabrication.</p><More href={url('couches',levels.find(v=>v.group===part)?.key)}>Explorer les couches</More></Block>:<Block title="Géométrie du modèle"><p>Anneau, lunette, anneau lumineux, fond de cavité et rosace. Le + est une commande de la face, sans volume modélisé.</p><More href={url('rosace')}>Détail de la rosace</More></Block>}
 </>}>
  <svg className="ds-vector" data-drawing="" viewBox="-728 -540 1456 1080" aria-label="Étude de la capsule et du cœur" role="group">
   {whole?<>
    <g transform={`translate(0 ${spread?-189:0})`}>
     {axes&&<><Axes w={699} h={spread?185:324}/>{[-333-shift,332+shift].map(x=><path key={x} className="ds-axes" d={`M${x} -162v324`}/>)}</>}
     {labels&&modules.map((m,i)=>{const x=(i-1)*(333+shift);return <text key={m} x={x} y={-211} fontSize="24" textAnchor="middle" className="ds-code">{m==='+'?'CIRCLE +':'MODULE '+m}</text>})}
     <CapsulePlan apart={open} wire={wire} partId={part} open={g=>identify(part===g?undefined:g)}/>
     {axes&&<><Mark x={-half}/><Mark x={half-1}/><Mark y={-158}/><Mark y={158}/></>}
     {dimensions&&<><Dimension a={-half} b={half-1} y={245} caption={`${((half*2-1)/316).toLocaleString('fr-FR',{maximumFractionDigits:3})} D`}/>{!spread&&<Dimension a={-158} b={158} y={369} caption="D"/>}</>}
    </g>
    {spread&&<g transform="translate(0 307)">{Object.entries(parts).map(([k,n],i)=><g key={k} transform={`translate(${(i-2)*281} 0)`}>{axes&&<Axes w={129}/>}<Core layer={k} radius={113} wire={wire}/>{labels&&<text y="165" textAnchor="middle" fontSize="25">{num(i+1)} · {n}</text>}</g>)}</g>}
   </>:<Suspense fallback={<text textAnchor="middle" fontSize="24">Lecture du modèle…</text>}><Volume asm={asm} camera={camera} wire={wire} axes={axes} labels={labels}/></Suspense>}
  </svg>
 </Board>;
}
export function Stacks(){
 const {target}=useLab();
 const [spread,open]=useState(100),[current,pick]=useState(levels.find(r=>r.key===target)??levels.find(r=>r.group==='+')!);
 const [wire,mesh]=useState(false),[axes,show]=useState(true),[names,label]=useState(true);
 const f=spread/100,pitch=1-.6*f;
 const split=(key:string)=>levels.filter(row=>row.group===key);
 function select(r:typeof current){pick(r);if(f<.45)open(100)}
 return <Board vector grid={axes} caption={<>{levels.length} couches <i/> {modules.length} modules</>}
  under={<div className="ds-deploy"><label htmlFor="deploy"><Layers3/>Déploiement</label><input id="deploy" className="ds-range" type="range" min="0" max="100" value={spread} onChange={e=>open(+e.target.value)} style={{background:`linear-gradient(to right, var(--ink) ${spread}%, var(--hair) 0)`}}/><output className="ds-mono">{spread} %</output></div>}
  inspector={<>
   <Block title="Couche sélectionnée"><h3>{current.group} · {current.label}</h3><p>{current.name}</p><Row term="Position">{split(current.group).indexOf(current)+1} / {split(current.group).length}</Row><p>Référence du Studio, sans lecture de votre mémoire.</p></Block>
   <Block title="Affichage"><Toggle on={wire} change={mesh}>Filaire</Toggle><Toggle on={axes} change={show}>Axes de construction</Toggle><Toggle on={names} change={label}>Légendes</Toggle></Block>
   <Block title="Nomenclature">{modules.map(g=><details key={g} open={g===current.group}><summary>{g==='+'?'CIRCLE +':g} · {split(g).length} couches</summary>{split(g).map(row=><button className="ds-related" aria-pressed={row.key===current.key} key={row.key} onClick={()=>select(row)}><row.icon/>{row.label}<ArrowRight/></button>)}</details>)}</Block>
  </>}>
  <svg className="ds-vector ds-stacks" viewBox="-535 -352 1070 695" data-drawing="" role="group" aria-label="AI, CIRCLE + et ME alignés">
   {axes&&<Axes w={509} h={298}/>}
   {modules.map((g,n)=>{
    const rows=split(g);
    return <g key={g} data-part={g} transform={`translate(${(n-1)*315} 0)`}>
     {axes&&<path className="ds-axes" d="M0 -261V263"/>}
     <text y="-302" textAnchor="middle" fontSize="31">{g==='+'?'CIRCLE +':g}</text>
     {rows.map((row,i)=>{
      const y=(1-f)*i*2.4+f*((i-(rows.length-1)/2)*71+6),edge=135*pitch,active=row.key===current.key;
      const element=<g transform={`translate(0 ${y})`} data-layer-id={row.key}>
       <path d={`M-135 0v16a135 ${edge} 0 0 0 270 0V0`} className="ds-contour" fill={wire?'none':'white'}/>
       <path d={`M-135 11a135 ${edge} 0 0 0 270 0`} className="ds-construction"/>
       <g transform={`scale(1 ${pitch})`}>
        <circle r="135" className="ds-ring ds-contour" fill={wire?'none':'white'}/>
        <circle r="128" className="ds-detail"/><circle r="118" className="ds-construction"/>
        {!i&&(g==='+'?<Core radius={.864*158} wire={wire}/>:<text textAnchor="middle" y={f>.25?5:24} fontSize="74">{g}</text>)}
        {active&&<circle r="138" className="ds-actif ds-hot"/>}
       </g>
       {names&&f>.74&&<text className="ds-on-paper" y={!i&&g==='+'?-edge-18:edge-13} fontWeight={active?620:430} textAnchor="middle" fontSize="21">{row.label}</text>}
      </g>;
      return i&&f<.32?<g key={row.key}>{element}</g>:<Key key={row.key} label={g+' · '+row.name} pressed={active} action={()=>select(row)}>{element}</Key>;
     }).reverse()}
     <text textAnchor="middle" className="ds-code" y="302" fontSize="21">{num(rows.length)} COUCHES</text>
    </g>;
   })}
  </svg>
 </Board>;
}
