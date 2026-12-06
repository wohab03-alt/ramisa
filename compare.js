/* বড়-ছোট সংখ্যার খেলা (১ থেকে ৫০): arabic3.js এর পরে লোড হবে */
(function(){
var CP=null, SCR={cmpopen:1,cmpplay:1,cmpend:1};
var CMP_SPEECH='যে সংখ্যা গুনতে গেলে পরে আসে, সে বড়। যে সংখ্যা আগে আসে, সে ছোট। যেমন ১২ আর ৩৫। বারো আগে আসে, তাই বারো ছোট। পঁয়ত্রিশ পরে আসে, তাই পঁয়ত্রিশ বড়।';
var st=document.createElement('style');
st.textContent='.cmpchips{display:grid;grid-template-columns:repeat(10,minmax(0,1fr));gap:5px}.cmpchips .chip{aspect-ratio:1;font-size:.95rem;border-radius:10px}.cmpbar{height:34px;border-radius:12px;background:var(--c);color:var(--bink);font-family:var(--display);font-weight:800;display:flex;align-items:center;padding:0 12px;margin:6px 0;min-width:52px;font-size:1.2rem}.cmpopts .opt{min-height:110px;font-size:3.6rem}';
document.head.appendChild(st);

var _home=home;
home=function(){
  var h=_home(), mark='</div><div class="vrow"><button class="mini" data-act="vtest">';
  var btn='<button class="mode" style="--c:var(--c5)" data-act="cmpopen"><span class="mi">⚖️</span>বড় ছোট সংখ্যা<small>১ থেকে ৫০</small></button>';
  return h.indexOf(mark)>-1?h.replace(mark,btn+mark):h;
};
var _render=render;
render=function(retry){
  if(!SCR[S.screen])return _render(retry);
  stopCount();
  document.getElementById('app').innerHTML=S.screen==='cmpopen'?cmpOpen():S.screen==='cmpplay'?cmpView(retry):cmpEnd();
  window.scrollTo(0,0);
};
function bars(a,b){
  return '<div class="pic"><div class="cmpbar" style="--c:var(--c5);width:'+Math.max(14,a/50*100)+'%">'+bn(a)+'</div>'+
    '<div class="cmpbar" style="--c:var(--c2);width:'+Math.max(14,b/50*100)+'%">'+bn(b)+'</div></div>';
}
function cmpOpen(){
  var c='',i;
  for(i=1;i<=50;i++)c+='<span class="chip" style="--c:var(--c'+(Math.floor((i-1)/10)+1)+')">'+bn(i)+'</span>';
  return '<div class="top">'+backBtn('home','ফিরে যাই')+'<h2>'+rb('বড় ছোট')+'</h2>'+pts()+'</div>'+
    '<div class="card"><p><b style="color:var(--c5)">বড় সংখ্যা:</b> গুনতে গেলে যে সংখ্যা পরে আসে। এর দাগ লম্বা।</p>'+
    '<p style="margin-top:8px"><b style="color:var(--c2)">ছোট সংখ্যা:</b> গুনতে গেলে যে সংখ্যা আগে আসে। এর দাগ ছোট।</p></div>'+
    '<div class="card"><p class="lead" style="margin-bottom:6px">যেমন '+bn(12)+' আর '+bn(35)+':</p>'+bars(12,35)+'<p class="center" style="font-weight:600">'+bn(35)+' বড়, '+bn(12)+' ছোট</p></div>'+
    '<div class="cmpchips">'+c+'</div>'+
    '<p class="lead center">ডানে যত যাও সংখ্যা তত বড় হয়।</p>'+
    '<button class="btn alt" data-act="cmpsay">কথাটি শুনি</button>'+
    '<button class="btn sun" data-act="cmpplay">খেলা শুরু করি</button>';
}
function makeCmp(){
  var out=[], seen={}, tries=0;
  while(out.length<10&&tries<500){
    tries++;
    var a=1+Math.floor(Math.random()*50), b, far=Math.random()<0.5;
    b=far?1+Math.floor(Math.random()*50):Math.max(1,Math.min(50,a+(Math.random()<0.5?-1:1)*(1+Math.floor(Math.random()*6))));
    if(a===b)continue;
    var key=Math.min(a,b)+'_'+Math.max(a,b); if(seen[key])continue; seen[key]=1;
    var k=Math.random()<0.5?'big':'small';
    out.push({a:a,b:b,k:k,ans:k==='big'?Math.max(a,b):Math.min(a,b)});
  }
  return out;
}
function startCmp(){
  clearTimeout(S.timer); stopTimed(); stopBalloon(); audio();
  CP={list:makeCmp(),i:0,res:[],score:0,right:0,wrong:[],locked:false,fb:null};
  S.screen='cmpplay'; render(); cmpSayQ();
}
function cmpSayQ(){var x=CP.list[CP.i];say(bn(x.a)+' আর '+bn(x.b)+'। কোন সংখ্যাটি '+(x.k==='big'?'বড়':'ছোট')+'?',350)}
function cmpView(retry){
  var x=CP.list[CP.i], d='', o='', i, opts=[x.a,x.b];
  for(i=0;i<CP.list.length;i++)d+='<div class="dot '+(CP.res[i]||(i===CP.i?'now':''))+'"></div>';
  for(i=0;i<2;i++){
    var v=opts[i], cls='opt', dis='';
    if(CP.wrong.indexOf(v)>-1){cls+=' wrong';dis=' disabled'}
    if(CP.locked&&v===x.ans)cls+=' right';
    if(CP.locked)dis=' disabled';
    o+='<button class="'+cls+'" style="--c:var(--c'+((i*3+CP.i)%7+1)+')"'+dis+' data-act="cpans" data-v="'+v+'">'+bn(v)+'</button>';
  }
  var ok=CP.locked&&CP.fb&&CP.fb.type==='good';
  var fb=CP.fb?'<div class="fb '+CP.fb.type+'" role="status">'+CP.fb.text+'</div>':'<div class="fb idle">সঠিক সংখ্যাটি ছুঁয়ে দাও</div>';
  var overlay=ok?'<div class="fx" aria-hidden="true">'+confetti(30)+'<div class="cheer"><div class="l1 wig">'+rb('সাবাস!')+'</div><div class="l2">'+rb('তুমি পেরেছো!',3)+'</div></div></div>':'';
  var word=x.k==='big'?'<b style="color:var(--c5);font-size:2.2rem">বড়</b>':'<b style="color:var(--c2);font-size:2.2rem">ছোট</b>';
  return '<div class="top">'+backBtn('cmpopen','ফিরে যাই')+'<div class="pts">⭐ '+bn(total)+'</div></div>'+
    '<div class="dots">'+d+'</div>'+
    '<div class="card q'+(retry?' shake':'')+'"><p class="lead">প্রশ্ন '+bn(CP.i+1)+' / '+bn(CP.list.length)+'</p><p class="big" style="font-size:2rem;font-family:var(--display);font-weight:800">কোন সংখ্যাটি '+word+'?</p></div>'+
    '<div class="opts cmpopts">'+o+'</div>'+fb+
    '<div class="vrow"><button class="mini" data-act="cmphear">🔊 আবার শুনি</button></div>'+
    ((CP.wrong.length||CP.locked)?'<div class="card">'+bars(x.a,x.b)+'<p class="lead center">লম্বা দাগ মানে বড় সংখ্যা</p></div>':'')+overlay;
}
function cmpAns(v){
  if(!CP||CP.locked)return;
  var x=CP.list[CP.i], big=Math.max(x.a,x.b), sm=Math.min(x.a,x.b);
  var expl=bn(big)+' বড়, '+bn(sm)+' ছোট';
  if(v===x.ans){
    CP.locked=true;
    var first=CP.wrong.length===0, p=first?10:5;
    CP.score+=p; total+=p; saveTotal(); if(first)CP.right++;
    CP.res[CP.i]=first?'good':'ok';
    CP.fb={type:'good',text:'সাবাস! '+expl+'। +'+bn(p)+' পয়েন্ট'};
    chime(); setTimeout(function(){meow(0.35)},550); say('সাবাস রামিসা! '+expl,400);
    render(); S.timer=setTimeout(cmpNext,3200);
  }else{
    CP.wrong.push(v); oops();
    CP.locked=true; CP.res[CP.i]='miss';
    CP.fb={type:'warn',text:'ঠিক উত্তর '+bn(x.ans)+'। '+expl+'। চিন্তা নেই, পরেরবার পারবে!'};
    say('ঠিক উত্তর '+bn(x.ans)+'। '+expl+'। চিন্তা নেই রামিসা',300); render(); S.timer=setTimeout(cmpNext,3600);
  }
}
function cmpNext(){
  clearTimeout(S.timer);
  if(!CP||S.screen!=='cmpplay')return;
  CP.i++; CP.wrong=[]; CP.fb=null; CP.locked=false;
  if(CP.i>=CP.list.length){S.screen='cmpend';S.fresh=true;chime();render();return}
  render(); cmpSayQ();
}
function cmpEnd(){
  var n=CP.right, len=CP.list.length, k=n>=9?3:(n>=6?2:1), s='', i;
  for(i=0;i<3;i++)s+=i<k?'⭐':'☆';
  var fx=S.fresh?'<div class="fx" aria-hidden="true">'+confetti(40)+'</div>':''; S.fresh=false;
  var msg=n>=9?'অসাধারণ রামিসা! তুমি বড় ছোট সব চেনো!':'খুব ভালো করেছ রামিসা! আবার খেললে আরও ভালো হবে!';
  say('সাবাস রামিসা! তুমি অনেক ভালো খেলেছো!',500);
  return fx+'<h2 class="center wig">'+rb('খেলা শেষ!')+'</h2><div class="stars">'+s+'</div>'+
    '<p class="center" style="font-size:1.3rem;font-weight:600">'+msg+'</p>'+
    '<div class="card stat"><div><b>'+bn(n)+'/'+bn(len)+'</b>প্রথমবারেই ঠিক</div><div><b>+'+bn(CP.score)+'</b>এই খেলার পয়েন্ট</div><div><b>'+bn(total)+'</b>মোট পয়েন্ট</div></div>'+
    '<button class="btn" data-act="cmpplay">আবার খেলি</button>'+
    '<button class="btn alt" data-act="cmpopen">বড় ছোট শিখি</button>'+
    '<button class="btn alt" data-act="home">← হোম</button>';
}
document.getElementById('app').addEventListener('click',function(e){
  var b=e.target.closest('[data-act]'); if(!b)return;
  var a=b.getAttribute('data-act');
  if(a==='cmpopen'){clearTimeout(S.timer);stopTimed();stopBalloon();S.screen='cmpopen';render()}
  else if(a==='cmpplay'){startCmp()}
  else if(a==='cmpsay'){say(CMP_SPEECH,0)}
  else if(a==='cpans'){cmpAns(parseInt(b.getAttribute('data-v'),10))}
  else if(a==='cmphear'){if(CP&&S.screen==='cmpplay')cmpSayQ()}
});
if(S.screen==='home')render();
})();
