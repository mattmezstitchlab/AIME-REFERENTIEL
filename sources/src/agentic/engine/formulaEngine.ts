import { producersOf, getCapabilityById, getDefaultOperationalCapability, type CapabilityDefinition } from './capabilities';
import type { Recipe } from '../../atelier/production';
import {
  computeBudgetSavingsPlan,
  computeBudgetTotals,
  computeCagnotteTotals,
  computeContractTotals,
  computeGuestStats,
  computeTableStats,
  formatEur,
  recalculateCateringLine,
} from './calculations';
import { AgentId, EngineSnapshot, ValidationItem } from './types';

export interface FormulaStep {
  id: string;
  agentId: AgentId;
  capabilityId: string;
  order: number;
  dependsOnStepIds: string[];
  requiresHumanValidation: boolean;
  note?: string;
}

export interface FormulaRunRecord {
  id: string;
  timestamp: string;
  mode: 'simulate' | 'live';
  status: 'ok' | 'waiting_validation' | 'blocked';
  summary: string;
}

export interface AimeFormula {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  origin: 'bibliotheque' | 'composee' | 'gemini';
  trigger: {
    kind: 'event' | 'manual' | 'schedule';
    label: string;
  };
  conditions: string[];
  agents: AgentId[];
  steps: FormulaStep[];
  expectedOutcome: string;
  verificationRule: string;
  retryPolicy: string;
  maxSteps: number;
  runCount: number;
  lastRunAt?: string;
  history: FormulaRunRecord[];
  atelier?: Recipe;
}

export interface FormulaValidationReport {
  valid: boolean;
  errors: string[];
  warnings: string[];
  hasCycle: boolean;
  hasUnconnectedCapability: boolean;
  humanValidationCount: number;
  estimatedAiCostEur: number;
}

const MAX_FORMULA_STEPS = 8;

