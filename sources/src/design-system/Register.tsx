import {useState,type ReactNode} from 'react';
import {ArrowRight,Check,CircleAlert,ChevronRight,Play,Search} from 'lucide-react';
import {AGENT_STATE_META,PILLAR_LABELS} from '../agentic/design/tokens';
import {AGENT_ORDER} from '../agentic/data/demoWedding';
import {CAPABILITY_REGISTRY,getCapabilityById,getCapabilitiesForAgent,TRANSVERSAL_CAPABILITIES,requiredTools,LIVING_MEMORY,MARRIAGE_FILE_GATE,type CapabilityDefinition} from '../agentic/engine/capabilities';
import {normalizeWords,type Faculty,type Trade} from '../agentic/engine/axes';
import {executeFormula,validateFormula} from '../agentic/engine/formulaEngine';
import {linksOf,toolName} from '../wedding/presentation';
import {num,download} from '../settings';
import {pilot,agents,useLab,checkReference,statuses,rules,tone,url} from './reference';
import {Board,Block,Row,More,Cycle} from './Board';
import {Token} from './Ink';
import {DialLink} from './Dial';

function Filter({search,change,children}:{search:string;change:(s:string)=>void;children?:ReactNode}){
 return <div className="ds-filter"><label><Search/><input type="search" aria-label="Rechercher dans la planche" placeholder="Rechercher…" value={search} onChange={e=>change(e.target.value)}/></label>{children}</div>;
}
function Operation({item:c}:{item:CapabilityDefinition}){
 return <a className="ds-related" href={url('capacites',c.id)}>{c.name}<ArrowRight/></a>;
}
function AgentLinks({ids}:{ids:typeof AGENT_ORDER}){
 return <div className="ds-relations">{ids.map(k=><a key={k} href={url('agents',k)}>{toolName(k)}<ChevronRight/></a>)}{!ids.length&&<small>Aucun instrument requis.</small>}</div>;
}
export function Agents(){
 const {agent,pick}=useLab();
 const selected=agents[agent],capabilities=getCapabilitiesForAgent(agent),deps=linksOf(agent,pilot)!.direct;
 return <Board inspector={<>
  <Block title="Agent" extra={<Cycle n={AGENT_ORDER.length} i={AGENT_ORDER.indexOf(agent)} change={n=>pick(AGENT_ORDER[n])} label="Agent"/>}><h3>{toolName(agent)}</h3><p>{selected.role}</p>
   <Row term="Pilier">{PILLAR_LABELS[selected.pillar]}</Row><Row term="Clé">{agent}</Row><Row term="Repère horaire">{selected.index*30}°</Row><Row term="État de démo">{AGENT_STATE_META[selected.state].label}</Row><DialLink/>
  </Block>
  <Block title={`Capacités · ${capabilities.length}`}>{capabilities.map(c=><Operation key={c.id} item={c}/>)}</Block>
  <Block title="Règles de l’agent">{selected.permissions.map(p=><details key={p.id}><summary>{p.action}</summary><p>{rules[p.mode]} · {p.reason}</p></details>)}</Block>
  <Block title="Outils déclarés">{selected.tools.map(t=><p key={t.id}>{t.name} · {statuses[t.status]}</p>)}</Block>
  <Block title="Impacts directs">{deps.map(t=><details key={t.agentId}><summary>{toolName(t.agentId)}</summary><p>{t.reason}</p><More href={url('agents',t.agentId)}>Examiner</More></details>)}</Block>
 </>}>
  <div className="ds-agents" data-inspect>{AGENT_ORDER.map((id,i)=><button key={id} style={tone(agents[id].pillar)} onClick={()=>pick(id)} aria-pressed={id===agent}>
    <Token id={id} size={54} selected={id===agent}/><span><small className="ds-micro">{num(i+1)} · {PILLAR_LABELS[agents[id].pillar]}</small><b>{toolName(id)}</b></span><ChevronRight/>
  </button>)}</div>
  <section className="ds-spec"><h2>Dépendances déclarées</h2><p>Ces instruments sont liés à l’agent {toolName(agent)}. Les impacts d’une donnée sont calculés séparément par la mémoire commune.</p><AgentLinks ids={selected.dependencies}/></section>
 </Board>;
}
function Contract({c}:{c:CapabilityDefinition}){
 const {families}=useLab();
 const name=(k:Trade|Faculty)=>families.find(f=>f.id===k)?.nom??k;
 const users=pilot.formulas.filter(f=>f.steps.some(s=>s.capabilityId===c.id));
 return <>
  <Block title={statuses[c.status]}><h3>{c.name}</h3><p>{c.description}</p><small className="ds-mono">{c.id}</small><Row term="Permission">{rules[c.permissionMode]}</Row><Row term="Validation humaine">{c.requiresHumanValidation?'Oui':'Non'}</Row><More href={url('agents',c.agentId)}>{toolName(c.agentId)}</More></Block>
  <Block title="Contrat"><h4>Entrées</h4><p>{c.inputs.join(' · ')||'Aucune'}</p><h4>Sorties</h4><p>{c.outputs.join(' · ')||'Aucune'}</p><h4>Conditions</h4><p>{c.conditions.join(' · ')||'Aucune condition supplémentaire.'}</p></Block>
  <Block title="Instruments requis"><AgentLinks ids={requiredTools(c)}/><h4>Facultés</h4><p>{c.faculties.map(name).join(' · ')}</p><h4>Métiers</h4><p>{c.trades==='tous'?'Tous':c.trades.map(name).join(' · ')}</p></Block>
  {!!users.length&&<Block title="Formules liées">{users.map(f=><More key={f.id} href={url('formules',f.id)}>{f.name}</More>)}</Block>}
 </>;
}
export function Capabilities(){
 const {target,families}=useLab();
 const [term,type]=useState(''),[permission,filter]=useState(''),[axis,setAxis]=useState(''),[agent,select]=useState('');
 const [key,show]=useState(target);
 const list=CAPABILITY_REGISTRY.filter(c=>(!permission||permission===c.status)&&(!agent||agent===c.agentId)&&(!axis||(axis.startsWith('cognition/')?c.faculties.includes(axis.slice(10) as Faculty):c.trades==='tous'||c.trades.includes(axis.slice(7) as Trade)))&&normalizeWords([c.id,c.name,c.description,toolName(c.agentId),...c.inputs,...c.outputs].join(' ')).includes(normalizeWords(term)));
 const current=list.find(c=>c.id===key)??list[0];
 const clear=()=>{filter('');type('');select('');setAxis('')};
 return <Board inspector={current?<Contract c={current}/>:<Block title="Filtres"><button className="ds-action" onClick={clear}>Réinitialiser les filtres</button></Block>}>
  <Filter search={term} change={type}>
   <select className="ds-choice" aria-label="Agent" value={agent} onChange={e=>select(e.target.value)}><option value="">Tous les agents</option>{AGENT_ORDER.map(k=><option key={k} value={k}>{toolName(k)}</option>)}</select>
   <select className="ds-choice" aria-label="Statut" value={permission} onChange={e=>filter(e.target.value)}><option value="">Tous les statuts</option>{Object.entries(statuses).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select>
   <select className="ds-choice" aria-label="Famille" value={axis} onChange={e=>setAxis(e.target.value)}><option value="">Toutes les familles</option>{['cognition','metier'].map(a=><optgroup key={a} label={a==='metier'?'Métiers':'Facultés'}>{families.filter(f=>f.axe===a).map(f=><option key={f.id} value={a+'/'+f.id}>{f.nom}</option>)}</optgroup>)}</select>
  </Filter>
  <div className="ds-list-head ds-micro">Opérations · {list.length} / {CAPABILITY_REGISTRY.length}</div>
  <div className="ds-registry" data-inspect>{list.map(c=><button key={c.id} onClick={()=>show(c.id)} aria-pressed={current===c}><Token id={c.agentId} size={38}/><span>{c.name}<small>{toolName(c.agentId)} · {c.studioOnly?'Atelier':'Instrument'}</small></span><small>{statuses[c.status]}</small><ChevronRight/></button>)}{!list.length&&<button onClick={clear}>Aucun résultat. Effacer les filtres <ArrowRight/></button>}</div>
  <section className="ds-spec"><h2>Hors composition</h2>{[LIVING_MEMORY,MARRIAGE_FILE_GATE].map(g=><details key={g.id}><summary>{g.name} · {statuses[g.status]}</summary><p>{g.conditions}</p></details>)}</section>
 </Board>;
}
export function Formulas(){
 const {target}=useLab();
 const [id,pick]=useState(target),[logs,report]=useState<string[]>();
 const list=pilot.formulas,f=list.find(item=>item.id===id)??list[0];
 const status=validateFormula(f);
 function run(){
  const out=executeFormula(structuredClone(pilot.snapshot),structuredClone(f),'simulate');
  report(out.logs);
 }
 return <Board inspector={<>
  <Block title="Validation structurelle"><h3>{status.valid?'Structure valide':'À revoir'}</h3>
   <Row term="Étapes">{f.steps.length} / {f.maxSteps}</Row><Row term="Validations humaines">{status.humanValidationCount}</Row><Row term="Cycle détecté">{status.hasCycle?'Oui':'Non'}</Row>
   {[...status.errors,...status.warnings].map((t,i)=><p key={i}>{t}</p>)}
  </Block>
  <Block title="Déclencheur"><p>{f.trigger.label}</p><h4>Conditions</h4><p>{f.conditions.join(' · ')||'Aucune'}</p></Block>
  <Block title="Résultat attendu"><p>{f.expectedOutcome}</p><h4>Vérification</h4><p>{f.verificationRule}</p><h4>Reprise</h4><p>{f.retryPolicy}</p></Block>
 </>}>
  <label className="ds-formula-label"><span className="ds-micro">Bibliothèque · {list.length} modèles</span><select value={f.id} className="ds-choice" onChange={e=>{pick(e.target.value);report(undefined)}}>{list.map((row,i)=><option key={row.id} value={row.id}>{num(i+1)} — {row.name}</option>)}</select></label>
  <p>{f.description}</p>
  <ol className="ds-sequence">{f.steps.map(step=>{
    const cap=getCapabilityById(step.capabilityId);
    return <li key={step.id}><a href={url('capacites',step.capabilityId)}><Token size={56} id={step.agentId}/><span><small className="ds-micro">{num(step.order)} · {toolName(step.agentId)}{step.requiresHumanValidation?' · Validation humaine':''}</small><b>{cap?.name??step.capabilityId}</b></span><ArrowRight/></a></li>;
  })}</ol>
  <button className="ds-action" disabled={!status.valid} onClick={run}><Play/>Simuler le parcours</button><p>Lecture des étapes sur une copie de démonstration. Aucun calcul appliqué au projet, aucun envoi.</p>
  {logs&&<div role="status" className="ds-report">{logs.map((m,i)=><p key={i}>{m}</p>)}</div>}
 </Board>;
}
export function Engines(){
 const {target}=useLab();
 const [key,show]=useState(target);
 const list=TRANSVERSAL_CAPABILITIES,current=list.find(row=>row.id===key)??list[0];
 const refs=CAPABILITY_REGISTRY.filter(c=>current.reusedCapabilityIds.includes(c.id));
 return <Board inspector={<>
  <Block title="Fonction transverse"><h3>{current.label}</h3><p>{current.description}</p><small className="ds-mono">{current.id}</small></Block>
  <Block title="Agents mobilisés"><AgentLinks ids={current.mobilizedAgents}/></Block>
  <Block title="Opérations réutilisées">{refs.map(c=><Operation key={c.id} item={c}/>)}</Block>
 </>}>
  <div className="ds-list-head ds-micro">Fonctions transverses · {list.length}</div>
  <div className="ds-registry" data-inspect>{list.map((row,i)=><button key={row.id} onClick={()=>show(row.id)} aria-pressed={current===row}><span className="ds-mono">{num(i+1)}</span><span>{row.label}<small>{row.mobilizedAgents.length} agents · {row.reusedCapabilityIds.length} capacités</small></span><ChevronRight/></button>)}</div>
  <section className="ds-spec"><h2>Socle partagé</h2><p>Les fonctions ci-dessus mobilisent les mêmes agents. radial construit les couronnes, collectiveMemory trace les impacts et temporalEngine recalcule les séquences. formulaEngine contrôle les enchaînements. L’orchestrateur conserve les validations humaines.</p><More href={url('audit')}>Lire l’audit</More></section>
 </Board>;
}
export function Audit(){
 const {plates}=useLab();
 const checks=checkReference();
 const [term,type]=useState('');
 const report=()=>download('aime-audit.json',JSON.stringify({controles:checks,planches:plates},null,2));
 return <Board exportName="Exporter l’audit JSON" save={report} inspector={<>
   <Block title="Contrôles calculés">{checks.map(c=><div className="ds-check" key={c.label}>{c.ok?<Check aria-label="Conforme"/>:<CircleAlert aria-label="À revoir"/>}<span>{c.label}<small>{c.value}</small></span></div>)}</Block>
   <Block title="Périmètre"><p>Registres du build, sans projet privé. Ces contrôles de structure ne valident pas une direction artistique.</p><button className="ds-action" onClick={report}>Exporter l’audit JSON</button></Block>
  </>}>
  <Filter search={term} change={type}/>
  {plates.filter(row=>normalizeWords(Object.values(row).join(' ')).includes(normalizeWords(term))).map(row=><article className="ds-finding" key={row.id}><h2><span className="ds-mono">{num(row.position)}</span>{row.nom}</h2><p>{row.constat}</p><small>{row.source}</small>{row.id!=='audit'&&<More href={url(row.id)}>Voir la planche</More>}</article>)}
  <div className="ds-no-finding">Aucune correspondance. <button onClick={()=>type('')}>Effacer la recherche</button></div>
 </Board>;
}
