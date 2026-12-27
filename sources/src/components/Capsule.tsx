import { useId, useEffect, useRef, useState, type ReactNode } from 'react';
import { FINISHES, useSettings, type Config, type Kind } from '../settings';
import type { Camera, Assembly } from '../scene/viewer';
import {BadgeCheck,BriefcaseBusiness,ContactRound,Files,Handshake,Heart,Layers,Lightbulb,Sparkles,UserRound,UsersRound} from 'lucide-react';
// Géométries et coordonnées du SVG de secours du PDF, découpées en groupes interactifs.
export function Weave({ id, lit = true }: { id: string; lit?: boolean }) {
  return (
    <g fill="none" stroke={`url(#${id})`} strokeWidth="1.2" opacity={lit ? 1 : 0.16}>
      {Array.from({ length: 40 }, (_, i) => {
        const a = (i / 40) * Math.PI * 2;
        return (
          <circle
            key={i}
            cx={(588 + Math.cos(a) * 30).toFixed(1)}
            cy={(380 + Math.sin(a) * 30).toFixed(1)}
            r="78"
          />
        );
      })}
    </g>
  );
}
export function Logo() {
  const id = useId();
  return (
    <svg width="38" height="38" viewBox="475 267 226 226" className="brand-rosace" aria-hidden>
      <Defs id={id} finish="titanium" />
      <Weave id={id} />
    </svg>
  );
}
function Defs({ id, finish }: { id: string; finish: Config['finish'] }) {
  const f = FINISHES[finish],
    natural = finish === 'titanium';
  return (
    <defs>
      <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="480" y1="270" x2="690" y2="490">
        <stop stopColor="#7fe0dd" />
        <stop offset=".35" stopColor="#72bdf5" />
        <stop offset=".68" stopColor="#afa8f8" />
        <stop offset="1" stopColor="#e0a0dc" />
      </linearGradient>
      <linearGradient id={id + 'T'} x1="0" y1="0" x2="1" y2="1">
        <stop stopColor={natural ? '#c4bbb0' : f.color} />
        <stop offset=".45" stopColor={natural ? '#4e4943' : f.secondary} />
        <stop offset=".76" stopColor={natural ? '#a89f92' : f.color} />
        <stop offset="1" stopColor={natural ? '#5d5750' : f.secondary} />
      </linearGradient>
      <linearGradient id={id + 'L'} x2="0" y2="1">
        <stop stopColor="white" stopOpacity=".7" />
        <stop offset=".05" stopColor="white" stopOpacity=".08" />
        <stop offset=".31" stopOpacity=".25" />
        <stop offset=".78" stopOpacity=".64" />
        <stop offset=".96" stopOpacity=".1" />
        <stop offset="1" stopOpacity=".8" />
      </linearGradient>
      <linearGradient id={id + 'E'} x2=".26" y2="1">
        <stop stopColor="white" stopOpacity=".82" />
        <stop offset=".32" stopColor="#ece7de" stopOpacity=".28" />
        <stop offset=".55" stopColor="#46413c" stopOpacity=".4" />
        <stop offset=".88" stopColor="#817b74" stopOpacity=".48" />
        <stop offset=".98" stopColor="#eeeeef" stopOpacity=".7" />
        <stop offset="1" stopOpacity=".1" />
      </linearGradient>
      <linearGradient id={id + 'C'} x2=".18" y2="1">
        <stop stopColor="#292a30" />
        <stop offset=".47" stopColor="#1d1d20" />
        <stop offset="1" stopColor="#0d0e12" />
      </linearGradient>
      <filter id={id + 'G'} x="-30%" y="-30%" width="160%" height="160%">
        <feGaussianBlur stdDeviation="5" />
      </filter>
    </defs>
  );
}
export function Disc({ layer = 'all' }: { layer?: 'all' | 'rim' | 'inner' | 'light' | 'weave' | 'touch' }) {
  const { cfg } = useSettings();
  const id = useId();
  const show = (a: typeof layer) => a === layer || layer === 'all';
  return (
    <>
      <Defs id={id} finish={cfg.finish} />
      {show('rim') && (
        <>
          <circle cx="588" cy="380" r="158" fill={`url(#${id}T)`} />
          <circle cx="588" cy="380" r="158" fill={`url(#${id}L)`} stroke="#eee" strokeOpacity=".38" />
        </>
      )}
      {show('inner') && (
        <>
          <circle cx="588" cy="380" r="122" fill="#46423d" />
          <circle cx="588" cy="380" r="113" fill="#0a0b10" />
        </>
      )}
      {show('light') && (
        <g opacity={cfg.rosette ? 1 : 0.18}>
          <circle
            cx="588"
            cy="380"
            r="133"
            fill="none"
            stroke={`url(#${id})`}
            strokeWidth="8"
            filter={`url(#${id}G)`}
          />
          <circle cx="588" cy="380" r="133" fill="none" stroke={`url(#${id})`} strokeWidth="5" />
        </g>
      )}
      {show('weave') && (
        <g className="weave">
          <g opacity={cfg.rosette ? 0.45 : 0} filter={`url(#${id}G)`}>
            <Weave id={id} />
          </g>
          <Weave id={id} lit={cfg.rosette} />
        </g>
      )}
      {show('touch') && (
        <>
          <circle cx="588" cy="380" r="46" fill="#0a0b10" />
          <path d="M563 380h50M588 355v50" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
        </>
      )}
    </>
  );
}
export function Diagram() {
  return (
    <div className="explode-diagram">
      {(['rim', 'inner', 'light', 'weave', 'touch'] as const).map((layer, i) => (
        <div key={layer}>
          <svg aria-hidden viewBox="420 212 336 336">
            <Disc layer={layer} />
          </svg>
          <b>{i + 1}</b>
        </div>
      ))}
    </div>
  );
}
export function CircleView({
  asm = 'assembled',
  camera = 'front',
  xray = false,
  compact = false,
  onReady,
  zoom = 1,
  energized = false,
}: {
  asm?: Assembly;
  camera?: Camera;
  xray?: boolean;
  compact?: boolean;
  energized?: boolean;
  onReady?: (v: boolean) => void;
  zoom?: number;
}) {
  const { cfg, params, motion, gl, enableGl, pref } = useSettings();
  const ref = useRef<HTMLDivElement>(null);
  const renderer = useRef<import('../scene/viewer').Viewer | null>(null);
  const latest = useRef({cfg, params, motion, asm, camera, xray, zoom, compact, energized});
  useEffect(() => {
    latest.current = {cfg, params, motion, asm, camera, xray, zoom, compact, energized};
    renderer.current?.update(latest.current);
  }, [cfg, params, motion, asm, camera, xray, zoom, compact, energized]);
  useEffect(() => {
    if (pref.flat || !gl) return;
    let gone = false;
    const el = ref.current!;
    const fail = () => {
      if (!gone) {
        onReady?.(false);
        enableGl(false);
      }
    };
    const delay = window.setTimeout(
      () => {
        import('../scene/viewer')
          .then((m) => {
            if (gone) return;
            renderer.current = m.mount(el, latest.current, fail);
            requestAnimationFrame(() => {
              if (!gone) onReady?.(true);
            });
          })
          .catch(fail);
      },
      compact ? 450 : 40,
    );
    return () => {
      gone = true;
      clearTimeout(delay);
      onReady?.(false);
      renderer.current?.dispose();
      renderer.current = null;
    };
  }, [pref.flat, gl, compact,enableGl,onReady]);
  return <div className={'circle-view ' + (compact ? 'partial' : '')} ref={ref} aria-hidden />;
}
function PlusLayer() {
  const { cfg } = useSettings();
  return (
    <svg className="plus-layer" viewBox="396 188 384 384" aria-hidden>
      {cfg.rosette && (
        <g opacity=".55" style={{ mixBlendMode: 'screen', filter: 'blur(3px)' }}>
          <Disc layer="light" />
          <Disc layer="weave" />
        </g>
      )}
      <Disc layer="touch" />
    </svg>
  );
}
export function Solo({
  asm = 'assembled',
  cam = 'front',
  xray = false,
  zoom = 1,
  command,
}: {
  asm?: Assembly;
  cam?: Camera;
  xray?: boolean;
  zoom?: number;
  command?: () => void;
}) {
  const [ready, setReady] = useState(false);
  return (
    <div className="solo" data-ready={ready}>
      <CircleView asm={asm} camera={cam} xray={xray} onReady={setReady} zoom={zoom} />
      {!ready &&
        (asm === 'exploded' ? (
          <Diagram />
        ) : (
          <svg className="solo-fallback" viewBox="370 162 436 436">
            <Disc />
          </svg>
        ))}
      {command && (
        <button aria-label="CIRCLE + · Connexions et organisation" className="story-plus" onClick={command}>
          {ready && <PlusLayer />}
        </button>
      )}
    </div>
  );
}
// Les repères sont liés au rôle du module, pas à l'ordre de la liste des talents.
const legends={
  mariage:{AI:[Handshake,Sparkles,Lightbulb],ME:[Heart,UsersRound,Files],ai:'Prestataires, compétences et solutions',me:'Mariés, invités et documents'},
  professionnelle:{AI:[UsersRound,BadgeCheck,Layers],ME:[BriefcaseBusiness,ContactRound,Files],ai:'Collaborateurs, compétences et prestations',me:'Entreprise, informations et documents'},
  personnelle:{AI:[Sparkles,BadgeCheck,Lightbulb],ME:[UserRound,ContactRound,Files],ai:'Compétences, talents et solutions',me:'Identité, informations et documents'},
  association:{AI:[UsersRound,Handshake,Sparkles],ME:[Heart,ContactRound,Files],ai:'Membres, missions et talents',me:'Association, informations et documents'},
  evenement:{AI:[UsersRound,Sparkles,Lightbulb],ME:[Layers,ContactRound,Files],ai:'Intervenants, prestations et solutions',me:'Événement, informations et documents'},
  projet:{AI:[UsersRound,Sparkles,Lightbulb],ME:[Layers,ContactRound,Files],ai:'Équipe, talents et solutions',me:'Projet, informations et documents'},
};
export function Capsule({
  flat = false,
  kind = 'mariage',
  asm = 'assembled',
  focus = '',
  commands,
  mini = false,
  energized = false,
  children,
}: {
  flat?: boolean;
  kind?:Kind;
  asm?: Assembly;
  focus?: string;
  commands?: (s: string) => void;
  mini?: boolean;
  energized?: boolean;
  children?: ReactNode;
}) {
  const { cfg, pref, gl } = useSettings();
  const id = useId();
  const [ready, setReady] = useState(false);
  const active = !flat && !pref.flat && gl;
  const small = asm === 'separated';
  const legend=legends[kind];
  return (
    <div
      className={'capsule ' + (small ? 'separate ' : '') + (mini ? 'mini ' : '') + focus}
      role="group"
      aria-label="Capsule AIME AI + ME"
    >
      <svg className="modules" viewBox="40 205 1096 350" aria-hidden>
        <Defs id={id} finish={cfg.finish} />
        {(['AI', 'ME'] as const).map((label, i) => {
          const x = i ? 693 : 62,
            tx = i ? 920 : 255;
          return (
            <g key={label} className={'half half' + i}>
              <rect
                x={x}
                y="267"
                width="420"
                height="227"
                rx="113"
                fill="#1d1d20"
                stroke={`url(#${id}T)`}
                strokeWidth="18"
              />
              <rect
                x={x}
                y="267"
                width="420"
                height="227"
                rx="113"
                fill={`url(#${id}C)`}
                stroke={`url(#${id}L)`}
                strokeWidth="18"
              />
              <rect
                x={x}
                y="267"
                width="420"
                height="227"
                rx="113"
                fill="none"
                stroke={`url(#${id}E)`}
                strokeWidth="1.6"
              />
              <text
                x={tx}
                y="408"
                fill="#f3efe8"
                fontSize="78"
                textAnchor="middle"
                fontFamily="-apple-system,Helvetica,Arial"
                fontWeight="400"
              >
                {label}
              </text>
              {!mini&&<g className="part-icons" data-part={label}>{legend[label].map((Icon,j)=>(
                <Icon key={j} x={tx+(j-1)*44-14} y={428} size={28} strokeWidth={1.7}/>
              ))}</g>}
            </g>
          );
        })}
      </svg>
      <div className="orbit-center">
        {(!active || !ready) && (
          <svg className="circle-fallback" viewBox="396 188 384 384" aria-hidden>
            <Disc />
          </svg>
        )}
        {active && <CircleView compact onReady={setReady} energized={energized} />}
        {active && ready && <PlusLayer />}
      </div>
      {commands && (
        <>
          <button
            className="hit ai"
            aria-label={'AI · '+legend.ai} title={'AI · '+legend.ai}
            onClick={() => commands('ai')}
          />
          <button
            className="hit plus"
            aria-label="CIRCLE + · Connexions et organisation" title="Connexions, coordination, simulations et décisions"
            onClick={() => commands('circle')}
          />
          <button
            className="hit me"
            aria-label={'ME · '+legend.me+' et mémoire'} title={'ME · '+legend.me}
            onClick={() => commands('me')}
          />
        </>
      )}
      {children}
    </div>
  );
}
