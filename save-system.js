/* Survival 404 campaign API v1: completion records only, not retry checkpoints. */
(function(root){'use strict';
const KEY='survival404-play.campaign.v1';
const obj=x=>x&&typeof x==='object'&&!Array.isArray(x), str=(x,n=80)=>typeof x==='string'?x.slice(0,n):'', num=x=>Number.isFinite(x)?Math.max(0,Math.min(1e6,x)):null;
const list=x=>Array.isArray(x)?[...new Set(x.filter(v=>typeof v==='string'&&v.length<=160))].slice(0,300):[];
const diff=x=>x==='hard'?'hard':'easy';
function audio(x){return obj(x)&&Number.isFinite(x.volume)&&typeof x.music==='boolean'?{volume:Math.max(0,Math.min(1,x.volume)),music:x.music}:null;}
function first(x){if(!obj(x)||!str(x.id,100)||!['easy','hard'].includes(x.difficulty)||!str(x.playerName,16))return null;return {id:str(x.id,100),playerName:str(x.playerName,16),difficulty:diff(x.difficulty),at:str(x.at,40),preparation:['chair','table','none'].includes(x.preparation)?x.preparation:null,seconds:num(x.seconds),counters:num(x.counters),hits:num(x.hits),energy:num(x.energy),perfects:num(x.perfects),escapes:num(x.escapes),flags:{boltLocked:true,chainLocked:true},audio:audio(x.audio)};}
function second(x){if(!obj(x))return null;return {at:str(x.at,40),playerName:str(x.playerName,16),difficulty:diff(x.difficulty),found:list(x.found),packed:list(x.packed).filter(v=>list(x.found).includes(v)),waterDone:{bottle:x.waterDone?.bottle===true,pot:x.waterDone?.pot===true},clues:list(x.clues),visited:list(x.visited),stepsTaken:num(x.stepsTaken),audio:audio(x.audio)};}
function normalize(x){if(!obj(x)||x.game!=='survival404-campaign'||x.version!==1||!obj(x.chapters))return null;const one=first(x.chapters['1']),two=second(x.chapters['2']);if(!one&&!two)return null;const id=one?.id||str(x.id,100);if(!id)return null;return {game:'survival404-campaign',version:1,id,chapters:{...(one?{'1':one}:{}),...(two?{'2':two}:{})}};}
function read(){try{return normalize(JSON.parse(localStorage.getItem(KEY)||'null'));}catch(e){return null;}}
function write(value){const v=normalize(value);if(!v)throw Error('기록 형식 오류');localStorage.setItem(KEY,JSON.stringify(v));return v;}
function id(){return root.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);}
function make(one,two,runId){return normalize({game:'survival404-campaign',version:1,id:one?.id||runId||id(),chapters:{'1':one,'2':two}});}
function complete1(raw,ask=()=>false){const one=first(raw);if(!one)throw Error('챕터 1 기록 없음');const old=read();if(old?.id===one.id)return old;if(old&&!ask())return null;return write(make(one));}
function complete2(context,raw,ask=()=>false){const two=second(raw);if(!two)throw Error('챕터 2 기록 없음');const one=first(context?.one),runId=one?.id||str(context?.id,100);if(!runId)throw Error('플레이 기록 ID 없음');const old=read();if(old&&(old.id!==runId||old.chapters['2'])&&!ask())return null;return write(make(one,two,runId));}
function download(value,name='survival404_campaign.json'){const url=URL.createObjectURL(new Blob([JSON.stringify(value,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);}
function link(one){const v=first(one);if(!v)throw Error('챕터 1 기록 없음');return 'chapter2_step4.html#continue404='+encodeURIComponent(JSON.stringify({playerName:v.playerName,diff:v.difficulty,audioPrefs404:v.audio,campaign404:v}));}
function incoming(){try{if(!location.hash.startsWith('#continue404='))return null;return first(JSON.parse(decodeURIComponent(location.hash.slice(13))).campaign404);}catch(e){return null;}}
root.Survival404=Object.freeze({KEY,first,second,normalize,read,write,id,make,complete1,complete2,download,link,incoming});
})(globalThis);
