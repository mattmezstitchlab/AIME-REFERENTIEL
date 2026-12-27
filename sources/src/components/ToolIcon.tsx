import {CalendarDays,Camera,FileCheck2,Gift,Handshake,MessageCircle,Music,Route,ShieldCheck,UsersRound,Wallet} from 'lucide-react';
import type {AgentId} from '../agentic/engine/types';

// Géométrie commune au cadran, aux listes, au guide et aux planches de validation.
const buttonIcons={planning:CalendarDays,invites:UsersRound,budget:Wallet,cagnotte:Gift,prestataires:Handshake,contrats:FileCheck2,logistique:Route,musique:Music,communication:MessageCircle,souvenirs:Camera,securite:ShieldCheck};
export function ToolIcon({id,size}:{id:AgentId;size?:number}){
  // Un SVG imbriqué sans dimensions physiques hérite du viewport entier, pas de celui du bouton.
  if(id==='placement')return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" aria-hidden><circle cx="7" cy="7" r="3.15"/><circle cx="17" cy="7" r="3.15"/><circle cx="7" cy="17" r="3.15"/><circle cx="17" cy="17" r="3.15"/></svg>;
  const Icon=buttonIcons[id];return <Icon size={size} aria-hidden/>;
}