function nowHHMM(): string {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

/**
 * Deterministic safety validator checking:
 * data validity, duplicate steps, circular dependencies (DFS),
 * execution limits, unconnected capabilities, and human validation gates.
 */
export function validateFormula(formula: AimeFormula): FormulaValidationReport {
  const errors: string[] = [];
  const warnings: string[] = [];
  let hasCycle = false;
  let hasUnconnectedCapability = false;
  let humanValidationCount = 0;
  let estimatedAiCostEur = 0;

  if (!formula.name.trim()) {
    errors.push('La formule doit avoir un nom.');
  }
  if (formula.steps.length === 0) {
    errors.push('Ajoutez au moins un agent / une étape sur la rosace.');
  }
  if (formula.steps.length > MAX_FORMULA_STEPS) {
    errors.push(`Limite d’exécution dépassée (${MAX_FORMULA_STEPS} étapes maximum).`);
  }

  const stepIds = new Set<string>();
  const orders = new Set<number>();
  const pairSeen = new Set<string>();
  const adj = new Map<string, string[]>();

  for (const step of formula.steps) {
    if (stepIds.has(step.id)) {
      errors.push(`Identifiant d’étape dupliqué : ${step.id}.`);
    }
    stepIds.add(step.id);

    const pairKey = `${step.agentId}:${step.capabilityId}`;
    if (pairSeen.has(pairKey)) {
      warnings.push(`Action répétée détectée (${step.capabilityId}).`);
    }
    pairSeen.add(pairKey);

    const cap = getCapabilityById(step.capabilityId);
    if (!cap) {
      errors.push(`Capacité inconnue : ${step.capabilityId}.`);
      continue;
    }
    if (cap.agentId !== step.agentId) {
      errors.push(`Incohérence de type : ${cap.id} n’appartient pas à ${step.agentId}.`);
    }
    if (cap.studioOnly && !formula.atelier) errors.push('Cette opération requiert un dossier de l’atelier.');
    if (!Array.isArray(step.dependsOnStepIds) || !Number.isInteger(step.order) || step.order<1) {
      errors.push('Ordre ou dépendances invalides.');
      continue;
    }
    for (const key of step.dependsOnStepIds) {
      const producer=formula.steps.find(s=>s.id===key);
      if(!producer) errors.push(`Étape requise absente : ${key}.`);
      else if(producer.order>=step.order) errors.push(`Ordre de dépendance invalide : ${key}.`);
    }
    if(formula.atelier){
      if(orders.has(step.order)||step.order>formula.steps.length)errors.push('Ordre des étapes ambigu.');
      orders.add(step.order);
      if(!formula.agents.includes(cap.agentId))errors.push('Outil non déclaré : '+cap.name+'.');
      if(cap.requiresHumanValidation&&!step.requiresHumanValidation)errors.push('Validation humaine manquante : '+cap.name+'.');
      if(!cap.automatic && cap.status!=='a_connecter')errors.push('Capacité non composable : '+cap.name+'.');
      for(const input of cap.inputs){
        const producers=producersOf(input);
        if(producers.length&&!formula.steps.some(s=>step.dependsOnStepIds.includes(s.id)&&producers.some(c=>c.id===s.capabilityId)))
          errors.push(`Sortie requise absente : ${input}.`);
      }
    }
    if (cap.status === 'a_connecter') {
      hasUnconnectedCapability = true;
      warnings.push(`« ${cap.name} » est non connectée — elle ne s’exécutera pas réellement.`);
    }
    if (cap.status === 'simule') {
      warnings.push(`« ${cap.name} » fonctionne en mode simulé.`);
    }
    if (cap.requiresHumanValidation || step.requiresHumanValidation || cap.permissionMode !== 'auto') {
      humanValidationCount++;
    }
    estimatedAiCostEur += cap.estimatedAiCostEur;
    adj.set(step.id, step.dependsOnStepIds);
  }

  // DFS circular dependency check
  const visiting = new Set<string>();
  const visited = new Set<string>();

  const dfs = (node: string): boolean => {
    if (visiting.has(node)) return true;
    if (visited.has(node)) return false;
    visiting.add(node);
    const deps = adj.get(node) ?? [];
    for (const d of deps) {
      if (stepIds.has(d) && dfs(d)) return true;
    }
    visiting.delete(node);
    visited.add(node);
    return false;
  };

  for (const id of stepIds) {
    if (dfs(id)) {
      hasCycle = true;
      errors.push('Dépendance circulaire détectée entre deux étapes.');
      break;
    }
  }
  if(formula.atelier){
    const goals=formula.atelier.request?.goals;
    const delivery=formula.steps.find(s=>s.capabilityId==='atelier.dossier');
    if(!delivery||delivery.order!==formula.steps.length||!delivery.requiresHumanValidation||!Array.isArray(goals)||!goals.length||
        !goals.every(k=>formula.steps.some(s=>s.capabilityId===k&&delivery.dependsOnStepIds?.includes(s.id))))
      errors.push('Les résultats doivent converger vers la validation du dossier.');
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
    hasCycle,
    hasUnconnectedCapability,
    humanValidationCount,
    estimatedAiCostEur,
  };
}

/**
 * Helper to construct a valid sequential formula from an ordered list of agents picked on the Rosace.
 */
export function buildFormulaFromAgents(params: {
  name: string;
  description?: string;
  triggerLabel?: string;
  agents: AgentId[];
  origin?: AimeFormula['origin'];
}): AimeFormula {
  const uniqueAgents = Array.from(new Set(params.agents)).slice(0, MAX_FORMULA_STEPS);
  const steps: FormulaStep[] = [];
  uniqueAgents.forEach((agentId, index) => {
    const cap = getDefaultOperationalCapability(agentId);
    if (!cap) return;
    const prevId = index > 0 ? steps[index - 1]?.id : undefined;
    steps.push({
      id: `st-${index + 1}-${agentId}`,
      agentId,
      capabilityId: cap.id,
      order: index + 1,
      dependsOnStepIds: prevId ? [prevId] : [],
      requiresHumanValidation: cap.requiresHumanValidation,
      note: cap.name,
    });
  });

  return {
    id: `form-${Date.now().toString(36)}`,
    name: params.name.trim() || 'Nouvelle formule AIME',
    description: params.description?.trim() || 'Composition radiale personnalisée.',
    enabled: true,
    origin: params.origin ?? 'composee',
    trigger: {
      kind: 'manual',
      label: params.triggerLabel?.trim() || 'Déclenchement manuel ou événementiel',
    },
    conditions: ['Permissions vérifiées', 'Aucune dépendance circulaire'],
    agents: uniqueAgents,
    steps,
    expectedOutcome: 'Les agents sélectionnés synchronisent leurs résultats et soumettent les validations nécessaires.',
    verificationRule: 'Contrôle déterministe post-exécution et clé d’idempotence.',
    retryPolicy: 'Reprise manuelle après erreur ; aucun doublon.',
    maxSteps: MAX_FORMULA_STEPS,
    runCount: 0,
    history: [],
  };
}

// Résolution à rebours : une cible est un résultat demandé, pas un agent.
// Les branches indépendantes partagent leurs producteurs. Les dépendances
// d’outils (permissions) ne sont pas des dépendances de données entre étapes.
export function assembleFormula(params:{goals:string[];id:string;name:string;atelier:Recipe}):AimeFormula {
  const {id,name,goals,atelier}=params;
  if(!goals.length)throw Error('Indiquez au moins un résultat souhaité.');
  if(goals.length>MAX_FORMULA_STEPS-2)throw Error('Répartissez ces résultats entre plusieurs formules (huit étapes maximum).');
  if(new Set(goals).size!==goals.length||goals.some(k=>!getCapabilityById(k)?.match))throw Error('Sortie inconnue ou répétée.');
  const steps:FormulaStep[]=[],stack=new Set<string>();
  function add(key:string,extra:string[]=[]):string{
    const existing=steps.find(s=>s.capabilityId===key);
    if(existing)return existing.id;
    if(stack.has(key))throw Error('Dépendance circulaire : '+key);
    const c=getCapabilityById(key);
    if(!c)throw Error('Capacité indisponible.');
    stack.add(key);
    const dependencies=new Set(extra);
    for(const input of c.inputs){
      const sources=producersOf(input);
      if(sources.length>1)throw Error('Origine ambiguë : '+input);
      if(sources[0])dependencies.add(add(sources[0].id));
    }
    if(!dependencies.size&&key!=='atelier.intention')dependencies.add(add('atelier.intention'));
    stack.delete(key);
    const order=steps.length+1;
    if(order>MAX_FORMULA_STEPS)throw Error('Huit étapes maximum. Retirez un résultat facultatif.');
    const step={id:'s'+order,agentId:c.agentId,capabilityId:key,order,dependsOnStepIds:[...dependencies],requiresHumanValidation:c.requiresHumanValidation};
    steps.push(step);return step.id;
  }
  add('atelier.intention');
  add('atelier.dossier',goals.map(k=>add(k)));
  const agents=[...new Set(steps.map(s=>s.agentId))];
  return {id,name,atelier,steps,agents,enabled:true,origin:'composee',description:'Atelier métiers · génération locale',
    trigger:{kind:'manual',label:'Sur demande'},conditions:['Simulation','Validation humaine'],expectedOutcome:'Fichiers de travail locaux',
    verificationRule:'Vérifier les entrées et les autorisations de chaque outil.',retryPolicy:'Nouvelle simulation',maxSteps:MAX_FORMULA_STEPS,runCount:0,history:[]};
}

export type Bindings=Record<string,unknown>;
interface Runtime {
  inputs:Bindings;
  errors:string[];
  completed?:string[];
  resolve:(cap:CapabilityDefinition,values:Bindings)=>Bindings;
}
export interface FormulaExecutionOutcome {
  nextSnapshot: EngineSnapshot;
  updatedFormula: AimeFormula;
  logs: string[];
  status: FormulaRunRecord['status'];
}

/**
 * Deterministic executor supporting both safe dry-run simulation and live execution
 * (strictly respecting permission gates and never pretending unconnected actions ran).
 */
export function executeFormula(
  snapshot: EngineSnapshot,
  formula: AimeFormula,
  mode: 'simulate' | 'live',
  runtime?:Runtime
): FormulaExecutionOutcome {
  const report = validateFormula(formula);
  const timestamp = nowHHMM();

  if(formula.atelier||runtime){
    if(!formula.atelier||!runtime||mode!=='simulate'||!formula.enabled)report.errors.push('Utilisez la simulation et la validation de l’atelier.');
    if(runtime)report.errors.push(...runtime.errors);
    for(const step of formula.steps){
      const c=getCapabilityById(step.capabilityId);
      if(c&&(c.permissionMode==='bloque'||c.status==='a_connecter'))report.errors.push(c.name+' : à intégrer. Aucune exécution.');
    }
    report.valid=!report.errors.length;
  }

  if (!report.valid) {
    const summary = `Exécution bloquée : ${report.errors[0]}`;
    return {
      nextSnapshot: snapshot,
      updatedFormula: {
        ...formula,
        history: [
          { id: `run-${Date.now()}`, timestamp, mode, status: 'blocked', summary },
          ...formula.history.slice(0, 9),
        ],
      },
      logs: report.errors,
      status: 'blocked',
    };
  }

  const logs: string[] = [];
  let nextWedding = { ...snapshot.wedding };
  let nextValidations: ValidationItem[] = [...snapshot.validations];
  let waitingValidation = false;

  const sortedSteps = [...formula.steps].sort((a, b) => a.order - b.order);

  for (const step of sortedSteps) {
    const cap = getCapabilityById(step.capabilityId);
    if (!cap) continue;

    if (cap.status === 'a_connecter') {
      logs.push(`${step.agentId} · ${cap.name} ignorée (connecteur non activé).`);
      continue;
    }

    if(runtime){
      // L’adaptateur n’obtient que ses entrées déclarées. Aucune écriture
      // projet ni livraison dans cette passe, même si une étape échoue.
      const available=runtime.inputs;
      const missing=cap.inputs.filter(k=>!Object.hasOwn(available,k)||available[k]==null||available[k]==='');
      if(missing.length){
        runtime.errors.push(`${cap.name} : précisez ${missing.join(', ')}.`);
        break;
      }
      try{
        const result=runtime.resolve(cap,Object.fromEntries(cap.inputs.map(k=>[k,available[k]])));
        if(cap.outputs.some(k=>!Object.hasOwn(result,k)||result[k]==null||result[k]===''||typeof result[k]==='number'&&!Number.isFinite(result[k]))||Object.keys(result).some(k=>!cap.outputs.includes(k)))
          throw Error(`Sortie incompatible : ${cap.name}.`);
        Object.assign(available,result);
        runtime.completed?.push(cap.id);
        logs.push(`[Simulation] ${cap.name}`);
      }catch(error){runtime.errors.push(error instanceof Error?error.message:`Échec : ${cap.name}.`)}
      if(runtime.errors.length)break;
      continue;
    }
    if (mode === 'simulate') {
      logs.push(`[Simulation] ${step.agentId} → ${cap.name}`);
      continue;
    }

    // Live deterministic execution on existing data structures
    switch (cap.id) {
      case 'budget.recalc_catering': {
        const catering = recalculateCateringLine(nextWedding);
        nextWedding = { ...nextWedding, budget: catering.budget };
        logs.push(
          `Traiteur recalculé : ${catering.confirmedCount} × ${catering.unitCost} € = ${formatEur(catering.expectedActual)}.`
        );
        break;
      }
      case 'budget.savings_plan': {
        const plan = computeBudgetSavingsPlan(nextWedding, 2000);
        logs.push(`Plan d’économie calculé : -${formatEur(plan.totalSaving)} projeté.`);
        break;
      }
      case 'placement.rebalance_tables': {
        const tStats = computeTableStats(nextWedding);
        const gStats = computeGuestStats(nextWedding);
        logs.push(`Tables vérifiées : ${gStats.seated} assis, ${tStats.reduce((s, t) => s + t.free, 0)} place(s) libre(s).`);
        break;
      }
      case 'cagnotte.register_contribution': {
        const cTotals = computeCagnotteTotals(nextWedding);
        logs.push(`Cagnotte consolidée (simulé) : ${formatEur(cTotals.confirmed)} confirmés.`);
        break;
      }
      case 'contrats.check_deadlines': {
        const kTotals = computeContractTotals(nextWedding);
        logs.push(`Échéances analysées : ${kTotals.signed}/${kTotals.total} signés (${formatEur(kTotals.amountDue)} restants).`);
        break;
      }
      case 'planning.activate_plan_b':
      case 'communication.draft_notice': {
        waitingValidation = true;
        nextValidations = [
          {
            id: `val-f-${Date.now()}-${step.order}`,
            agentId: step.agentId,
            title: `${formula.name} — ${cap.name}`,
            description: `Action proposée par la formule « ${formula.name} ». Validation humaine requise.`,
            impact: 'Aucun envoi réel ni modification irréversible sans accord.',
            severity: 'approval',
            status: 'pending',
            createdAt: timestamp,
            simulated: true,
            actionType: 'notify_vendor',
          },
          ...nextValidations,
        ];
        logs.push(`Validation humaine créée pour « ${cap.name} ».`);
        break;
      }
      default: {
        const b = computeBudgetTotals(nextWedding);
        logs.push(`${step.agentId} · ${cap.name} vérifié (budget actuel ${formatEur(b.actual)}).`);
      }
    }
  }

  if(runtime?.errors.length)return {nextSnapshot:snapshot,updatedFormula:formula,logs:runtime.errors,status:'blocked'};
  const status: FormulaRunRecord['status'] = waitingValidation ? 'waiting_validation' : 'ok';
  const summary =
    mode === 'simulate'
      ? `Simulation validée sur ${sortedSteps.length} étape(s) — aucune donnée modifiée.`
      : waitingValidation
      ? `Exécutée (${sortedSteps.length} étape(s)) avec validation humaine en attente.`
      : `Exécutée et synchronisée (${sortedSteps.length} étape(s), 0 € IA).`;

  const updatedFormula: AimeFormula = {
    ...formula,
    runCount: mode === 'live' ? formula.runCount + 1 : formula.runCount,
    lastRunAt: timestamp,
    history: [
      { id: `run-${Date.now()}`, timestamp, mode, status, summary },
      ...formula.history.slice(0, 9),
    ],
  };

  return {
    nextSnapshot:
      mode === 'live'
        ? { ...snapshot, wedding: nextWedding, validations: nextValidations }
        : snapshot,
    updatedFormula,
    logs,
    status,
  };
}

export function exportFormulaAsJSON(formula: AimeFormula): string {
  return JSON.stringify(formula, null, 2);
}
