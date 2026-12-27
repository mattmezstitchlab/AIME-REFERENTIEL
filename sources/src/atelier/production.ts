import {isTrade,type Trade,normalizeWords} from '../agentic/engine/axes';
import {contrast as colorContrast} from '../lib/wedding/chromatic';
import {specs,escapeText} from '../lib/wedding/composition';
import {euro} from '../settings';

export type Material={name:string;amount:string;unit:string;price:string};
export type Style={pattern:'orbite'|'arches'|'trame';font:'serif'|'sans-serif';paper:string;ink:string;accent:string};
export type Declaration={
 width:string;height:string;unit:'mm'|'px';quantity:string;format:string;dimensions:string;
 constraints:string;method:string;steps:string;machines:string;skills:string;
 daily:string;days:string;fee:string;ceiling:string;materials:Material[];
};
export type Workbook={adn?:Style;declarations?:Partial<Record<Trade,Declaration>>};
export type Request={intent:string;trade:Trade;goals:string[];design:Style;spec:Declaration;
 title:string;line:string;caption:string;guests:string;seats:string;meal:string;delay:string;event:string;saving:string};
export type Grant={target:string;since:string};
export type Recipe={request:Request;grants:Grant[]};
export type Output={label:string;name:string;text:string;type:string};
export type Detail={label:string;value:string;note?:string};
export const neutralStyle:Style={pattern:'orbite',font:'serif',paper:'#f4eddf',ink:'#392e2c',accent:'#a97845'};
export const newMaterial=():Material=>({name:'',amount:'1',unit:'pièce',price:''});
// Les supports et les règles colorimétriques sont ceux du moteur graphique d’origine.
export function formatOf(key:string){
 const s=specs[key]??specs.invitation;
 return {width:String(s.w),height:String(s.h),unit:s.unit==='px'?'px' as const:'mm' as const};
}
export function blank(support='invitation'):Declaration{
 return {...formatOf(support),quantity:'1',format:'',dimensions:'',constraints:'',method:'',steps:'',machines:'',skills:'',daily:'',days:'',fee:'',ceiling:'',materials:[]};
}
const text=(x:unknown,n=1400):x is string=>typeof x==='string'&&x.length<=n;
const object=(x:unknown):x is Record<string,unknown>=>!!x&&typeof x==='object'&&!Array.isArray(x);
export function validStyle(v:unknown):v is Style{
 return object(v)&&Object.keys(v).length===5&&[v.ink,v.accent,v.paper].every(x=>text(x,7)&&/^#[\da-f]{6}$/i.test(x))&&text(v.pattern)&&['orbite','arches','trame'].includes(v.pattern)&&(v.font==='serif'||v.font==='sans-serif');
}
export function validSpec(v:unknown):v is Declaration{
 return object(v)&&Object.keys(v).length===Object.keys(blank()).length&&(v.unit==='mm'||v.unit==='px')&&Object.keys(blank()).every(key=>key==='materials'||text(v[key]))&&Array.isArray(v.materials)&&v.materials.length<=40&&v.materials.every(m=>object(m)&&Object.keys(m).length===4&&Object.keys(newMaterial()).every(k=>text(m[k],100)));
}
export function validWorkbook(v:unknown){
 return object(v)&&Object.keys(v).every(k=>k==='adn'||k==='declarations')&&(!('adn' in v)||validStyle(v.adn))&&(!('declarations' in v)||object(v.declarations)&&Object.entries(v.declarations).every(([id,d])=>isTrade(id)&&validSpec(d)));
}
export function validRequest(v:unknown):v is Request{
 return object(v)&&Object.keys(v).length===14&&isTrade(v.trade)&&text(v.intent,600)&&!!v.intent.trim()&&text(v.title,110)&&text(v.line,200)&&text(v.caption,90)&&['guests','seats','meal','delay','event','saving'].every(k=>text(v[k],200))&&validStyle(v.design)&&validSpec(v.spec)&&Array.isArray(v.goals)&&v.goals.every(x=>text(x,80));
}
export const disclaimer='Document de travail · ni ordre de fabrication ni bon à tirer. Vérifier les dimensions, tolérances, supports et réglages avec le métier concerné.';
export const amount=(n:number)=>n.toLocaleString('fr-FR',{maximumFractionDigits:4});
export function numberIn(s:string,name:string,min=0,max=1000000,integer=false){
 const n=Number(s.replace(',','.'));
 if(!s.trim()||!/^[-+]?\d+(?:[.,]\d+)?$/.test(s.trim())||!Number.isFinite(n)||n<min||n>max||integer&&!Number.isInteger(n))throw Error(`${name} : indiquez ${integer?'un entier':'une valeur'} entre ${amount(min)} et ${amount(max)}.`);
 return n;
}
export function money(s:string,name:string){
 const v=numberIn(s,name,0,1000000);
 if(Math.abs(Math.round(v*100)-v*100)>1e-6)throw Error(name+' : deux décimales maximum.');
 return v;
}
const escapeXML=(s:string)=>escapeText(s.replace(/\p{Cc}/gu,' '));
export const contrast=(d:Style)=>colorContrast(d.ink,d.paper);
export function sizeOf(spec:Declaration){
 const width=numberIn(spec.width,'Largeur',1,20000,spec.unit==='px'),height=numberIn(spec.height,'Hauteur',1,20000,spec.unit==='px');
 return {width,height,label:`${amount(width)} × ${amount(height)} ${spec.unit}`};
}
function wrap(s:string,n:number){
 const lines:string[]=[];
 for(const word of s.split(/\s+/).filter(Boolean)){
  const prev=lines.at(-1);
  if(prev&&prev.length+word.length<n)lines[lines.length-1]+=' '+word;else lines.push(word);
 }
 return lines;
}
// Un même SVG pour l’aperçu, le gabarit et l’export. Aucun code, URL ni
// fragment SVG en entrée : seuls les nœuds texte et paramètres contrôlés varient.
export function artwork(r:Request,title:string){
 const {design:d,spec}=r;
 if(!validStyle(d)||!title.trim())throw Error('Précisez le titre du visuel.');
 const {width,height}=sizeOf(spec),ratio=width/height;
 if(ratio<.45||ratio>2.4)throw Error('Pour le visuel, gardez un rapport largeur/hauteur entre 0,45 et 2,4.');
 const w=1000*Math.max(1,ratio),h=w/ratio,cx=w/2,cy=h*.32;
 const radius=Math.min(185,h*.145);
 const loop=(n:number,fn:(i:number)=>string)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 const emblem=d.pattern==='orbite'?loop(40,i=>`<circle cx="${(radius*.31).toFixed(2)}" r="${(radius*.7).toFixed(2)}" transform="rotate(${i*9})"/>`):d.pattern==='arches'?loop(14,i=>`<path d="M${-radius+i*9} ${radius*.65} V0 a${radius-i*9} ${radius-i*9} 0 0 1 ${2*(radius-i*9)} 0 V${radius*.65}"/>`):loop(24,i=>`<rect x="${-radius*.7}" y="${-radius*.7}" width="${radius*1.4}" height="${radius*1.4}" transform="rotate(${i*3.75})"/>`);
 const lettering=(id:string,s:string,center:number,size:number,span:number,maxChars:number,font:string)=>{
  const lines=wrap(s,Math.round(maxChars*w/1000));
  const scaled=Math.min(size,span/Math.max(1,lines.length)/1.18,w*.76/Math.max(...lines.map(l=>l.length),1)/.69);
  return `<g id="${id}" font-family="${font}" font-size="${scaled.toFixed(2)}" text-anchor="middle">${lines.map((l,i)=>`<text x="${cx}" y="${(center+((i-(lines.length-1)/2)*1.17+.3)*scaled).toFixed(2)}">${escapeXML(l)}</text>`).join('')}</g>`;
 };
 return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}${spec.unit}" height="${height}${spec.unit}" viewBox="0 0 ${w} ${h}"><title>${escapeXML(title)}</title><desc>${disclaimer}</desc><rect width="100%" height="100%" fill="${d.paper}"/><g stroke="${d.accent}" fill="none"><rect x="37" y="37" width="${w-74}" height="${h-74}" stroke-width="2"/><rect x="47" y="47" width="${w-94}" height="${h-94}"/><g transform="translate(${cx} ${cy})" stroke-width="${d.pattern==='orbite'?1.5:2.1}">${emblem}</g><path d="M${cx-70} ${h*.715}h140" stroke-width="2.5"/></g><g fill="${d.ink}">${lettering('signature',r.caption.toLocaleUpperCase('fr'),h*.11,25,h*.08,33,'sans-serif')}${lettering('titre',title,h*.593,92,h*.195,18,d.font)}${lettering('texte',r.line,h*.813,37,h*.132,35,d.font)}</g><path transform="translate(${cx} ${h*.921})" d="M-9 0L0 -9L9 0L0 9Z" fill="${d.accent}"/></svg>`;
}
export function parts(rows:Material[],qty:number){
 const grouped=new Map<string,{name:string;unit:string;total:number;cost:number|null}>();
 if(!rows.length)throw Error('Ajoutez au moins une fourniture.');
 const lines=rows.map((m,i)=>{
  const name=m.name.trim(),unit=m.unit.trim();
  if(!name||!unit)throw Error(`Fourniture ${i+1} : précisez le nom et l’unité.`);
  const per=numberIn(m.amount,'Quantité de '+name,.0001,100000),price=m.price.trim()?money(m.price,'Prix de '+name):null;
  const total=Math.round(per*qty*10000)/10000,cost=price===null?null:Math.round(total*Math.round(price*100))/100;
  if(!total||cost!==null&&cost>1e10)throw Error('Quantité ou montant hors limites pour '+name+'.');
  const key=JSON.stringify([normalizeWords(name),normalizeWords(unit)]);
  const previous=grouped.get(key);
  grouped.set(key,{name,unit,total:Math.round(((previous?.total??0)+total)*10000)/10000,cost:cost===null||previous?.cost===null?null:((previous?.cost??0)+cost)});
  return {name,unit,per,price,total,cost};
 });
 return {lines,supplies:[...grouped.values()]};
}
export function estimate(bom:ReturnType<typeof parts>,fee:number,qty:number){
 if(bom.lines.some(m=>m.cost===null))throw Error('Renseignez chaque prix unitaire pour chiffrer la série.');
 const cents=bom.lines.reduce((v,m)=>v+Math.round(m.cost!*100),0);
 const labor=Math.round(fee*100)*qty;
 return {materiel:cents/100,prestation:labor/100,total:(cents+labor)/100};
}
export function sequence(spec:Declaration,qty:number){
 const daily=numberIn(spec.daily,'Capacité par jour',.0001,1000000),days=spec.days.trim()?numberIn(spec.days,'Délai maximal',1,100000,true):undefined;
 const steps=spec.steps.split(/\n/).map(s=>s.trim()).filter(Boolean);
 if(!steps.length)throw Error('Décrivez au moins une étape de production.');
 const needed=Math.ceil(qty/daily);
 return {steps,needed,days,excess:days?Math.max(needed-days,0):0};
}
export function technical(s:Declaration){
 const materials=s.materials.map(m=>`${m.name} · ${m.amount} ${m.unit}`).join('\n');
 return Object.entries({'Quantité':s.quantity,'Dimensions':sizeOf(s).label,'Complément de cotes':s.dimensions,'Format demandé':s.format,'Capacités déclarées':s.skills,'Matières par pièce':materials,'Contraintes':s.constraints,'Méthode':s.method,'Machines et outils':s.machines,'Unités par jour':s.daily,'Délai en jours':s.days,'Étapes':s.steps,'Tarif par pièce (€)':s.fee,'Plafond de la série (€)':s.ceiling}).filter(([,v])=>v.trim()).map(([k,v])=>k+' : '+v).join('\n');
}
const cell=(x:unknown)=>{
 const s=String(x??'');
 return '"'+(/^[\s\p{Cc}]*[=+@-]/u.test(s)?"'":'')+s.replace(/"/g,'""')+'"';
};
const csv=(rows:unknown[][])=>'\ufeff'+rows.map(row=>row.map(cell).join(';')).join('\r\n');
export type Results={maquette?:string;nomenclature?:ReturnType<typeof parts>;séquence?:ReturnType<typeof sequence>;fiche?:string;chiffrage?:ReturnType<typeof estimate>};
export function filesFor(r:Request,results:Results,summary:string):Output[]{
 const out:Output[]=[];
 const add=(label:string,name:string,text:string,type='text/plain')=>out.push({label,name,text,type:type+';charset=utf-8'});
 const bom=results.nomenclature;
 if(results.maquette)add('Visuel éditable','composition.svg',results.maquette,'image/svg+xml');
 if(bom){
  add('Nomenclature','nomenclature.csv',csv([['Composant','Unité','Par pièce','Quantité totale','Prix unitaire EUR','Total EUR'],...bom.lines.map(m=>[m.name,m.unit,m.per,m.total,m.price,m.cost])]),'text/csv');
  add('Fournitures','fournitures.csv',csv([['Désignation','Unité','Quantité à prévoir','Estimation EUR'],...bom.supplies.map(m=>[m.name,m.unit,m.total,m.cost===null?'':m.cost.toFixed(2)])]),'text/csv');
 }
 if(results.fiche)add('Fiche technique','fiche-technique.txt',results.fiche+'\n\n'+disclaimer);
 if(results.séquence)add('Séquence','sequence.txt',results.séquence.steps.map((s,i)=>`${i+1}. ${s}`).join('\n')+`\nDurée estimée : ${results.séquence.needed} j\n\n${disclaimer}`);
 if(results.chiffrage)add('Chiffrage','chiffrage.txt',`Matières : ${euro(results.chiffrage.materiel)}\nPrestation : ${euro(results.chiffrage.prestation)}\nTotal estimé : ${euro(results.chiffrage.total)}\n\nEstimation uniquement, sans transaction.`);
 add('Synthèse','synthese.txt',summary);
 add('Gabarit privé','gabarit.aime.json',JSON.stringify({format:'aime-creation-1',avis:disclaimer,request:r},null,2),'application/json');
 return out;
}
