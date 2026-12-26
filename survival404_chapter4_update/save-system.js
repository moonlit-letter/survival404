(function(root){'use strict';
const KEY='survival404-play.campaign.v1';
const obj=x=>x&&typeof x==='object'&&!Array.isArray(x), str=(x,n=80)=>typeof x==='string'?x.slice(0,n):'', num=x=>Number.isFinite(x)?Math.max(0,Math.min(1e6,x)):null;
const list=x=>Array.isArray(x)?[...new Set(x.filter(v=>typeof v==='string'&&v.length<=160))].slice(0,300):[];
const diff=x=>x==='hard'?'hard':'easy';
function audio(x){return obj(x)&&Number.isFinite(x.volume)&&typeof x.music==='boolean'?{volume:Math.max(0,Math.min(1,x.volume)),music:x.music}:null;}
function first(x){if(!obj(x)||!str(x.id,100)||!['easy','hard'].includes(x.difficulty)||!str(x.playerName,16))return null;return {id:str(x.id,100),playerName:str(x.playerName,16),difficulty:diff(x.difficulty),at:str(x.at,40),preparation:['chair','table','none'].includes(x.preparation)?x.preparation:null,seconds:num(x.seconds),counters:num(x.counters),hits:num(x.hits),energy:num(x.energy),perfects:num(x.perfects),escapes:num(x.escapes),flags:{boltLocked:true,chainLocked:true},audio:audio(x.audio)};}
/* Keep existing v1 files readable. Only completed chapters belong here.
   Retry points and individual manual saves stay in their original slots. */
const name404=x=>str(x,80).trim().replace(/[\x00-\x1f\x7f]/g,'').slice(0,16);
const itemIds=['water','noodles','tuna','snack','torch','aid','hammer','wipes','power','towel','tape','socks','bags','cells','pot','bread'];
function positions(value,ids){
  if(!obj(value))return undefined;
  const out={};
  for(const k of ids){
    const p=value[k];
    if(itemIds.includes(k)&&obj(p)&&Number.isInteger(p.x)&&p.x>=0&&p.x<10&&Number.isInteger(p.y)&&p.y>=0&&p.y<5&&typeof p.r==='boolean')
      out[k]={x:p.x,y:p.y,r:p.r};
  }
  return out;
}
function second(x){
  if(!obj(x)||!Array.isArray(x.found)||!Array.isArray(x.packed)||!obj(x.waterDone))return null;
  const found=list(x.found),packed=list(x.packed).filter(k=>found.includes(k));
  return {at:str(x.at,40),playerName:name404(x.playerName)||'나',difficulty:diff(x.difficulty),found,packed,
    packedLayout:positions(x.packedLayout,packed),waterDone:{bottle:x.waterDone.bottle===true,pot:x.waterDone.pot===true},
    clues:list(x.clues),visited:list(x.visited),stepsTaken:num(x.stepsTaken),audio:audio(x.audio)};
}
function third(x){
  if(!obj(x)||x.chapter!==3||x.cleared!==true||!name404(x.playerName)||!obj(x.diary)||!obj(x.remaining)||
    !['noodles','tuna','snack','bread'].includes(x.fed)||!['ask','watch'].includes(x.doorDecision))return null;
  const remaining={};
  for(const k of itemIds)if(Object.hasOwn(x.remaining,k)){
    const n=x.remaining[k];
    if(!Number.isInteger(n)||n<0||n>999)return null;
    remaining[k]=n;
  }
  if(x.diff!=null&&!['','easy','hard'].includes(x.diff))return null;
  return {chapter:3,cleared:true,at:str(x.at,40),date:str(x.date,10),playerName:name404(x.playerName),diff:str(x.diff,8),
    diary:{line:Number.isInteger(x.diary.line)?x.diary.line:-1,text:str(x.diary.text,200)},doorDecision:x.doorDecision,
    doorRole:str(x.doorRole,8),heard:list(x.heard),noise:num(x.noise),doorFailures:num(x.doorFailures),
    flags:{doorLocked:true,boltLocked:true,chainLocked:true,doorLockPowered:false},
    fed:x.fed,sharedMeal:list(x.sharedMeal).filter(k=>itemIds.includes(k)),mealWater:str(x.mealWater,12),
    sleeping:{bed:'윤세아',floor:name404(x.playerName)},packedLayout:positions(x.packedLayout,itemIds),
    remaining,reserveWater:x.reserveWater===true,companion:{name:'윤세아',nameKnown:true,
      bandageUsed:x.companion?.bandageUsed===true,hasGun:true,gunInBag:true,gunChecked:false,armScrape:true},
    news:{checkpointEmpty:true},edition:num(x.edition),audio:audio(x.audio)};
}
function fourth(x){
  if(!obj(x)||x.chapter!==4||x.cleared!==true||!name404(x.playerName)||!['easy','hard'].includes(x.diff)||
    !Number.isInteger(x.ammo)||x.ammo<1||x.ammo>3||!Number.isInteger(x.noise)||x.noise<0||x.noise>50||
    !Array.isArray(x.route)||x.route.length!==3||!x.route.every(n=>typeof n==='string'&&n.length<=60)||
    !['bag','case'].includes(x.bag)||!['noodles','tuna','snack','bread'].includes(x.breakfast)||
    !obj(x.remaining)||!(x.remaining[x.breakfast]>0)||x.breakfast==='noodles'&&(!x.remaining.pot||!x.reserveWater&&!x.remaining.water))return null;
  const goods={};
  for(const k of ['remaining','loot','lost','dinner']){
    const st=x[k];if(!obj(st))return null;
    goods[k]={};
    for(const key of itemIds)if(key in st){
      const n=st[key];if(!Number.isInteger(n)||n<0||n>1100)return null;goods[k][key]=n
    }
  }
  return {chapter:4,cleared:true,at:str(x.at,40),date:'2027-04-07',playerName:name404(x.playerName),diff:x.diff,...goods,
    reserveWater:x.reserveWater===true,bag:x.bag,route:x.route.map(n=>str(n,60)),ammo:x.ammo,noise:x.noise,
    phoneChargeMinutes:x.phoneChargeMinutes===20?20:0,powerBankChargeMinutes:x.powerBankChargeMinutes===20&&x.remaining.power?20:0,
    breakfast:x.breakfast,breakfastWater:x.breakfast==='noodles'?(x.reserveWater?'reserve':'bottle'):'none',breakfastConsumed:false,
    gridPower:true,runningWater:false,flags:{doorLocked:true,boltLocked:true,chainLocked:true,doorLockPowered:false,
    learnedAboutCommuter:true,stayingForSurvival:true,waitedAtDoor:true},
    companion:{name:'윤세아',hasGun:true,gunInBag:true,gunChecked:true,armScrape:true,bandageUsed:x.companion?.bandageUsed===true},
    audio:audio(x.audio)}
}
// Compare the complete history through the specified chapter, including the run ID.
function sameThrough(a,b,n){
  const x=normalize(a),y=normalize(b);
  if(!x||!y||x.id!==y.id)return false;
  for(let i=1;i<=n;i++)if(JSON.stringify(x.chapters[i])!==JSON.stringify(y.chapters[i]))return false;
  return true;
}
function link4(run){
  const v=normalize(run);
  if(!v?.chapters[3])throw Error('챕터 3 완료 기록이 필요합니다.');
  const saved=read();
  if(root.location?.protocol!=='file:'&&sameThrough(saved,v,3))
    return 'chapter4.html#from3='+encodeURIComponent(v.id)+'&at='+encodeURIComponent(v.chapters[3].at);
  return 'chapter4.html#continue404='+encodeURIComponent(JSON.stringify(v))
}

function normalize(x){
  if(!obj(x)||x.game!=='survival404-campaign'||x.version!==1||!obj(x.chapters)||Object.keys(x.chapters).some(k=>!['1','2','3','4'].includes(k)))return null;
  const one=first(x.chapters[1]),two=second(x.chapters[2]),three=third(x.chapters[3]),four=fourth(x.chapters[4]);
  if((x.chapters[4]!=null&&!four)||(x.chapters[1]!=null&&!one)||(x.chapters[2]!=null&&!two)||(x.chapters[3]!=null&&!three))return null;
  const id=one?.id||str(x.id,100);
  if(!id||(!one&&!two&&!three&&!four)||(one&&three&&!two)||((one||two)&&four&&!three))return null;
  if(one&&two&&(one.playerName!==two.playerName||one.difficulty!==two.difficulty))return null;
  if(three&&!three.diff&&two)three.diff=two.difficulty;
  if(three&&four&&(three.playerName!==four.playerName||(three.diff&&three.diff!==four.diff)))return null;
  if(two&&three&&(two.playerName!==three.playerName||(three.diff&&two.difficulty!==three.diff)))return null;
  return {game:'survival404-campaign',version:1,id,chapters:{...(one?{1:one}:{}),...(two?{2:two}:{}),...(three?{3:three}:{}),...(four?{4:four}:{})}};
}
function link3(run){
  const v=normalize(run);
  if(!v?.chapters[2])throw Error('챕터 2 완료 기록이 필요합니다.');
  const saved=read();
  // A normal site transition only needs an opaque run identifier.
  if(root.location?.protocol!=='file:'&&sameThrough(saved,v,2))
    return 'chapter3.html?v=4#from2='+encodeURIComponent(v.id);
  return 'chapter3.html?v=4#continue404='+encodeURIComponent(JSON.stringify(v));
}
function complete3(run,ask=()=>false){
  const v=normalize(run),old=read();
  if(!v?.chapters[3])throw Error('챕터 3 완료 기록이 올바르지 않습니다.');
  if(old){
    const same=old.id===v.id&&JSON.stringify(old.chapters[2])===JSON.stringify(v.chapters[2])&&
      JSON.stringify(old.chapters[1])===JSON.stringify(v.chapters[1]);
    if(same&&old.chapters[3]?.at===v.chapters[3].at)return old;
    // A standalone playthrough never silently removes earlier chapters.
    if(!v.chapters[2]&&(old.chapters[1]||old.chapters[2]))return null;
    if((!same||old.chapters[3])&&!ask())return null;
  }
  return write(v);
}
function read(){try{return normalize(JSON.parse(localStorage.getItem(KEY)||'null'));}catch(e){return null;}}
function write(value){const v=normalize(value);if(!v)throw Error('기록 형식 오류');localStorage.setItem(KEY,JSON.stringify(v));return v;}
function id(){return root.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);}
function make(one,two,runId){return normalize({game:'survival404-campaign',version:1,id:one?.id||runId||id(),chapters:{'1':one,'2':two}});}
function replaceEarlier(old,n,ask){
  if(!old.chapters[4]||typeof root.confirm!=='function')return ask();
  return root.confirm('챕터 '+n+' 결과로 공통 기록을 갱신하면 이후 챕터의 완료 기록이 4장까지 지워집니다. 각 장의 진행 저장은 유지됩니다. 교체할까요?');
}
function complete1(raw,ask=()=>false){const one=first(raw);if(!one)throw Error('챕터 1 기록 없음');const old=read();if(old?.id===one.id)return old;if(old&&!replaceEarlier(old,1,ask))return null;return write(make(one));}
function complete2(context,raw,ask=()=>false){const two=second(raw);if(!two)throw Error('챕터 2 기록 없음');const one=first(context?.one),runId=one?.id||str(context?.id,100);if(!runId)throw Error('플레이 기록 ID 없음');const old=read();if(old&&(old.id!==runId||old.chapters['2']||old.chapters['3']||old.chapters['4'])&&!replaceEarlier(old,2,ask))return null;return write(make(one,two,runId));}
function download(value,name='survival404_campaign.json'){const url=URL.createObjectURL(new Blob([JSON.stringify(value,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);}
function link(one){const v=first(one);if(!v)throw Error('챕터 1 기록 없음');return 'chapter2_step4.html#continue404='+encodeURIComponent(JSON.stringify({playerName:v.playerName,diff:v.difficulty,audioPrefs404:v.audio,campaign404:v}));}
function incoming(){try{if(!location.hash.startsWith('#continue404='))return null;return first(JSON.parse(decodeURIComponent(location.hash.slice(13))).campaign404);}catch(e){return null;}}
root.Survival404=Object.freeze({KEY,first,second,third,fourth,sameThrough,link4,link3,complete3,normalize,read,write,id,make,complete1,complete2,download,link,incoming});
})(globalThis);
