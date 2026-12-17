import React from 'react';

const ink = '#253640';
const skins = ['#f4c79e','#d39c76','#9f6854','#ebad8b','#7d5248'];
const coats = ['#a14d59','#497b9b','#a27545','#7468a3','#5a936d','#c16652','#566b8d','#af798a','#81744c','#477b78'];
const hairs = ['#2e303d','#694638','#b3754d','#d1b368','#a5adb6','#5b4b71'];

export function TrainerAvatar({ id = 0, hero = false }) {
  const seed = hero ? 17 : id;
  const variant = Math.floor(seed / 10);
  const skin = skins[(seed + variant) % skins.length];
  const coat = hero ? '#376c9a' : coats[seed % coats.length];
  const hair = hairs[(seed * 3 + variant + 1) % hairs.length];
  const accent = ['#f1d275','#8ed4c5','#f1a799','#c9b8ec','#b9d585'][seed % 5];
  const hat = (seed + variant) % 5;
  return <svg className="sprite avatar-art" viewBox="0 0 32 36" shapeRendering="crispEdges" role="img" aria-label={hero ? 'Your trainer ready to battle' : `Unique trainer avatar ${id + 1}`}>
    <rect x="10" y="32" width="7" height="3" fill={ink}/><rect x="20" y="32" width="7" height="3" fill={ink}/>
    <rect x="10" y="25" width="7" height="8" fill="#3b515c"/><rect x="20" y="25" width="7" height="8" fill="#3b515c"/>
    <rect x="5" y="14" width="24" height="15" fill={ink}/><rect x="7" y="15" width="20" height="12" fill={coat}/>
    <rect x="7" y="16" width="4" height="11" fill={accent}/><rect x="23" y="16" width="4" height="11" fill={accent}/>
    <rect x="14" y="16" width="6" height="10" fill="#f1dfbd"/><rect x="16" y="17" width="2" height="8" fill={accent}/>
    <rect x="2" y="16" width="5" height="11" fill={coat}/><rect x="27" y="16" width="5" height="11" fill={coat}/>
    <rect x="2" y="25" width="5" height="4" fill={skin}/><rect x="27" y="25" width="5" height="4" fill={skin}/>
    <rect x="11" y="11" width="14" height="6" fill={skin}/><rect x="9" y="3" width="18" height="12" fill={ink}/><rect x="11" y="5" width="14" height="9" fill={skin}/>
    <rect x="11" y="4" width="14" height="4" fill={hair}/><rect x="9" y="7" width="3" height="5" fill={hair}/><rect x="24" y="7" width="3" height="5" fill={hair}/>
    <rect x="14" y="10" width="2" height="2" fill={ink}/><rect x="21" y="10" width="2" height="2" fill={ink}/>
    <rect x="17" y="13" width="3" height="1" fill={ink}/>
    {hat === 0 && <><rect x="8" y="2" width="20" height="4" fill={coat}/><rect x="5" y="6" width="24" height="2" fill={accent}/></>}
    {hat === 1 && <><rect x="10" y="0" width="17" height="5" fill={coat}/><rect x="8" y="5" width="21" height="3" fill={accent}/></>}
    {hat === 2 && <><rect x="8" y="7" width="21" height="2" fill={accent}/><rect x="24" y="6" width="3" height="7" fill={accent}/></>}
    {hat === 3 && <><rect x="7" y="2" width="22" height="4" fill={hair}/><rect x="13" y="0" width="8" height="3" fill={hair}/></>}
    {hat === 4 && <><rect x="10" y="1" width="16" height="4" fill={accent}/><rect x="8" y="5" width="20" height="2" fill={coat}/></>}
    {hero && <><rect x="27" y="18" width="5" height="5" fill={skin}/><rect x="28" y="14" width="4" height="5" fill={skin}/></>}
  </svg>;
}

export function Creature({ kind, label }) {
  return <svg className="sprite creature-art" viewBox="0 0 40 40" shapeRendering="crispEdges" role="img" aria-label={label || kind}>
    {kind === 'rock' && <>
      <path d="M7 33H4V22h3v-7h4v-5h7V7h10v3h5v5h3v7h2v11h-5v3H10v-3Z" fill={ink}/>
      <path d="M8 30V22h3v-7h5v-4h12v4h5v7h2v8h-5v3H12v-3Z" fill="#8e9ea4"/>
      <path d="M11 18h5v-4h12v3h4v5H11Z" fill="#b3c2c5"/><path d="M10 29h8v4h-6v-3h-2Zm21-7h4v8h-5v3h-8v-4h9Z" fill="#667980"/>
      <rect x="13" y="22" width="5" height="5" fill={ink}/><rect x="25" y="22" width="5" height="5" fill={ink}/><rect x="14" y="23" width="2" height="2" fill="white"/><rect x="26" y="23" width="2" height="2" fill="white"/>
      <rect x="19" y="29" width="5" height="2" fill={ink}/><rect x="8" y="13" width="4" height="4" fill="#d7e2dd"/><rect x="29" y="14" width="4" height="3" fill="#d7e2dd"/>
    </>}
    {kind === 'paper' && <>
      <path d="M9 3h18l6 6v27H9Z" fill={ink}/><path d="M12 5h14l5 5v23H12Z" fill="#fff8e5"/><path d="M26 5v6h5Z" fill="#9bcde1"/>
      <rect x="15" y="13" width="12" height="2" fill="#a8d4db"/><rect x="15" y="18" width="11" height="2" fill="#a8d4db"/><rect x="15" y="23" width="13" height="2" fill="#a8d4db"/>
      <rect x="16" y="27" width="3" height="3" fill={ink}/><rect x="25" y="27" width="3" height="3" fill={ink}/><rect x="20" y="30" width="5" height="2" fill="#e47772"/>
      <rect x="6" y="20" width="4" height="3" fill="#fff8e5"/><rect x="32" y="20" width="4" height="3" fill="#fff8e5"/>
    </>}
    {kind === 'scissors' && <>
      <path d="M17 22 5 6 9 3l13 15L34 3l4 3-13 16 8 11-3 3-9-10-9 10-3-3Z" fill={ink}/>
      <path d="M17 19 8 5l3-1 11 14L33 4l3 2-12 15Z" fill="#d5e6e7"/><path d="M17 22 7 34l3 1 12-12 9 12 2-2-10-12Z" fill="#a6c8ce"/>
      <rect x="15" y="18" width="10" height="8" fill="#586d78"/><rect x="18" y="20" width="4" height="4" fill="#f8d87b"/>
      <path d="M6 30h8v7H6l-3-3v-2Zm21 0h8l3 3-2 4h-9Z" fill="#e06d65"/><rect x="7" y="32" width="4" height="3" fill={ink}/><rect x="30" y="32" width="4" height="3" fill={ink}/>
      <rect x="14" y="12" width="3" height="3" fill="#fff8e5"/><rect x="25" y="12" width="3" height="3" fill="#fff8e5"/>
    </>}
  </svg>;
}
