import {useState} from 'react';
import {ArrowRight,Check} from 'lucide-react';
import {AGENT_ORDER} from '../agentic/data/demoWedding';
import {AIME_COLORS,PILLAR_LABELS,type AimePillar} from '../agentic/design/tokens';
import {ToolIcon} from '../components/ToolIcon';
import {SkillIcon} from '../components/Common';
import {SKILLS,download,num} from '../settings';
import {signs} from '../atelier/catalogue';
import {toolName} from '../wedding/presentation';
import {agents,levels,pillars,polar,strokes,tone,url,useLab} from './reference';
import {Board,Block,Range,Toggle,More,Row,Cycle} from './Board';
import {Core,Mark,Axes,Mesh,Token} from './Ink';

const dimensions={'Tableau de bord':44,'Cadran':72,'Et si…':32,'Jour J':52};
export function Foundations(){
 const [pillar,pick]=useState<AimePillar>('architecture');
 const {mono,monochrome,strong,strengthen}=useLab();
 const tokens=()=>download('aime-traits.css',`.aime-planche {\n${Object.entries(strokes).map(([key,[n]])=>`  --ds-${key}: ${n}px;`).join('\n')}\n${pillars.map(id=>`  --ds-${id}: ${mono?'#000000':AIME_COLORS[id]};`).join('\n')}\n}`,'text/css');
 return <Board exportName="Exporter les variables CSS" save={tokens} inspector={<>
  <Block title="Épreuve"><Toggle on={strong} change={strengthen}>Contraste renforcé</Toggle><Toggle on={mono} change={monochrome}>Encre noire seule</Toggle><p>Le réglage s’applique aux planches, jamais au projet.</p></Block>
  <Block title="Pilier sélectionné"><h3>{PILLAR_LABELS[pillar]}</h3><p className="ds-mono">{AIME_COLORS[pillar]}</p>
   <div className="ds-rows">{AGENT_ORDER.filter(id=>agents[id].pillar===pillar).map(id=><a className="ds-related" key={id} href={url('agents',id)}><Token id={id} size={34}/>{toolName(id)}<ArrowRight/></a>)}</div>
  </Block>
  <Block title="Variables de référence"><p>Valeurs nominales en pixels CSS. La finesse des traits tient compte du contraste, de la densité et des petites tailles.</p><button className="ds-action" onClick={tokens}>Exporter les variables CSS</button></Block>
 </>}>
  <section className="ds-spec"><h2>Échelle des traits</h2>{Object.entries(strokes).map(([key,[n,role]])=><div className="ds-stroke" key={key}><b className="ds-mono">{n.toLocaleString('fr-FR')} px</b><svg className="ds-vector" viewBox="0 0 200 20" preserveAspectRatio="none"><path className={'ds-'+key} d="M0 10h200"/></svg><span>{role}</span></div>)}</section>
  <section className="ds-spec"><h2>Couleurs fondatrices</h2><p>Encre noire sur papier blanc. La couleur signale une sélection, une activité ou un lien.</p><div className="ds-palette" data-inspect>{pillars.map(p=><button key={p} aria-pressed={p===pillar} style={tone(p)} onClick={()=>pick(p)}><i>{p===pillar&&<Check/>}</i><b>{PILLAR_LABELS[p]}</b><small className="ds-mono">{AIME_COLORS[p]}</small></button>)}</div></section>
  <section className="ds-spec"><h2>Typographie</h2><div className="ds-type"><div><strong>Aa</strong>Outfit · Interface</div><div><strong className="ds-serif">Aa</strong>Georgia · Éditorial</div><div><strong className="ds-mono">01</strong>Chasse fixe · Repères</div></div></section>
 </Board>;
}
const filters={instruments:'Instruments',couches:'Couches',metier:'Métiers',cognition:'Facultés',talents:'Talents'};
export function Glyphs(){
 const {families,agent,pick}=useLab();
 const [group,show]=useState<keyof typeof filters>('instruments'),[i,index]=useState(0);
 const [size,resize]=useState(72),[ticks,graduate]=useState(true),[axes,guide]=useState(false);
 const list=group==='instruments'?AGENT_ORDER.map(id=>({id,name:toolName(id),icon:<ToolIcon id={id} size={24}/>})):
  group==='couches'?levels.map(row=>({id:row.key,name:row.label,icon:<row.icon/>})):
  group==='talents'?SKILLS.map(s=>({id:s.id,name:s.name,icon:<SkillIcon s={s} size={24}/>})):
  families.filter(f=>f.axe===group).map(f=>{const Icon=signs[f.id];return {id:f.id,name:f.nom,icon:<Icon/>}});
 const active=group==='instruments'?AGENT_ORDER.indexOf(agent):i;
 function choose(n:number){if(group==='instruments')pick(AGENT_ORDER[n]);else index(n)}
 const selected=list[active]??list[0];
 return <Board exportName="Exporter le pictogramme en SVG" inspector={<>
  <Block title="Pictogramme" extra={<Cycle i={active} n={list.length} label="Pictogramme" change={choose}/>}>
   <div className="ds-isolated"><Token draw size={size} ticks={ticks} grid={axes}>{selected.icon}</Token><h3>{selected.name}</h3></div>
   {group==='instruments'&&<More href={url('agents',selected.id)}>Consulter l’agent</More>}
  </Block>
  <Block title="Taille d’épreuve" extra={<output className="ds-mono">{size} px</output>}><Range label="Diamètre d’épreuve" min={28} max={104} step={2} value={size} change={resize}/>
   {Object.entries(dimensions).map(([key,n])=><button className="ds-related ds-size" key={key} onClick={()=>resize(n)} aria-pressed={size===n}>{key}<span className="ds-mono">{n} px</span></button>)}</Block>
  <Block title="Construction"><Toggle on={ticks} change={graduate}>Graduations</Toggle><Toggle on={axes} change={guide}>Axes d’alignement</Toggle><p>Les petites tailles gardent leurs deux cercles. Sous 43 px, les graduations sont retirées.</p></Block>
 </>}>
  <div className="ds-tabs">{(Object.keys(filters) as (keyof typeof filters)[]).map(g=><button key={g} aria-pressed={group===g} onClick={()=>{index(0);show(g)}}>{filters[g]}</button>)}</div>
  <div className="ds-icons" data-inspect>{list.map((v,j)=><button key={v.id} aria-pressed={j===active} style={group==='instruments'?tone(agents[AGENT_ORDER[j]].pillar):undefined} onClick={()=>choose(j)}><small className="ds-mono">{num(j+1)}</small><Token size={size} selected={j===active} grid={axes} ticks={ticks}>{v.icon}</Token><span>{v.name}</span></button>)}</div>
 </Board>;
}
export function Rose(){
 const [axes,show]=useState(true),[core,caseOn]=useState(false),[mark,focus]=useState(true),[position,rotate]=useState(0);
 const p=polar(30,position*9);
 return <Board vector grid={axes} caption={<>40 cercles <i/> Pas angulaire de 9°</>} inspector={<>
  <Block title="Tissage"><Toggle on={mark} change={focus}>Isoler un fil</Toggle>{mark&&<><div className="ds-line"><span>Cercle {num(position+1)}</span><b className="ds-mono">{position*9}°</b></div><Range min={0} max={39} value={position} change={rotate} label="Fil à examiner"/></>}</Block>
  <Block title="Affichage"><Toggle on={axes} change={show}>Construction</Toggle><Toggle on={core} change={caseOn}>Cœur assemblé</Toggle></Block>
  <Block title="Proportions"><Row term="Rayon de l’orbite">30 u</Row><Row term="Rayon d’un fil">78 u</Row><Row term="Rayon extérieur">108 u</Row><p>Unités du dessin SVG d’origine. Le centre de chaque cercle suit la même orbite.</p><More href={url('capsule')}>Revenir à la capsule</More></Block>
 </>}>
  <svg className="ds-vector ds-rose" data-drawing="" viewBox="-177 -177 354 354" role="img" aria-label="Rosace officielle à quarante cercles tissés">
   {core?<Core/>:<Mesh/>}
   {axes&&<><Axes w={169}/><circle className="ds-axes" r="30"/><circle className="ds-axes" r="108"/>{Array.from({length:40},(_,i)=>{const t=polar(30,i*9);return <circle className="ds-construction" key={i} cx={t.x} cy={t.y} r=".82" fill="white"/>})}</>}
   {mark&&<g><circle className="ds-principal ds-hot" cx={p.x.toFixed(1)} cy={p.y.toFixed(1)} r="78"/><Mark x={p.x} y={p.y} size={3}/>{axes&&<line className="ds-detail" x1={p.x} y1={p.y} x2={p.x+78*Math.cos(position*Math.PI/20)} y2={p.y+78*Math.sin(position*Math.PI/20)}/>}</g>}
  </svg>
 </Board>;
}
