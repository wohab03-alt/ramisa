/* আরবি হরফের বেলুন ফাটানো খেলা: compare.js এর পরে লোড হবে */
(function(){
var AL=[
['ا','ألف','আলিফ'],['ب','باء','বা'],['ت','تاء','তা'],['ث','ثاء','ছা'],['ج','جيم','জিম'],['ح','حاء','হা'],['خ','خاء','খা'],
['د','دال','দাল'],['ذ','ذال','যাল'],['ر','راء','রা'],['ز','زاي','যা'],['س','سين','সিন'],['ش','شين','শিন'],['ص','صاد','ছোয়াদ'],
['ض','ضاد','দোয়াদ'],['ط','طاء','তোয়া'],['ظ','ظاء','যোয়া'],['ع','عين','আইন'],['غ','غين','গাইন'],['ف','فاء','ফা'],
['ق','قاف','ক্বাফ'],['ك','كاف','কাফ'],['ل','لام','লাম'],['م','ميم','মিম'],['ن','نون','নুন'],['ه','هاء','হা (ছোট)'],['و','واو','ওয়াও'],['ي','ياء','ইয়া']
].map(function(r){return {l:r[0],nm:r[1],b:r[2]}});
var AB=null, SCR={abplay:1,abend:1};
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
st.textContent='.balloon.ar{font-size:3rem;line-height:1;font-family:"Noto Naskh Arabic","Traditional Arabic",serif;padding-bottom:6px}';
document.head.appendChild(st);

var _home=home;
home=function(){
  var h=_home(), mark='</div><div class="vrow"><button class="mini" data-act="vtest">';
  var btn='<button class="mode" style="--c:var(--c1)" data-act="abstart"><span class="mi">🎈</span>আরবি হরফের বেলুন<small>শুনে সঠিক হরফ ফাটাও</small></button>';
  return h.indexOf(mark)>-1?h.replace(mark,btn+mark):h;
};
var _render=render;
render=function(retry){
  if(!SCR[S.screen])return _render(retry);
  stopCount();
  document.getElementById('app').innerHTML=S.screen==='abplay'?abView():abEnd();
  window.scrollTo(0,0);
};
function stopAB(){if(AB){if(AB.raf)cancelAnimationFrame(AB.raf);if(AB.to)clearTimeout(AB.to);AB.raf=0;AB.to=null;AB.done=true}}
function startAB(){
  stopAB(); stopBalloon(); stopTimed(); clearTimeout(S.timer); audio();
  var all=AL.map(function(x,i){return i});
  var list=shuffle(all.slice()).slice(0,10).map(function(t){
    return {a:t,opts:shuffle(shuffle(all.filter(function(i){return i!==t})).slice(0,3).concat([t]))};
  });
  AB={list:list,i:0,res:[],score:0,right:0,raf:0,to:null,done:false,locked:false,wr:0,items:[]};
  S.screen='abplay'; render(); abSpawn(); abSayQ();
}
function abSayQ(){var x=AL[AB.list[AB.i].a];say('শোনো রামিসা',200);sayAr(x.nm,1400)}
function abView(){
  var x=AL[AB.list[AB.i].a], d='', i;
  for(i=0;i<AB.list.length;i++)d+='<div class="dot '+(AB.res[i]||(i===AB.i?'now':''))+'"></div>';
  var h=Math.max(300,Math.min(420,Math.round(window.innerHeight*0.42)));
  return '<div class="top">'+backBtn('home','ফিরে যাই')+petMiniAuto()+pts()+'</div>'+
    '<div class="dots">'+d+'</div>'+
    '<div class="card q" style="padding:12px"><p class="lead">হরফ '+bn(AB.i+1)+' / '+bn(AB.list.length)+'</p><div class="big" style="font-size:2.6rem">'+rb(x.b,AB.i)+'</div><p class="lead">এই নামের হরফটি ফাটাও</p></div>'+
    '<div class="sky" id="sky" style="height:'+h+'px"><i class="cloud" style="width:90px;left:8%;top:12%"></i><i class="cloud" style="width:120px;left:58%;top:30%"></i><i class="cloud" style="width:70px;left:30%;top:52%"></i></div>'+
    '<div class="fb idle" id="bfb">শুনে ঠিক হরফের বেলুনটি ছুঁয়ে ফাটাও!</div>'+
    '<div class="vrow"><button class="mini" data-act="abhear">🔊 আবার শুনি</button></div>';
}
function setFb(text,type){var e=document.getElementById('bfb');if(e){e.className='fb '+type;e.textContent=text}}
function abSpawn(){
  var sky=document.getElementById('sky'); if(!sky||!AB)return;
  var q=AB.list[AB.i], W=sky.clientWidth, H=sky.clientHeight;
  AB.H=H; AB.locked=false; AB.done=false; AB.wr=0; AB.items=[];
  var lanes=shuffle([0,1,2,3]), order=shuffle([0,1,2,3]);
  for(var k=0;k<4;k++){
    (function(k){
      var v=q.opts[k], el=document.createElement('button');
      el.className='balloon ar'; el.style.setProperty('--c','var(--c'+((k*2+AB.i)%7+1)+')');
      el.textContent=AL[v].l; el.setAttribute('data-v',String(v)); el.setAttribute('aria-label',AL[v].b);
      var it={el:el,v:v,x0:W*(lanes[k]+0.5)/4-39,y:-100-order[k]*(45+Math.random()*40),vy:(H+130)/(13+Math.random()*3),t:0,ph:Math.random()*6,alive:true,cx:0,cy:0};
      el.addEventListener('pointerdown',function(ev){if(ev.preventDefault)ev.preventDefault();abHit(it)});
      el.addEventListener('click',function(){abHit(it)});
      el.style.transform='translate('+it.x0+'px,'+it.y+'px)';
      sky.appendChild(el); AB.items.push(it);
    })(k);
  }
  AB.last=performance.now(); AB.raf=requestAnimationFrame(abLoop);
}
function abLoop(ts){
  if(!AB||AB.done||S.screen!=='abplay')return;
  var dt=Math.min(0.05,(ts-AB.last)/1000); AB.last=ts;
  var tgt=AB.list[AB.i].a;
  for(var i=0;i<AB.items.length;i++){
    var it=AB.items[i]; if(!it.alive)continue;
    it.y+=it.vy*dt; it.t+=dt;
    var px=it.x0+Math.sin(it.t*1.6+it.ph)*9;
    it.cx=px+39; it.cy=it.y+47;
    it.el.style.transform='translate('+px+'px,'+it.y+'px)';
    if(it.y>AB.H-100){
      if(it.v===tgt&&!AB.locked){abMiss(it)}
      else{it.alive=false;it.el.remove()}
    }
  }
  if(!AB.done)AB.raf=requestAnimationFrame(abLoop);
}
function abHit(it){
  if(!AB||AB.locked||!it.alive||S.screen!=='abplay')return;
  var q=AB.list[AB.i], x=AL[q.a];
  if(it.v===q.a){
    AB.locked=true; AB.done=true; if(AB.raf)cancelAnimationFrame(AB.raf);
    var sky=document.getElementById('sky'), n;
    if(sky){for(n=0;n<10;n++){
      var a=n/10*Math.PI*2, dist=50+Math.random()*30, pp=document.createElement('i');
      pp.className='pp'; pp.style.left=(it.cx-5)+'px'; pp.style.top=(it.cy-5)+'px';
      pp.style.setProperty('--dx',Math.round(Math.cos(a)*dist)+'px'); pp.style.setProperty('--dy',Math.round(Math.sin(a)*dist)+'px');
      pp.style.setProperty('--c','var(--c'+(n%7+1)+')'); sky.appendChild(pp);
    }}
    it.alive=false; it.el.remove();
    AB.items.forEach(function(o){if(o.alive){o.alive=false;o.el.style.opacity='0';setTimeout(function(){o.el.remove()},320)}});
    var first=AB.wr===0, p=first?10:5;
    AB.score+=p; total+=p; saveTotal(); if(first)AB.right++;
    AB.res[AB.i]=first?'good':'ok';
    popSnd(); setTimeout(chime,120); setTimeout(function(){meow(0.35)},600); setPetMood('happy');
    setFb('ঠিক আছে! সাবাস! '+x.b+'। +'+bn(p)+' পয়েন্ট','good');
    document.getElementById('app').insertAdjacentHTML('beforeend','<div class="fx" aria-hidden="true">'+confetti(30)+'<div class="cheer"><div class="l1 wig">'+rb('সাবাস!')+'</div><div class="l2">'+rb('তুমি পেরেছো!',3)+'</div></div></div>');
    say('ঠিক আছে রামিসা! সাবাস!',450);
    AB.to=setTimeout(abNext,2700);
  }else{
    AB.wr++; it.alive=false; oops(); setPetMood('sad'); setTimeout(function(){if(AB&&!AB.locked)setPetMood('idle')},1400);
    it.el.style.filter='grayscale(1)'; it.el.style.opacity='0.4';
    setTimeout(function(){it.el.remove()},300);
    setFb('ওটা নয়! আবার শুনে চেষ্টা করো রামিসা!','warn');
    say('ওটা নয়! আবার চেষ্টা করো রামিসা',150); sayAr(x.nm,1700);
  }
}
function abMiss(it){
  AB.locked=true; AB.done=true; if(AB.raf)cancelAnimationFrame(AB.raf);
  var x=AL[AB.list[AB.i].a];
  AB.res[AB.i]='miss'; it.el.classList.add('land');
  AB.items.forEach(function(o){if(o!==it&&o.alive){o.alive=false;o.el.remove()}});
  setFb('এটাই ছিল '+x.b+' ('+x.l+')। চিন্তা নেই রামিসা, পরেরবার পারবে!','warn');
  say('এটাই ছিল '+x.b+'। চিন্তা নেই রামিসা',200);
  AB.to=setTimeout(abNext,3000);
}
function abNext(){
  if(!AB||S.screen!=='abplay')return;
  AB.i++;
  if(AB.i>=AB.list.length){S.screen='abend';S.fresh=true;AB.done=true;chime();render();return}
  render(); abSpawn(); abSayQ();
}
function abEnd(){
  var n=AB.right, len=AB.list.length, k=n>=9?3:(n>=6?2:1), s='', i;
  for(i=0;i<3;i++)s+=i<k?'⭐':'☆';
  var fx=S.fresh?'<div class="fx" aria-hidden="true">'+confetti(40)+'</div>':''; S.fresh=false;
  var msg=n>=9?'অসাধারণ রামিসা! তুমি আরবি হরফ চেনো!':'খুব ভালো করেছ রামিসা! আবার খেললে আরও ভালো হবে!';
  say('সাবাস রামিসা! তুমি অনেক ভালো খেলেছো!',500);
  return fx+'<h2 class="center wig">'+rb('খেলা শেষ!')+'</h2><div class="stars">'+s+'</div>'+
    '<p class="center" style="font-size:1.3rem;font-weight:600">'+msg+'</p>'+
    '<div class="card stat"><div><b>'+bn(n)+'/'+bn(len)+'</b>প্রথমবারেই ঠিক</div><div><b>+'+bn(AB.score)+'</b>এই খেলার পয়েন্ট</div><div><b>'+bn(total)+'</b>মোট পয়েন্ট</div></div>'+
    '<button class="btn" data-act="abstart">আবার খেলি</button>'+
    '<button class="btn alt" data-act="home">← হোম</button>';
}
document.getElementById('app').addEventListener('click',function(e){
  var b=e.target.closest('[data-act]'); if(!b)return;
  var a=b.getAttribute('data-act');
  if(a!=='abstart'&&a!=='abhear'&&a!=='ans'&&AB)stopAB();
  if(a==='abstart'){startAB()}
  else if(a==='abhear'){if(AB&&S.screen==='abplay')abSayQ()}
});
if(S.screen==='home')render();
})();
