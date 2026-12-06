/* আরবি হরফ উচ্চারণের খেলা: animals.js এর পরে লোড হবে */
(function(){
var AL=[
['ا','ألف الف','আলিফ'],['ب','باء با به','বা'],['ت','تاء تا','তা'],['ث','ثاء ثا','ছা'],['ج','جيم جم','জিম'],
['ح','حاء حا','হা'],['خ','خاء خا','খা'],['د','دال دل','দাল'],['ذ','ذال ذل','যাল'],['ر','راء را','রা'],
['ز','زاي زي زا','যা'],['س','سين سن','সিন'],['ش','شين شن','শিন'],['ص','صاد صد','ছোয়াদ'],['ض','ضاد ضد','দোয়াদ'],
['ط','طاء طا','তোয়া'],['ظ','ظاء ظا','যোয়া'],['ع','عين عن','আইন'],['غ','غين غن','গাইন'],['ف','فاء فا','ফা'],
['ق','قاف قف','ক্বাফ'],['ك','كاف كف','কাফ'],['ل','لام لم','লাম'],['م','ميم مم','মিম'],['ن','نون نن','নুন'],
['ه','هاء ها','হা (ছোট)'],['و','واو وو','ওয়াও'],['ي','ياء يا','ইয়া']
].map(function(r){var n=r[1].split(' ');return {l:r[0],nm:n[0],alts:n.concat([r[0]]),b:r[2]}});
var AR=null, SCR={aropen:1,arplay:1,arend:1}, REC=null;
function norm(t){return String(t).replace(/[\u064B-\u0652\u0670]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/[\s\u200c\u200f]/g,'')}
function sayAr(t,d){
  if(!VOICE)return;
  setTimeout(function(){try{
    var s=window.speechSynthesis; if(!s||!window.SpeechSynthesisUtterance)return;
    s.cancel(); s.resume();
    var u=new SpeechSynthesisUtterance(t); u.lang='ar-SA'; u.rate=0.7;
    var vs=s.getVoices(), i; for(i=0;i<vs.length;i++){if(/^ar/i.test(vs[i].lang)){u.voice=vs[i];u.lang=vs[i].lang;break}}
    s.speak(u);
  }catch(e){}},d||0);
}
var st=document.createElement('style');
st.textContent='.arbig{font-size:7rem;line-height:1.3;font-weight:700;color:var(--primary);font-family:"Noto Naskh Arabic","Traditional Arabic",serif}.arcell .be{font-size:3rem;font-family:"Noto Naskh Arabic","Traditional Arabic",serif}';
document.head.appendChild(st);

var _home=home;
home=function(){
  var h=_home(), mark='</div><div class="vrow"><button class="mini" data-act="vtest">';
  var btn='<button class="mode" style="--c:var(--c6)" data-act="aropen"><span class="mi" style="font-family:serif">ع</span>আরবি হরফ<small>শুনে উচ্চারণ করি</small></button>';
  return h.indexOf(mark)>-1?h.replace(mark,btn+mark):h;
};
var _render=render;
render=function(retry){
  if(!SCR[S.screen])return _render(retry);
  stopCount();
  document.getElementById('app').innerHTML=S.screen==='aropen'?arOpen():S.screen==='arplay'?arView(retry):arEnd();
  window.scrollTo(0,0);
};
function arOpen(){
  var g='';
  AL.forEach(function(x,i){
    g+='<button class="bpart arcell" style="--c:var(--c'+(i%7+1)+')" data-act="arsay" data-i="'+i+'" aria-label="'+x.b+'"><span class="be">'+x.l+'</span><span class="bw" style="font-size:1.3rem">'+x.b+'</span></button>';
  });
  return '<div class="top">'+backBtn('home','ফিরে যাই')+'<h2>'+rb('আরবি হরফ')+'</h2>'+pts()+'</div>'+
    '<p class="lead">রামিসা, হরফ ছুঁলে নামটা শুনতে পাবে। শুনতে না পেলে ফোনের সেটিংসে "টেক্সট-টু-স্পিচ" থেকে আরবি ভাষা যোগ করো।</p>'+
    '<button class="btn sun" data-act="arplay">🎤 উচ্চারণের খেলা শুরু করি</button>'+
    '<div class="bodygrid" style="grid-template-columns:repeat(3,minmax(0,1fr))">'+g+'</div>'+
    '<button class="btn sun" data-act="arplay">🎤 উচ্চারণের খেলা শুরু করি</button>';
}
function startAr(){
  clearTimeout(S.timer); stopTimed(); stopBalloon(); audio();
  AR={list:shuffle(AL.map(function(x,i){return i})).slice(0,10),i:0,res:[],score:0,right:0,tries:0,locked:false,listening:false,fb:null,got:false};
  S.screen='arplay'; render(); arSayQ();
}
function arSayQ(){var x=AL[AR.list[AR.i]];say('শোনো, তারপর তুমি বলো রামিসা',300);sayAr(x.nm,2600)}
function arView(retry){
  var x=AL[AR.list[AR.i]], d='', i;
  for(i=0;i<AR.list.length;i++)d+='<div class="dot '+(AR.res[i]||(i===AR.i?'now':''))+'"></div>';
  var ok=AR.locked&&AR.fb&&AR.fb.type==='good';
  var fb=AR.listening?'<div class="fb idle" role="status">🎤 শুনছি... এখন বলো</div>':(AR.fb?'<div class="fb '+AR.fb.type+'" role="status">'+AR.fb.text+'</div>':'<div class="fb idle">🔊 শুনে মাইক ছুঁয়ে হরফটির নাম বলো</div>');
  var manual=(AR.nosr||AR.tries>=2)&&!AR.locked?'<button class="btn alt" data-act="arok">✓ আমি বলেছি</button>':'';
  var overlay=ok?'<div class="fx" aria-hidden="true">'+confetti(30)+'<div class="cheer"><div class="l1 wig">'+rb('ঠিক আছে!')+'</div><div class="l2">'+rb('সাবাস রামিসা!',3)+'</div></div></div>':'';
  return '<div class="top">'+backBtn('aropen','ফিরে যাই')+'<div class="pts">⭐ '+bn(total)+'</div></div>'+
    '<div class="dots">'+d+'</div>'+
    '<div class="card q'+(retry?' shake':'')+'"><p class="lead">হরফ '+bn(AR.i+1)+' / '+bn(AR.list.length)+'</p><div class="arbig" dir="rtl">'+x.l+'</div><p class="lead">'+(AR.tries>=2||AR.locked?'নাম: '+x.b:'নামটা বলো')+'</p></div>'+
    fb+
    '<button class="btn" data-act="arlisten"'+(AR.locked||AR.listening?' disabled':'')+'>🎤 বলি</button>'+manual+
    '<div class="vrow"><button class="mini" data-act="arhear">🔊 আবার শুনি</button>'+(AR.tries>=3&&!AR.locked?'<button class="mini" data-act="arskip">পরেরটি →</button>':'')+'</div>'+overlay;
}
function arCorrect(){
  var first=AR.tries===0, p=first?10:5, x=AL[AR.list[AR.i]];
  AR.locked=true; AR.listening=false; AR.score+=p; total+=p; saveTotal(); if(first)AR.right++;
  AR.res[AR.i]=first?'good':'ok';
  AR.fb={type:'good',text:'ঠিক আছে! সাবাস রামিসা! +'+bn(p)+' পয়েন্ট'};
  chime(); setTimeout(function(){meow(0.35)},550); say('ঠিক আছে রামিসা! সাবাস!',400);
  render(); S.timer=setTimeout(arNext,2600);
}
function arMiss(msg){
  AR.listening=false; AR.tries++; oops();
  AR.fb={type:'warn',text:msg||'আবার চেষ্টা করো রামিসা, তুমি পারবে!'};
  render(true); say('আবার চেষ্টা করো রামিসা',200); sayAr(AL[AR.list[AR.i]].nm,1800);
}
function arListen(){
  if(!AR||AR.locked||AR.listening)return;
  var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR){AR.nosr=true;AR.fb={type:'warn',text:'এই ব্রাউজারে মাইক চলে না। নিজে বলে "আমি বলেছি" ছুঁয়ে দাও। Android Chrome-এ খুললে মাইক কাজ করবে।'};render();return}
  try{window.speechSynthesis.cancel()}catch(e){}
  var x=AL[AR.list[AR.i]], names=x.alts.map(norm), got=false;
  try{
    REC=new SR(); REC.lang='ar-SA'; REC.maxAlternatives=5; REC.interimResults=false; REC.continuous=false;
    REC.onresult=function(ev){
      got=true; var ok=false, r=ev.results[0], k;
      for(k=0;r&&k<r.length;k++){var t=norm(r[k].transcript); names.forEach(function(n){if(n&&(t===n||t.indexOf(n)>-1))ok=true})}
      if(AR&&S.screen==='arplay'&&!AR.locked){if(ok)arCorrect();else arMiss()}
    };
    REC.onerror=function(ev){
      got=true; if(!AR||AR.locked)return; AR.listening=false;
      var e=ev&&ev.error;
      if(e==='not-allowed'||e==='service-not-allowed'){AR.nosr=true;AR.fb={type:'warn',text:'মাইক চালুর অনুমতি দাও। না হলে নিজে বলে "আমি বলেছি" ছুঁয়ে দাও।'}}
      else AR.fb={type:'warn',text:'শুনতে পাইনি। আবার "বলি" ছুঁয়ে একটু জোরে বলো।'};
      render();
    };
    REC.onend=function(){if(!got&&AR&&AR.listening&&!AR.locked){AR.listening=false;AR.fb={type:'warn',text:'শুনতে পাইনি। আবার "বলি" ছুঁয়ে একটু জোরে বলো।'};render()}};
    AR.listening=true; AR.fb=null; render(); REC.start();
  }catch(e){AR.listening=false;AR.nosr=true;AR.fb={type:'warn',text:'মাইক চালু করা গেল না। নিজে বলে "আমি বলেছি" ছুঁয়ে দাও।'};render()}
}
function arNext(){
  clearTimeout(S.timer);
  if(!AR||S.screen!=='arplay')return;
  AR.i++; AR.tries=0; AR.fb=null; AR.locked=false; AR.listening=false;
  if(AR.i>=AR.list.length){S.screen='arend';S.fresh=true;chime();render();return}
  render(); arSayQ();
}
function arEnd(){
  var n=AR.right, len=AR.list.length, k=n>=len?3:(n>=len/2?2:1), s='', i;
  for(i=0;i<3;i++)s+=i<k?'⭐':'☆';
  var fx=S.fresh?'<div class="fx" aria-hidden="true">'+confetti(40)+'</div>':''; S.fresh=false;
  say('সাবাস রামিসা! তুমি অনেক ভালো খেলেছো!',500);
  return fx+'<h2 class="center wig">'+rb('খেলা শেষ!')+'</h2><div class="stars">'+s+'</div>'+
    '<div class="card stat"><div><b>'+bn(n)+'/'+bn(len)+'</b>প্রথমবারেই ঠিক</div><div><b>+'+bn(AR.score)+'</b>এই খেলার পয়েন্ট</div><div><b>'+bn(total)+'</b>মোট পয়েন্ট</div></div>'+
    '<button class="btn" data-act="arplay">আবার খেলি</button>'+
    '<button class="btn alt" data-act="aropen">হরফগুলো দেখি</button>'+
    '<button class="btn alt" data-act="home">← হোম</button>';
}
document.getElementById('app').addEventListener('click',function(e){
  var b=e.target.closest('[data-act]'); if(!b)return;
  var a=b.getAttribute('data-act');
  if(a==='home'||a==='quit'||a==='aropen'||a==='animopen'){try{if(REC)REC.abort()}catch(x){}}
  if(a==='aropen'){clearTimeout(S.timer);stopTimed();stopBalloon();S.screen='aropen';render()}
  else if(a==='arplay'){startAr()}
  else if(a==='arsay'){var x=AL[parseInt(b.getAttribute('data-i'),10)];if(x)sayAr(x.nm,0)}
  else if(a==='arlisten'){arListen()}
  else if(a==='arhear'){if(AR&&S.screen==='arplay')sayAr(AL[AR.list[AR.i]].nm,0)}
  else if(a==='arok'){if(AR&&!AR.locked)arCorrect()}
  else if(a==='arskip'){if(AR&&!AR.locked){AR.res[AR.i]='miss';arNext()}}
});
if(S.screen==='home')render();
})();
