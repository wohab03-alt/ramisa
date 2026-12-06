/* আরবি ৩ হরফের শব্দ বানানোর খেলা: arabic.js এর পরে লোড হবে */
(function(){
var AW=[
['قلم','🖊️','কলম','ক্বালাম'],['كلب','🐶','কুকুর','কালব'],['قمر','🌙','চাঁদ','ক্বামার'],['بيت','🏠','বাড়ি','বাইত'],['باب','🚪','দরজা','বাব'],
['شمس','☀️','সূর্য','শামস'],['نهر','🏞️','নদী','নাহর'],['ورد','🌹','গোলাপ ফুল','ওয়ার্দ'],['بحر','🌊','সাগর','বাহর'],['سمك','🐟','মাছ','সামাক'],
['جمل','🐪','উট','জামাল'],['فيل','🐘','হাতি','ফিল'],['ولد','🧒','ছেলে','ওয়ালাদ'],['بنت','👧','মেয়ে','বিনত'],['تمر','🌴','খেজুর','তামর'],
['خبز','🍞','রুটি','খুবয'],['لبن','🥛','দুধ','লাবান'],['نجم','⭐','তারা','নাজম'],['أسد','🦁','সিংহ','আসাদ'],['نمر','🐯','বাঘ','নিমর'],
['فأر','🐭','ইঁদুর','ফা\u2019র'],['عين','👁️','চোখ','আইন'],['رجل','🦵','পা','রিজল'],['شجر','🌳','গাছ','শাজার'],['نار','🔥','আগুন','নার'],
['ثلج','🧊','বরফ','ছালজ'],['لحم','🥩','মাংস','লাহম'],['بقر','🐄','গরু','বাক্বার'],['حوت','🐋','তিমি','হুত'],['ملح','🧂','লবণ','মিলহ'],
['جبل','⛰️','পাহাড়','জাবাল'],['نحل','🐝','মৌমাছি','নাহল'],['طير','🐦','পাখি','ত্বাইর']
].map(function(r){return {w:r[0],t:r[0].split(''),e:r[1],b:r[2],p:r[3]}});
var AX=null, SCR={a3open:1,a3play:1,a3end:1};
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
st.textContent='.a3f{font-family:"Noto Naskh Arabic","Traditional Arabic",serif!important}.a3 .wslot,.a3 .wtile{font-family:"Noto Naskh Arabic","Traditional Arabic",serif;line-height:1.6}.a3w{font-size:3rem;font-weight:700;font-family:"Noto Naskh Arabic","Traditional Arabic",serif}';
document.head.appendChild(st);

var _home=home;
home=function(){
  var h=_home(), mark='</div><div class="vrow"><button class="mini" data-act="vtest">';
  var btn='<button class="mode" style="--c:var(--c3)" data-act="a3open"><span class="mi" style="font-family:serif">قلم</span>আরবি ৩ হরফের শব্দ<small>ছবি দেখে সাজাই</small></button>';
  return h.indexOf(mark)>-1?h.replace(mark,btn+mark):h;
};
var _render=render;
render=function(retry){
  if(!SCR[S.screen])return _render(retry);
  stopCount();
  document.getElementById('app').innerHTML=S.screen==='a3open'?a3Open():S.screen==='a3play'?a3View(retry):a3End();
  window.scrollTo(0,0);
};
function a3Open(){
  var g='';
  AW.forEach(function(x,i){
    g+='<button class="bpart" style="--c:var(--c'+(i%7+1)+')" data-act="a3say" data-i="'+i+'" aria-label="'+x.b+'"><span class="be" aria-hidden="true">'+x.e+'</span><span class="bw a3f" style="font-size:2rem">'+x.w+'</span><small>'+x.b+' ('+x.p+')</small></button>';
  });
  return '<div class="top">'+backBtn('home','ফিরে যাই')+'<h2>'+rb('আরবি শব্দ')+'</h2>'+pts()+'</div>'+
    '<p class="lead">রামিসা, ছবি ছুঁলে আরবি শব্দটা শুনতে পাবে। আরবি ডান দিক থেকে বাম দিকে লেখা হয়। শেখা হলে খেলা শুরু করো!</p>'+
    '<button class="btn sun" data-act="a3play">🎮 খেলা শুরু করি</button>'+
    '<div class="bodygrid">'+g+'</div>'+
    '<button class="btn sun" data-act="a3play">🎮 খেলা শুরু করি</button>';
}
function startA3(){
  clearTimeout(S.timer); stopTimed(); stopBalloon(); audio();
  AX={list:shuffle(AW.slice()).slice(0,10),i:0,res:[],score:0,right:0,wrong:0,locked:false,fb:null,slots:[],tiles:[]};
  a3Tiles(); S.screen='a3play'; render(); a3SayQ();
}
function a3Tiles(){
  var x=AX.list[AX.i], t, n=0;
  do{t=shuffle(x.t.slice());n++}while(t.join('')===x.w&&n<30);
  AX.tiles=t.map(function(c){return {c:c,used:false}}); AX.slots=[]; AX.wrong=0; AX.fb=null; AX.locked=false;
}
function a3SayQ(){say('ছবিটি কী? আরবি হরফ সাজিয়ে শব্দ বানাও। ডান দিক থেকে শুরু করো',350)}
function a3View(retry){
  var x=AX.list[AX.i], d='', s='', t='', i;
  for(i=0;i<AX.list.length;i++)d+='<div class="dot '+(AX.res[i]||(i===AX.i?'now':''))+'"></div>';
  var ok=AX.locked&&AX.fb&&AX.fb.type==='good';
  for(i=0;i<3;i++){var c=AX.slots[i];s+='<span class="wslot bn'+(c?' f':'')+(ok?' ok':'')+'">'+(c?c.c:'')+'</span>'}
  for(i=0;i<AX.tiles.length;i++){var tl=AX.tiles[i];t+='<button class="wtile bn" style="--c:var(--c'+((i*2+AX.i)%7+1)+')"'+(tl.used||AX.locked?' disabled':'')+' data-act="a3tile" data-i="'+i+'">'+tl.c+'</button>'}
  var fb=AX.fb?'<div class="fb '+AX.fb.type+'" role="status">'+AX.fb.text+'</div>':'<div class="fb idle">হরফ ছুঁয়ে ডান দিক থেকে ঘরে বসাও</div>';
  var overlay=ok?'<div class="fx" aria-hidden="true">'+confetti(30)+'<div class="cheer"><div class="l1 wig">'+rb('সাবাস!')+'</div><div class="l2">'+rb('তুমি পেরেছো!',3)+'</div></div></div>':'';
  return '<div class="top">'+backBtn('a3open','ফিরে যাই')+'<div class="pts">⭐ '+bn(total)+'</div></div>'+
    '<div class="dots">'+d+'</div>'+
    '<div class="card q a3'+(retry?' shake':'')+'"><p class="lead">শব্দ '+bn(AX.i+1)+' / '+bn(AX.list.length)+'</p><div class="wemoji" aria-hidden="true">'+x.e+'</div><p class="lead">'+x.b+'</p><div class="wslots" dir="rtl">'+s+'</div></div>'+
    '<div class="wtiles a3" dir="rtl">'+t+'</div>'+fb+
    '<div class="vrow"><button class="mini" data-act="a3back"'+(AX.locked?' disabled':'')+'>⌫ মুছি</button><button class="mini" data-act="a3hear">🔊 আরবি নাম শুনি</button><button class="mini" data-act="a3q">🔊 প্রশ্ন শুনি</button></div>'+overlay;
}
function a3Back(){
  if(!AX||AX.locked||!AX.slots.length)return;
  var c=AX.slots.pop(); AX.tiles[c.i].used=false; render();
}
function a3Tile(i){
  if(!AX||AX.locked||AX.tiles[i].used)return;
  var x=AX.list[AX.i], tl=AX.tiles[i];
  tl.used=true; AX.slots.push({c:tl.c,i:i});
  if(AX.slots.length<3){render();return}
  var guess=AX.slots.map(function(c){return c.c}).join('');
  if(guess===x.w){
    AX.locked=true;
    var first=AX.wrong===0, p=first?10:5;
    AX.score+=p; total+=p; saveTotal(); if(first)AX.right++;
    AX.res[AX.i]=first?'good':'ok';
    AX.fb={type:'good',text:'সাবাস! <span class="a3w">'+x.w+'</span><br>'+x.b+' ('+x.p+')। +'+bn(p)+' পয়েন্ট'};
    chime(); setTimeout(function(){meow(0.35)},550); say('সাবাস রামিসা!',300); sayAr(x.w,1700);
    render(); S.timer=setTimeout(a3Next,4200);
  }else{
    AX.wrong++; oops();
    if(AX.wrong>=2){
      AX.locked=true; AX.res[AX.i]='miss';
      AX.slots=x.t.map(function(c){return {c:c,i:-1}});
      AX.fb={type:'warn',text:'ঠিক শব্দ: <span class="a3w">'+x.w+'</span> ('+x.p+')। চিন্তা নেই, পরেরবার পারবে!'};
      sayAr(x.w,500); render(); S.timer=setTimeout(a3Next,4200);
    }else{
      AX.tiles.forEach(function(t){t.used=false}); AX.slots=[];
      AX.fb={type:'warn',text:'আবার চেষ্টা করো রামিসা! প্রথম হরফ হলো '+x.t[0]+'। আরবি নাম শুনে নাও'};
      say('আবার চেষ্টা করো রামিসা, তুমি পারবে!',200); render(true);
    }
  }
}
function a3Next(){
  clearTimeout(S.timer);
  if(!AX||S.screen!=='a3play')return;
  AX.i++;
  if(AX.i>=AX.list.length){S.screen='a3end';S.fresh=true;chime();render();return}
  a3Tiles(); render(); a3SayQ();
}
function a3End(){
  var n=AX.right, len=AX.list.length, k=n>=len?3:(n>=len/2?2:1), s='', i;
  for(i=0;i<3;i++)s+=i<k?'⭐':'☆';
  var fx=S.fresh?'<div class="fx" aria-hidden="true">'+confetti(40)+'</div>':''; S.fresh=false;
  var msg=n>=len?'অসাধারণ রামিসা! সব শব্দ প্রথমবারেই ঠিক!':'খুব ভালো করেছ রামিসা! আবার খেললে আরও ভালো হবে!';
  say('সাবাস রামিসা! তুমি অনেক ভালো খেলেছো!',500);
  return fx+'<h2 class="center wig">'+rb('খেলা শেষ!')+'</h2><div class="stars">'+s+'</div>'+
    '<p class="center" style="font-size:1.3rem;font-weight:600">'+msg+'</p>'+
    '<div class="card stat"><div><b>'+bn(n)+'/'+bn(len)+'</b>প্রথমবারেই ঠিক</div><div><b>+'+bn(AX.score)+'</b>এই খেলার পয়েন্ট</div><div><b>'+bn(total)+'</b>মোট পয়েন্ট</div></div>'+
    '<button class="btn" data-act="a3play">আবার খেলি</button>'+
    '<button class="btn alt" data-act="a3open">শব্দগুলো দেখি</button>'+
    '<button class="btn alt" data-act="home">← হোম</button>';
}
document.getElementById('app').addEventListener('click',function(e){
  var b=e.target.closest('[data-act]'); if(!b)return;
  var a=b.getAttribute('data-act');
  if(a==='a3open'){clearTimeout(S.timer);stopTimed();stopBalloon();S.screen='a3open';render()}
  else if(a==='a3play'){startA3()}
  else if(a==='a3say'){var x=AW[parseInt(b.getAttribute('data-i'),10)];if(x)sayAr(x.w,0)}
  else if(a==='a3tile'){a3Tile(parseInt(b.getAttribute('data-i'),10))}
  else if(a==='a3back'){a3Back()}
  else if(a==='a3hear'){if(AX&&S.screen==='a3play')sayAr(AX.list[AX.i].w,0)}
  else if(a==='a3q'){a3SayQ()}
});
if(S.screen==='home')render();
})();
