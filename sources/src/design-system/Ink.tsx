import {type ReactNode,type KeyboardEvent} from 'react';
import {Weave} from '../components/Capsule';
import {ToolIcon} from '../components/ToolIcon';
import type {AgentId} from '../agentic/engine/types';
import {toolName} from '../wedding/presentation';
import {polar} from './reference';

export function Mark({x=0,y=0,size=10}:{x?:number;y?:number;size?:number}){
 return <path className="ds-construction" d={`M${x-size} ${y}h${size*2}M${x} ${y-size}v${size*2}`}/>;
}
export function Axes({w,h=w}:{w:number;h?:number}){
 return <g className="ds-axes" aria-hidden="true"><path d={`M${-w} 0H${w}M0 ${-h}V${h}`}/><Mark x={-w}/><Mark x={w}/><Mark y={-h}/><Mark y={h}/></g>;
}
export function Mesh({size=108}:{size?:number}){
 return <g transform={`scale(${size/108}) translate(-588 -380)`} className="ds-weave"><Weave id="ds-ink"/></g>;
}
export function Sign(){
 return <svg viewBox="-113 -113 226 226" aria-hidden="true" className="ds-sign"><Mesh/></svg>;
}
// Les cinq groupes utilisent les rayons et les centres du Disc original (origine ramenée à 0,0).
export function Core({radius=158,wire=false,layer='all',signal=false}:{radius?:number;wire?:boolean;layer?:string;signal?:boolean}){
 const show=(key:string)=>layer==='all'||key===layer;
 const paper=wire?'none':'white';
 return <g transform={`scale(${radius/158})`} className="ds-core">
  {show('rim')&&<g><circle r="158" fill={paper} className="ds-principal"/><circle r="153" className="ds-construction"/><circle r="144" className="ds-detail"/></g>}
  {show('inner')&&<g><circle r="122" fill={paper} className="ds-contour"/><circle r="113" className="ds-detail"/></g>}
  {show('light')&&<g><circle r="133" className={signal?'ds-principal ds-hot':'ds-contour'}/><circle r="129.5" className="ds-construction"/></g>}
  {show('weave')&&<Mesh/>}
  {show('touch')&&<g><circle r="46" fill={paper} className="ds-contour"/><path className="ds-actif" strokeLinecap="round" d="M-25 0h50M0 -25v50"/></g>}
 </g>;
}
export function Key({label,pressed,action,children,kind=''}:{label:string;pressed?:boolean;action:()=>void;children:ReactNode;kind?:string}){
 function press(e:KeyboardEvent<SVGGElement>){
  if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!e.repeat)action();return}
  if(!e.key.startsWith('Arrow'))return;
  e.preventDefault();const list=Array.from(e.currentTarget.ownerSVGElement!.querySelectorAll<SVGGElement>('g[role=button]'));
  list[(list.indexOf(e.currentTarget)+list.length+(['ArrowDown','ArrowRight'].includes(e.key)?1:-1))%list.length]?.focus();
 }
 return <g tabIndex={0} role="button" aria-label={label} aria-pressed={pressed} className={'ds-key '+kind} onClick={action} onKeyDown={press}>
  <title>{label}</title>{children}
 </g>;
}
export function Medallion({children,id,selected=false,ticks=true,small=false}:{children?:ReactNode;id?:AgentId;selected?:boolean;ticks?:boolean;small?:boolean}){
 return <g className={'ds-medallion'+(small?' is-small':'')}>
  {selected&&<circle r="67.5" className="ds-hot ds-actif"/>}
  <circle className={selected?'ds-principal ds-ring':'ds-contour ds-ring'} r="61.75" fill="white"/>
  <circle r={small?51:55} className="ds-construction"/>
  {ticks&&!small&&Array.from({length:12},(_,i)=>{
    const a=polar(i%3?51:47,i*30),b=polar(55,i*30);
    return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} className={i%3?'ds-construction':'ds-detail'}/>;
  })}
  <g className="ds-symbol" transform={`scale(${small?2.62:2.45}) translate(-12 -12)`}>{id?<ToolIcon id={id} size={24}/>:children}</g>
 </g>;
}
export function Token({size=50,id,selected,children,ticks=true,grid=false,draw=false}:{size?:number;id?:AgentId;selected?:boolean;children?:ReactNode;ticks?:boolean;grid?:boolean;draw?:boolean}){
 const display=draw?138:size;
 return <svg data-drawing={draw?'':undefined} className="ds-vector ds-token" aria-hidden={!draw} aria-label={draw&&id?toolName(id):undefined} width={size} height={size} viewBox="-71 -71 142 142" style={{width:display,height:display}}>
  <Medallion id={id} selected={selected} ticks={ticks} small={size<43}>{children}</Medallion>{grid&&<Axes w={70}/>}
 </svg>;
}
export function CapsulePlan({wire=false,apart=false,tiny=false,selected=false,open,partId}:{wire?:boolean;apart?:boolean;tiny?:boolean;selected?:boolean;partId?:string;open?:(g:'AI'|'+'|'ME')=>void}){
 function part(g:'AI'|'+'|'ME',body:ReactNode){return open?<Key label={g==='+'?'Cœur CIRCLE +':g} pressed={partId===g} action={()=>open(g)}>{body}</Key>:body}
 return <g className={'ds-assembly'+(tiny?' ds-tiny':'')}>
  {(['AI','ME'] as const).map((g,i)=>{
    const x=(i?693:62)-588+(apart?(i?119:-119):0),tx=(i?920:255)-588+(apart?(i?119:-119):0);
    return <g key={g}>{part(g,<>
     <rect x={x} y="-113" width="420" height="227" rx="113" fill={wire?'none':'white'} className={(selected?'ds-hot ':'')+'ds-principal ds-ring'}/>
     {g===partId&&<rect x={x-5} y="-118" width="430" height="237" rx="118" className="ds-hot ds-actif"/>}
     {!tiny&&<><rect x={x+7} y="-106" width="406" height="213" rx="106" className="ds-detail"/><rect x={x+16} y="-97" width="388" height="195" rx="97" className="ds-construction"/>
       <path className="ds-detail" d={`M${x+(i?119:301)} -96v192m${i?6:-6} -192v192`}/>
       <path className="ds-contour" d={`M${tx} -97v12m0 171v11`}/></>}
     <text y={tiny?48:28} x={tx} fontSize={tiny?140:78} textAnchor="middle">{g}</text>
    </>)}</g>;
  })}
  {part('+',<Core wire={wire} signal={selected||partId==='+'}/>) }
 </g>;
}
