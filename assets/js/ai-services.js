/* Missed-call calculator, package quiz and call-time picker. Nothing is saved or sent. */
const $=id=>document.getElementById(id);
const fmt=n=>'$'+Math.round(n).toLocaleString('en-US');
const tiers=[["Watch",99],["Control",297],["Command",449],["OpsTower",797]];
function calc(){const c=+$('sCalls').value,r=+$('sRate').value,j=+$('sJob').value;
 $('oCalls').textContent=c;$('oRate').textContent=r+'%';$('oJob').textContent=fmt(j);
 const risk=c*4.33*(r/100)*j;
 $('risk').textContent=fmt(risk);
  $('cmp').innerHTML=tiers.map(([n,p])=>`<div class="${risk>p?'ok':''}"><b>${fmt(p)}</b><span>${n}</span></div>`).join('');
 const months=Math.floor(j/297);$('verdict').textContent=j>=297?`One saved job every ${months>1?months+' months':'month'} covers Control's $297 monthly fee. The $1,000 setup is separate.`:`${Math.ceil(297/j)} saved jobs a month cover Control's $297 monthly fee. The $1,000 setup is separate.`}
['sCalls','sRate','sJob'].forEach(id=>$(id).addEventListener('input',calc));calc();
const ans=[null,null,null];
document.querySelector('.quiz').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const q=+b.dataset.q;ans[q]=+b.dataset.o;
 b.parentNode.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));
 if(ans.includes(null)){$('answer').textContent=`${ans.filter(a=>a!==null).length} of 3 answered`;return}
 const pick=ans[2]===2?'OpsTower':ans[1]>=1||ans[0]===2?'Command':ans[0]===1?'Control':'Watch';$('answer').textContent=`Your fit: ${pick}.`;
 document.querySelectorAll('.floor').forEach(f=>{const on=f.dataset.t===pick;f.classList.toggle('fit',on);f.querySelector('.flag')?.remove();if(on)f.firstElementChild.insertAdjacentHTML('afterbegin','<span class="flag">Best fit</span>')})});
// Next 5 weekdays after today in Eastern time (never past or today), skipping holidays.
const CLOSED=['12-24','12-25','01-01'];
const days=[];const d=new Date(new Date().toLocaleDateString('en-CA',{timeZone:'America/New_York'})+'T12:00:00');
while(days.length<5){d.setDate(d.getDate()+1);const md=String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');if(d.getDay()%6&&!CLOSED.includes(md))days.push(new Date(d))}
let day=0,slot=null;const slots=["9:00 AM","10:30 AM","12:00 PM","1:30 PM","3:00 PM","4:30 PM"];
function drawB(){$('days').innerHTML=days.map((x,k)=>`<button type="button" aria-pressed="${k===day}" data-d="${k}">${x.toLocaleDateString('en-US',{weekday:'short'})}<small>${x.toLocaleDateString('en-US',{month:'short',day:'numeric'})}</small></button>`).join('');
 $('slots').innerHTML=slots.map((s,k)=>`<button type="button" aria-pressed="${k===slot}" data-s="${k}">${s}</button>`).join('')}
drawB();
const MAIL='info@opstower.ai';
function upd(){const dl=days[day].toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'});
 const subj=slot===null?`Call request: ${dl}`:`Call request: ${dl} at ${slots[slot]} Eastern`;
 const bodyTxt=`Hi, I'd like a 15-minute call${slot===null?` on ${dl}`:` on ${dl} at ${slots[slot]} Eastern`}.\n\nName:\nMobile number:\nBusiness:\n`;
 $('bookMail').href=`mailto:${MAIL}?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(bodyTxt)}`;
 $('conf').textContent=slot===null?'Pick a time too. The email opens with your day and time filled in, and we reply to confirm.':`You picked ${dl} at ${slots[slot]} Eastern. Tap "Email us this time" to send it, and we reply to confirm. Nothing is booked until we do.`}
$('days').addEventListener('click',e=>{const b=e.target.closest('button');if(b){day=+b.dataset.d;drawB();upd()}});
$('slots').addEventListener('click',e=>{const b=e.target.closest('button');if(b){slot=+b.dataset.s;drawB();upd()}});
upd();
