import {focusNotice} from './warning-window.js';
import {formatTime,remaining,rewardSummary} from './core.js';

const $=id=>document.getElementById(id);
const count=$('count');
let deadline=null;
let changed=false;
let host='';
// Short copy: the countdown carries the urgency, the title says what to do.
const copy={
  site:[h=>`Leave ${h}`,()=>''],
  away:[()=>'Look back at the screen',()=>''],
  paused:[()=>'Focus paused',()=>'Look back at the screen to resume.'],
  camera:[()=>'Camera needs attention',()=>'Open Set up camera, then resume from Focus Machine.'],
  ended:[()=>'Focus session ended',h=>`You stayed on ${h}. Treats you earned are kept.`],
};
const badges={site:'FOCUS TIME FROZEN',away:'FOCUS TIME FROZEN',paused:'FOCUS PAUSED',camera:'FOCUS PAUSED',ended:'SESSION ENDED'};

function drawClock(){
  if(deadline===null)return;
  const value=String(Math.max(0,Math.ceil((deadline-Date.now())/1000)));
  if(count.textContent!==value)count.textContent=value;
}
function setText(id,text){if($(id).textContent!==text)$(id).textContent=text;}
function statusLine(state){
  const s=state?.session,parts=[];
  if(s?.kind==='focus'&&!s.goalReached&&remaining(s)>0)parts.push(`${formatTime(remaining(s))} LEFT`);
  const treats=rewardSummary(state).available;
  parts.push(`${treats} ${treats===1?'TREAT':'TREATS'} BANKED`);
  return parts.join(' · ');
}
function show(state){
  const n=focusNotice(state?.session);
  if(!n){window.close();return;}
  const [title,message]=copy[n.kind];
  host=n.host||'';
  $('notice').dataset.kind=n.kind;
  setText('badge',badges[n.kind]);
  setText('title',title(host));
  setText('message',message(host));
  setText('status',statusLine(state));
  $('leave').hidden=n.kind!=='site';
  $('dismiss').hidden=!['ended','camera'].includes(n.kind);
  deadline=n.deadline??null;
  $('count-row').hidden=deadline===null;
  drawClock();
}
function onHost(url){
  try{const h=new URL(url).hostname;return Boolean(host)&&(h===host||h.endsWith(`.${host}`));}catch{return false;}
}
// Send every active tab that is on the blocked site to a new tab page.
async function leaveSite(){
  const tabs=await chrome.tabs.query({active:true,windowType:'normal'});
  await Promise.all(tabs.filter(t=>onHost(t.pendingUrl||t.url)).map(t=>chrome.tabs.update(t.id,{url:'chrome://newtab/'}).catch(()=>chrome.tabs.update(t.id,{url:'about:blank'}))));
}
chrome.storage.onChanged.addListener((changes,area)=>{
  if(area==='local'&&changes.state){changed=true;show(changes.state.newValue);}
});
chrome.storage.local.get('state').then(({state})=>{if(!changed)show(state);});
$('dismiss').addEventListener('click',()=>window.close());
$('leave').addEventListener('click',()=>leaveSite().catch(console.warn));
setInterval(drawClock,200);
