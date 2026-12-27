import {useEffect,useRef,useState,useMemo,type PointerEvent,type ReactNode} from 'react';
import {ArrowRight,ArrowUpRight,Pause,Play,Radio,RotateCw} from 'lucide-react';
import {AGENT_ORDER} from '../agentic/data/demoWedding';
import {PILLAR_LABELS} from '../agentic/design/tokens';
import type {AgentId} from '../agentic/engine/types';
import {formatMinutes,minutesToAngle} from '../agentic/engine/radial';
import {linksOf,toolName} from '../wedding/presentation';
import {sceneTrial,shares,sourcesOf,type Field} from '../capsules/model';
import {coordinate,type Lens} from '../capsules/circle';
import {useSettings,num} from '../settings';
import {agents,angle,pilot,polar,ticks,tone,url,useLab} from './reference';
import {Board,Block,Toggle,Range,Cycle,Option} from './Board';
import {Core,Medallion,Key,Mark,CapsulePlan} from './Ink';

function Hands({time}:{time:number}){
 return <g className="ds-hands" strokeLinejoin="round">
  <g transform={`rotate(${minutesToAngle(time)+90})`}><path fill="white" className="ds-principal" d="M-10 -50L-6 -198L0 -223L6 -198L10 -50Z"/><path className="ds-contour" d="M0 -64V-200"/></g>
  <g transform={`rotate(${time%60*6})`}><path className="ds-contour" fill="white" d="M-5 -50L-3 -239L0 -279L3 -239L5 -50Z"/><path className="ds-principal" d="M0 -59V-264"/></g>
 </g>;
}
function TimeScale({read,labels,compact}:{read?:(n:number)=>void;labels:boolean;compact:boolean}){
 function sample(e:PointerEvent<SVGCircleElement>){
  const matrix=e.currentTarget.getScreenCTM();if(!matrix)return;
  const point=new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse());
  const number=Math.round((Math.atan2(point.y,point.x)/Math.PI*180+90)/2.5+144)%144;
  read?.(ticks[number].minutes);
 }
 return <g className="ds-crown">
  <circle r="300" className="ds-principal"/><circle r="306" className="ds-construction"/>
  <circle r="267" className="ds-detail"/>
  {ticks.map(t=><line data-crown-tick={t.index} key={t.index} className={t.isQuarterDay?'ds-principal':t.isHour?'ds-picto':'ds-detail'} x1={t.x1} x2={t.x2} y1={t.y1} y2={t.y2}/>)}
  {labels&&ticks.filter(t=>t.index%12===0).map(t=>{const p=polar(244,t.angle);return <g key={t.index} transform={`translate(${p.x} ${p.y})`}><circle r={compact?21:18} fill="white" stroke="none"/><text className="ds-figures" textAnchor="middle" fontSize={compact?28:23} y={compact?10:8}>{num(t.minutes/60)}</text></g>})}
  {read&&<circle r="269" className="ds-scrub" fill="none" stroke="transparent" strokeWidth="76" onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);sample(e)}} onPointerMove={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId))sample(e)}}><title>Régler l’heure sur la couronne</title></circle>}
 </g>;
}
function Label({id,compact}:{id:AgentId;compact:boolean}){
 const a=angle(id),p=polar(495,a);
 const side=p.x>10?'start':p.x< -10?'end':'middle';
 const x=compact?polar(400,a).x:p.x;
 const y=compact?polar(400,a).y+(p.y< -2?-86:108):p.y+8;
 return <text textAnchor={compact?'middle':side} className="ds-instrument-label" x={x} y={y} fontSize={compact?31:25}>{toolName(id)}</text>;
}
const flags={axes:'Axes de construction',ticks:'Graduations',hands:'Aiguilles',connections:'Connexions',labels:'Légendes',capsule:'Capsule AI + ME'};
const modes={ensemble:'Ensemble',convergence:'Convergence',distribution:'Distribution'};
type Visible=Record<keyof typeof flags,boolean>;
const base:Visible={axes:true,ticks:true,hands:true,connections:true,labels:true,capsule:false};
function Face({time,options,read,receivers,run=0,onReplay,children}:{time:number;options:Visible;read?:(n:number)=>void;receivers?:AgentId[];run?:number;onReplay?:()=>void;children?:ReactNode}){
 const {agent,pick}=useLab();
 const root=useRef<SVGGElement>(null);
 const [compact,compactMode]=useState(false);
 useEffect(()=>{
  const svg=root.current?.ownerSVGElement;if(!svg)return;
  const resize=()=>compactMode((svg.getScreenCTM()?.a??1)*123.5<43);
  const observer=new ResizeObserver(resize);observer.observe(svg);resize();return()=>observer.disconnect();
 },[]);
 const flux=!!receivers;
 const links=receivers??linksOf(agent,pilot)!.direct.map(d=>d.agentId);
 const show=options.connections;
 return <g ref={root} className="ds-face">
  <circle r="400" fill="white" className="ds-contour"/>
  <circle r="393" className="ds-construction"/>
  {options.axes&&<g className="ds-axes">
   <circle r="462"/><circle r="337.5"/>
   {AGENT_ORDER.map(id=>{const a=angle(id),p=polar(477,a),t=polar(462,a);return <g key={id}><path d={`M0 0L${p.x} ${p.y}`}/><Mark x={t.x} y={t.y} size={5}/></g>})}
   <path d="M-611 0H611M0 -472V472"/>
  </g>}
  {AGENT_ORDER.map(id=>{const a=angle(id)+15,p=polar(397,a);return <g key={id} transform={`translate(${p.x} ${p.y}) rotate(${a+90})`}><circle r="5" fill="white" className="ds-detail"/><path d="M0 -3v6" className="ds-construction"/></g>})}
  <circle r="217" className="ds-construction ds-orbital"/>{!flux&&<circle r="183" className="ds-construction ds-orbital"/>}
  {show&&<g key={agent+':'+run} className="ds-circuit" style={tone(agents[agent].pillar)}>
   {AGENT_ORDER.map(id=>{
    const chosen=!flux&&id===agent,connected=links.includes(id),a=angle(id),lit=connected||chosen;
    const r=options.capsule?55:flux?151:122;
    const path=chosen?`M0 -331L0 -${r}`:`M0 -${r}L0 -331`;
    return <g key={id} transform={`rotate(${a+90})`} style={flux?tone(agents[id].pillar):undefined} className={lit?'is-linked':'is-free'}>
     <path className="ds-spoke" d={path}/>
     {lit&&<>
      <path d={path} pathLength={1} className={'ds-current '+(chosen?'is-input':'is-output')+(run?' ds-passing':'')}/>
      {!flux&&<circle cy="-183" r={chosen?6:4.8} fill="white" className="ds-contour"/>}
      <circle cy="-317" r={chosen?6:4.8} className="ds-pin"/>
      {(flux||run>0)&&<path className="ds-arrow" d={flux?'M-7 -229L0 -246L7 -229Z':chosen?'M-5 -151L0 -142L5 -151':'M-5 -198L0 -207L5 -198'}/>}</>}
    </g>;
   })}
  </g>}
  {options.hands&&<Hands time={time}/>}
  {options.ticks&&<TimeScale read={read} labels={!flux&&options.labels} compact={compact}/>}
  {children}
  {options.labels&&<text className="ds-zero" textAnchor="middle" fontSize={compact?21:17} y={flux?190:163}>POINT ZÉRO</text>}
  {flux&&!onReplay?<Core radius={151}/>:<Key label={flux?'Rejouer depuis le cœur':'Découvrir les flux CIRCLE +'} action={onReplay??(()=>{location.hash=url('flux')})}>
   {options.capsule?<g className="ds-dial-modules" transform={`scale(${460/1096})`}><CapsulePlan/></g>:<Core radius={flux?151:122}/>}
  </Key>}
  {AGENT_ORDER.map(id=>{
    const point=polar(400,angle(id)),on=flux?links.includes(id):id===agent;
    return <g key={id} data-tool={id} style={tone(agents[id].pillar)}>
     <Key label={toolName(id)} pressed={flux?undefined:on} action={()=>{pick(id);if(flux)location.hash=url('agents',id)}} kind={on?'is-selected':''}>
      <g transform={`translate(${point.x} ${point.y})`}><Medallion id={id} selected={on} small={compact} ticks={options.ticks}/></g>
      {options.labels&&<Label id={id} compact={compact}/>}
     </Key>
    </g>;
  })}
 </g>;
}
function Instrument(){
 const {agent,pick}=useLab(),row=agents[agent];
 return <Block title="Instrument" extra={<Cycle label="Instrument" n={AGENT_ORDER.length} i={AGENT_ORDER.indexOf(agent)} change={n=>pick(AGENT_ORDER[n])}/>}>
  <a className="ds-selected" href={url('agents',agent)} aria-label={'Fiche agent · '+toolName(agent)} style={tone(row.pillar)}>
   <svg aria-hidden className="ds-vector" viewBox="-69 -69 138 138"><Medallion id={agent}/></svg>
   <span aria-live="polite"><b>{toolName(agent)}</b><small><i/>{PILLAR_LABELS[row.pillar]}</small></span><ArrowUpRight/>
  </a>
 </Block>;
}
export function Dial(){
 const [options,set]=useState(base),[time,setTime]=useState(1210),[playing,play]=useState(false),[run,again]=useState(0);
 const {agent}=useLab();
 const {motion}=useSettings();
 function read(n:number){play(false);setTime(n);if(!options.hands)set({...options,hands:true})}
 useEffect(()=>{
  if(!playing)return;
  const timer=setInterval(()=>setTime(n=>(n+10)%1440),800);return()=>clearInterval(timer);
 },[playing]);
 const display=formatMinutes(time).replace('h',':');
 const related=linksOf(agent,pilot)!.direct;
 return <Board vector grid={options.axes} caption={<><span>{AGENT_ORDER.length} instruments</span><i/><span>{ticks.length} graduations</span><i/><span>24 h</span></>} inspector={<>
   <Instrument/>
   <Block title="Affichage">{(Object.keys(flags) as (keyof Visible)[]).map(k=><Toggle key={k} on={options[k]} change={v=>{set({...options,[k]:v});if(k==='hands'&&!v)play(false)}}>{flags[k]}</Toggle>)}</Block>
   <Block title="Cycle temporel" extra={<output className="ds-mono ds-time">{display}</output>}>
    <div className="ds-clock"><button className="ds-play" onClick={()=>{play(!playing);if(!options.hands)set({...options,hands:true})}} aria-label={playing?'Suspendre le cycle':'Lire le cycle'}>{playing?<Pause/>:<Play/>}</button>
     <div><Range label="Heure du cadran" display={formatMinutes(time)} value={time} max={1430} step={10} change={read}/><div className="ds-endpoints"><span>00 h</span><span>12 h</span><span>24 h</span></div></div>
    </div>
   </Block>
   <Block title="Flux de données"><button className="ds-action" onClick={()=>{set({...options,connections:true});again(n=>n+1)}}><Radio/>{run?'Rejouer le flux':'Simuler un flux'}</button>
    {!!run&&options.connections&&<div className="ds-relations" role="status"><p>{toolName(agent)} → CIRCLE +</p>{related.map(t=><a key={t.agentId} href={url('agents',t.agentId)} title={t.reason}>{toolName(t.agentId)} <ArrowUpRight/></a>)}<small>Simulation visuelle{motion?'':' sans animation'}. Aucun envoi.</small></div>}
   </Block>
  </>}>
   <svg className="ds-vector ds-watch" data-drawing="" viewBox="-658 -522 1316 1044" role="group" aria-label="Cadran à douze instruments, vingt-quatre heures">
    <Face time={time} options={options} read={read} run={run}/>
   </svg>
 </Board>;
}
export function CircleFlow(){
 const {providers}=useLab();
 const directory=useMemo(()=>sourcesOf([],providers),[providers]);
 const [id,choose]=useState(directory.find(s=>s.id==='photo')?.id??directory[0].id);
 const [mode,filter]=useState<Lens>('ensemble'),[muted,exclude]=useState<Field[]>([]),[run,replay]=useState(0);
 const source=directory.find(s=>s.id===id)??directory[0];
 const port=useMemo(()=>{
   const trial=sceneTrial(pilot,source);trial.fields=trial.fields.filter(k=>!muted.includes(k));
   return coordinate(pilot,[pilot],directory,trial).ports.find(p=>p.id===source.id);
 },[source,directory,muted]);
 const tools=port?.tools??[];
 function select(k:string){choose(k);exclude([]);replay(n=>n+1)}
 const candidates=directory.slice(0,4);if(!candidates.includes(source))candidates.splice(3,1,source);
 const receivers=mode==='convergence'?[]:tools;
 const pulse=()=>{if(tools.length)replay(n=>n+1)};
 return <Board vector caption={<>CIRCLE + <i/> Simulation locale</>} inspector={<>
  <Block title="Point de vue"><Option items={modes} label="Flux affiché" value={mode} change={filter}/></Block>
  <Block title="Capsule source"><select className="ds-choice" aria-label="Capsule source" value={id} onChange={e=>select(e.target.value)}>{directory.map(s=><option key={s.id} value={s.id}>{s.role} · {s.name}</option>)}</select>
  <p>Annuaire de démonstration. Aucun accord, envoi ni réservation.</p></Block>
  <Block title="Champs simulés">{source.access.map(k=><Toggle key={k} on={!muted.includes(k)} change={on=>{exclude(on?muted.filter(x=>x!==k):[...muted,k]);replay(n=>n+1)}}>{shares[k]}</Toggle>)}</Block>
  <Block title="Distribution"><button className="ds-action ds-pulse" disabled={!tools.length} onClick={pulse}><RotateCw/> Rejouer le flux</button>
  <div className="ds-relations" aria-live="polite">{tools.map(t=><a key={t} href={url('agents',t)}>{toolName(t)}<ArrowUpRight/></a>)}{!tools.length&&<p>Aucun champ distribué.</p>}{port?.derived.map(row=><p key={row.tool}>{row.detail}</p>)}</div></Block>
 </>}>
  <svg className="ds-vector ds-flow" data-drawing="" data-direction={mode} viewBox="-658 -824 1316 1360" role="group" aria-label="Convergence et distribution par CIRCLE +">
   <Face time={0} options={{...base,hands:false,axes:false,labels:true}} receivers={receivers} run={run+1} onReplay={tools.length?pulse:undefined}>
   {candidates.map((s,i)=>{
    // Arrivée dans les intervalles de 15° : le fil d’entrée ne traverse aucun instrument.
    const slot=i-(candidates.length-1)/2,x=slot*315,on=s.id===source.id;
    const a=slot*30-90,k=polar(575,a),p=polar(455,a),end=polar(160,a);
    const curve=`M${x} -675 C${x} -590 ${k.x} ${k.y} ${p.x} ${p.y} L${end.x} ${end.y}`;
    return <g key={s.id} style={tone('intelligente')}>
     {mode!=='distribution'&&<path d={curve} pathLength="1" key={run} className={on&&tools.length?'ds-incoming ds-animate':'ds-potential'} pointerEvents="none"/>}
     {mode!=='distribution'&&on&&tools.length>0&&<path transform={`rotate(${a+90})`} d="M-7 -173L0 -156L7 -173Z" className="ds-arrow"/>}
     <Key label={s.role} pressed={on} action={()=>select(s.id)} kind={on?'is-selected':''}><text x={x} y="-770" textAnchor="middle" fontSize="30">{s.role.split(' · ')[0]}</text><g transform={`translate(${x} -710) scale(.232)`}><CapsulePlan tiny selected={on}/></g></Key>
    </g>;
   })}
   </Face>
  </svg>
  </Board>;
}
export function DialLink(){return <a href={url('cadran')} className="ds-action">Voir le cadran <ArrowRight/></a>}
