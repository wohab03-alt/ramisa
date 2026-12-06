/* প্রাণী ও তাদের ডাক: index.html এর মূল স্ক্রিপ্টের পরে লোড হয় */
(function(){
var st=document.createElement('style');
st.textContent='.opts.atx .opt{font-size:1.5rem;line-height:1.2;padding:6px}';
document.head.appendChild(st);

var ANIM=[
['🐄','গরু','হাম্বা হাম্বা'],['🐶','কুকুর','ঘেউ ঘেউ'],['🐱','বিড়াল','মিউ মিউ'],['🐐','ছাগল','ম্যা ম্যা'],['🐑','ভেড়া','ভ্যা ভ্যা'],
['🐓','মোরগ','কুক্কুরু কুঁ'],['🐔','মুরগি','কক কক'],['🦆','হাঁস','প্যাঁক প্যাঁক'],['🐴','ঘোড়া','চিঁহি চিঁহি'],['🐯','বাঘ','হালুম'],
['🦁','সিংহ','গর গর'],['🐸','ব্যাঙ','ঘ্যাঙর ঘ্যাঙ'],['🦊','শিয়াল','হুক্কা হুয়া'],['🦉','পেঁচা','হুম হুম'],['🐝','মৌমাছি','গুনগুন'],
['🐍','সাপ','ফোঁস ফোঁস'],['🐷','শূকর','ঘোঁত ঘোঁত'],['🐭','ইঁদুর','চিঁ চিঁ'],['🐦','পাখি','কিচিরমিচির'],['🦟','মশা','ভনভন']
].map(function(r){return {e:r[0],n:r[1],s:r[2]}});
var AD=null, SCR={animopen:1,animgame:1,animend:1};

/* হোম পর্দায় বোতাম */
var _home=home;
home=function(){
  var h=_home(), mark='</div><div class="vrow"><button class="mini" data-act="vtest">';
  var btn='<button class="mode" style="--c:var(--c4)" data-act="animopen"><span class="mi">🐮</span>প্রাণীর ডাক<small>কে কী ডাকে শিখি</small></button>';
  return h.indexOf(mark)>-1?h.replace(mark,btn+mark):h;
};
/* নতুন পর্দা */
var _render=render;
render=function(retry){
  if(!SCR[S.screen])return _render(retry);
  stopCount();
  document.getElementById('app').innerHTML=S.screen==='animopen'?animOpen():S.screen==='animgame'?animView(retry):animEnd();
  window.scrollTo(0,0);
};
function animOpen(){
  var g='';
  ANIM.forEach(function(x,i){
    g+='<button class="bpart" style="--c:var(--c'+(i%7+1)+')" data-act="animsay" data-i="'+i+'" aria-label="'+x.n+', '+x.s+'"><span class="be" aria-hidden="true">'+x.e+'</span><span class="bw" style="font-size:1.5rem">'+x.n+'</span><small>'+x.s+'</small></button>';
  });
  return '<div class="top">'+backBtn('home','ফিরে যাই')+'<h2>'+rb('প্রাণীর ডাক')+'</h2>'+pts()+'</div>'+
    '<p class="lead">রামিসা, প্রাণীর ছবি ছুঁলে তার ডাক শুনতে পাবে। শেখা হলে খেলা শুরু করো!</p>'+
    '<button class="btn sun" data-act="animplay">🎮 খেলা শুরু করি</button>'+
    '<div class="bodygrid">'+g+'</div>'+
    '<button class="btn sun" data-act="animplay">🎮 খেলা শুরু করি</button>';
}
function startAnim(){
  clearTimeout(S.timer); stopTimed(); stopBalloon(); audio();
  var all=ANIM.map(function(x,i){return i});
  var list=shuffle(all.slice()).slice(0,10).map(function(idx){
    var others=shuffle(all.filter(function(i){return i!==idx})).slice(0,3);
    return {a:idx,t:Math.random()<0.5?'e':'s',opts:shuffle(others.concat([idx]))};
  });
  AD={list:list,i:0,res:[],score:0,right:0,wrong:[],locked:false,fb:null};
  S.screen='animgame'; render(); animSayQ();
}
function animSayQ(){
  var x=ANIM[AD.list[AD.i].a];
  if(AD.list[AD.i].t==='e')say(x.n+' কী ডাকে? সঠিক ডাকটি ছুঁয়ে দাও',350);
  else say('এই ডাক কোন প্রাণীর? '+x.s+'। সঠিক ছবিটি ছুঁয়ে দাও',350);
}
function animView(retry){
  var q=AD.list[AD.i], x=ANIM[q.a], d='', o='', i;
  for(i=0;i<AD.list.length;i++)d+='<div class="dot '+(AD.res[i]||(i===AD.i?'now':''))+'"></div>';
  for(i=0;i<q.opts.length;i++){
    var v=q.opts[i], y=ANIM[v], cls='opt', dis='';
    if(AD.wrong.indexOf(v)>-1){cls+=' wrong';dis=' disabled'}
    if(AD.locked&&v===q.a)cls+=' right';
    if(AD.locked)dis=' disabled';
    o+='<button class="'+cls+'" style="--c:var(--c'+((i*2+AD.i)%7+1)+')"'+dis+' data-act="animans" data-v="'+v+'"'+(q.t==='s'?' aria-label="'+y.n+'"':'')+'>'+(q.t==='s'?y.e:y.s)+'</button>';
  }
  var ok=AD.locked&&AD.fb&&AD.fb.type==='good';
  var fb=AD.fb?'<div class="fb '+AD.fb.type+'" role="status">'+AD.fb.text+'</div>':'<div class="fb idle">'+(q.t==='s'?'ডাকটি শুনে সঠিক ছবি ছুঁয়ে দাও':'সঠিক ডাকটি ছুঁয়ে দাও')+'</div>';
  var overlay=ok?'<div class="fx" aria-hidden="true">'+confetti(30)+'<div class="cheer"><div class="l1 wig">'+rb('সাবাস!')+'</div><div class="l2">'+rb('তুমি পেরেছো!',3)+'</div></div></div>':'';
  var head=q.t==='s'
    ? '<div class="bword">'+x.s+'</div><p class="lead">এটা কোন প্রাণীর ডাক?</p>'
    : '<div class="wemoji" aria-hidden="true">'+x.e+'</div><p class="lead">'+x.n+' কী ডাকে?</p>';
  return '<div class="top">'+backBtn('animopen','ফিরে যাই')+'<div class="pts">⭐ '+bn(total)+'</div></div>'+
    '<div class="dots">'+d+'</div>'+
    '<div class="card q'+(retry?' shake':'')+'"><p class="lead">প্রশ্ন '+bn(AD.i+1)+' / '+bn(AD.list.length)+'</p>'+head+'</div>'+
    '<div class="opts '+(q.t==='s'?'emo':'atx')+'">'+o+'</div>'+fb+
    '<div class="vrow"><button class="mini" data-act="animhear">🔊 আবার শুনি</button></div>'+overlay;
}
function animAns(v){
  if(!AD||AD.locked)return;
  var q=AD.list[AD.i], x=ANIM[q.a];
  if(v===q.a){
    AD.locked=true;
    var first=AD.wrong.length===0, p=first?10:5;
    AD.score+=p; total+=p; saveTotal(); if(first)AD.right++;
    AD.res[AD.i]=first?'good':'ok';
    AD.fb={type:'good',text:'সাবাস! '+x.n+' ডাকে "'+x.s+'"। +'+bn(p)+' পয়েন্ট'};
    chime(); setTimeout(function(){meow(0.35)},550); say('সাবাস রামিসা! '+x.n+' ডাকে '+x.s,700);
    render(); S.timer=setTimeout(animNext,3400);
  }else{
    AD.wrong.push(v); oops();
    if(AD.wrong.length>=2){
      AD.locked=true; AD.res[AD.i]='miss';
      AD.fb={type:'warn',text:'ঠিক উত্তর: '+x.n+' ডাকে "'+x.s+'"। চিন্তা নেই, পরেরবার পারবে!'};
      say(x.n+' ডাকে '+x.s,400); render(); S.timer=setTimeout(animNext,3400);
    }else{
      AD.fb={type:'warn',text:'আবার চেষ্টা করো রামিসা, তুমি পারবে!'};
      say('আবার চেষ্টা করো রামিসা, তুমি পারবে!',200); render(true);
    }
  }
}
function animNext(){
  clearTimeout(S.timer);
  if(!AD||S.screen!=='animgame')return;
  AD.i++; AD.wrong=[]; AD.fb=null; AD.locked=false;
  if(AD.i>=AD.list.length){S.screen='animend';S.fresh=true;chime();render();return}
  render(); animSayQ();
}
function animEnd(){
  var n=AD.right, len=AD.list.length, k=n>=len?3:(n>=len/2?2:1), s='', i;
  for(i=0;i<3;i++)s+=i<k?'⭐':'☆';
  var fx=S.fresh?'<div class="fx" aria-hidden="true">'+confetti(40)+'</div>':''; S.fresh=false;
  var msg=n>=len?'অসাধারণ রামিসা! সব প্রাণীর ডাক প্রথমবারেই ঠিক!':'খুব ভালো করেছ রামিসা! আবার খেললে আরও ভালো হবে!';
  say('সাবাস রামিসা! তুমি অনেক ভালো খেলেছো!',500);
  return fx+'<h2 class="center wig">'+rb('খেলা শেষ!')+'</h2><div class="stars">'+s+'</div>'+
    '<p class="center" style="font-size:1.3rem;font-weight:600">'+msg+'</p>'+
    '<div class="card stat"><div><b>'+bn(n)+'/'+bn(len)+'</b>প্রথমবারেই ঠিক</div><div><b>+'+bn(AD.score)+'</b>এই খেলার পয়েন্ট</div><div><b>'+bn(total)+'</b>মোট পয়েন্ট</div></div>'+
    '<button class="btn" data-act="animplay">আবার খেলি</button>'+
    '<button class="btn alt" data-act="animopen">প্রাণীগুলো দেখি</button>'+
    '<button class="btn alt" data-act="home">← হোম</button>';
}
/* বোতামের কাজ */
document.getElementById('app').addEventListener('click',function(e){
  var b=e.target.closest('[data-act]'); if(!b)return;
  var a=b.getAttribute('data-act');
  if(a==='animopen'){clearTimeout(S.timer);stopTimed();stopBalloon();S.screen='animopen';render()}
  else if(a==='animplay'){startAnim()}
  else if(a==='animsay'){var x=ANIM[parseInt(b.getAttribute('data-i'),10)];if(x)say(x.n+' ডাকে '+x.s,0)}
  else if(a==='animans'){animAns(parseInt(b.getAttribute('data-v'),10))}
  else if(a==='animhear'){if(AD&&S.screen==='animgame')animSayQ()}
});
/* প্রথমবার খোলার সময় হোম পর্দা আগেই আঁকা হয়ে গেছে, তাই আবার আঁকি */
if(S.screen==='home')render();
})();
