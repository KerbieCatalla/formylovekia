const $=s=>document.querySelector(s);
const view=$('#letterView'),music=$('#music'),sky=$('#sky').getContext('2d');
let audio,muted=false,i=0,parts=[];
const portrait=matchMedia('(orientation:portrait)');
function fit(){const w=innerWidth/1344,h=innerHeight/756;
  // landscape fills the screen; portrait keeps the whole scene visible
  const tall=portrait.matches;
  $('#stage').style.transform=`translate(-50%,-50%) rotate(${tall?90:0}deg) scale(${tall?Math.max(innerHeight/1344,innerWidth/756):Math.max(w,h)})`;}
addEventListener('resize',fit);fit();

function fullscreen(){const d=document.documentElement,f=d.requestFullscreen||d.webkitRequestFullscreen;
  const lock=()=>screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape').catch(()=>{});
  if(f&&!document.fullscreenElement)Promise.resolve(f.call(d)).then(lock).catch(()=>{});else lock();}
$('#begin').onclick=()=>{fullscreen();audio=new(window.AudioContext||window.webkitAudioContext)();$('#start').hidden=true;};
portrait.addEventListener('change',()=>{fit();if(!portrait.matches)fullscreen();});

function noise(t,len,type,freq,vol){const n=audio.sampleRate*len|0,b=audio.createBuffer(1,n,audio.sampleRate),d=b.getChannelData(0);
  for(let k=0;k<n;k++)d[k]=(Math.random()*2-1)*Math.exp(-4*k/n);
  const s=audio.createBufferSource(),f=audio.createBiquadFilter(),g=audio.createGain();s.buffer=b;f.type=type;f.frequency.value=freq;g.gain.value=vol;
  s.connect(f).connect(g).connect(audio.destination);s.start(audio.currentTime+t);}
function tone(t,len,from,to,vol){const o=audio.createOscillator(),g=audio.createGain(),at=audio.currentTime+t;
  o.frequency.setValueAtTime(from,at);o.frequency.exponentialRampToValueAtTime(to,at+len);
  g.gain.setValueAtTime(vol,at);g.gain.exponentialRampToValueAtTime(.001,at+len);o.connect(g).connect(audio.destination);o.start(at);o.stop(at+len);}
const quiet=()=>view.hidden?1:.08; // firework volume inside the envelope (0 = silent)
function launch(){if(audio&&!muted){tone(0,.8,500+Math.random()*300,1600,.035*quiet());noise(0,.8,'highpass',3000,.04*quiet());}}
function boom(){if(!audio||muted)return;const v=quiet(),kind=Math.random()*3|0;
  tone(0,.5,130,35,.5*v);noise(0,1.6,'lowpass',500+kind*400,.5*v);noise(.45,1,'lowpass',300,.18*v);
  if(kind)for(let k=0;k<kind*22;k++)noise(.25+Math.random()*1.1,.035,'highpass',2000+Math.random()*3000,.16*v);}
function paper(){if(!audio||muted)return;for(let k=0;k<14;k++)noise(k*.04+Math.random()*.02,.09,'bandpass',1800+Math.random()*3500,.25);}
let rockets=[];
function fire(){rockets.push({x:660+Math.random()*500,y:330,ty:55+Math.random()*130,c:[0,25,45,220,290,330][Math.random()*6|0]});launch();}
function burst(r){const ring=Math.random()<.3,n=ring?60:110;
  for(let k=0;k<n;k++){const a=ring?k/n*6.283:Math.random()*6.283,v=ring?2.4:Math.random()*2.8+.3;parts.push({x:r.x,y:r.ty,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:1,c:r.c});}boom();}
const rand=(n,f)=>Array.from({length:n},f);
const petals=rand(14,()=>({x:Math.random()*1344,y:Math.random()*756,s:.4+Math.random()}));
const flies=rand(28,()=>({x:30+Math.random()*380,y:30+Math.random()*270,p:Math.random()*9}));
const blades=rand(200,(_,k)=>({x:k<140?Math.random()*430:880+Math.random()*464,y:690+Math.random()*75,h:12+Math.random()*24,p:Math.random()*2}));
const wheel=new Image();wheel.src='assets/scene.jpg';
const track=[[893,455],[900,425],[912,422],[925,450],[938,432],[950,428],[966,455]];
function frame(t){sky.clearRect(0,0,1344,756);
  // turning ferris wheel
  if(wheel.complete){sky.save();sky.beginPath();sky.arc(729,418,29,0,7);sky.clip();sky.translate(729,418);sky.rotate(t/4000);sky.drawImage(wheel,-729,-418,1344,756);sky.restore();}
  // roller coaster cars
  for(let c=0;c<4;c++){const u=((t/700-c*.16)%6+6)%6,n=u|0,f=u-n,a=track[n],b=track[n+1];
    sky.fillStyle=c?'#ffd36b':'#ff5d6c';sky.shadowColor=sky.fillStyle;sky.shadowBlur=8;sky.fillRect(a[0]+(b[0]-a[0])*f-3,a[1]+(b[1]-a[1])*f-3,6,5);}
  sky.shadowBlur=0;sky.lineCap='round';
  rockets=rockets.filter(r=>{r.y-=4.6;sky.fillStyle='#ffe2a8';sky.fillRect(r.x,r.y,2,12);if(r.y>r.ty)return true;burst(r);return false;});
  parts=parts.filter(p=>p.l>0);
  for(const p of parts){p.x+=p.vx;p.y+=p.vy;p.vy+=.018;p.vx*=.982;p.vy*=.99;p.l-=.011;
    sky.strokeStyle=`hsla(${p.c},100%,${60+p.l*30}%,${p.l})`;sky.lineWidth=2;sky.beginPath();sky.moveTo(p.x,p.y);sky.lineTo(p.x-p.vx*5,p.y-p.vy*5);sky.stroke();}
  sky.lineWidth=1.3;
  for(const g of blades){const w=Math.sin(t/800+g.x/90+g.p)*8+3;sky.strokeStyle=g.p>1?'#3f461788':'#222c0eaa';sky.beginPath();sky.moveTo(g.x,g.y);sky.quadraticCurveTo(g.x,g.y-g.h*.6,g.x+w,g.y-g.h);sky.stroke();}
  sky.shadowColor='#e9ff70';sky.shadowBlur=10;
  for(const f of flies){sky.fillStyle=`rgba(235,255,130,${Math.max(0,Math.sin(t/600+f.p*3))})`;sky.beginPath();sky.arc(f.x+Math.sin(t/1400+f.p)*22,f.y+Math.cos(t/1100+f.p*2)*16,2,0,7);sky.fill();}
  sky.shadowBlur=0;sky.fillStyle='#ff8fa3aa';
  for(const p of petals){p.y+=p.s*.6;p.x+=Math.sin(t/900+p.s*9)*.7+.3;if(p.y>760){p.y=-10;p.x=Math.random()*1344;}sky.beginPath();sky.ellipse(p.x,p.y,6,3,t/700+p.s*5,0,7);sky.fill();}
  requestAnimationFrame(frame);}
requestAnimationFrame(frame);
setInterval(()=>{if(!document.hidden){fire();if(Math.random()<.35)setTimeout(fire,350);}},1600);

const C=CONFIG;
$('#letter').innerHTML=`<h2>${C.title}</h2>${C.letter.map(p=>`<p>${p}</p>`).join('')}<p>${C.sign}</p>`;
$('#wishes').innerHTML=`<h2>New Year wishes</h2>${C.wishes.map(p=>`<p>♡ ${p}</p>`).join('')}`;
function show(n){i=(n+C.memories.length)%C.memories.length;const m=C.memories[i];
  $('#photo').hidden=!m.src;$('#holder').hidden=!!m.src;if(m.src)$('#photo').src=m.src;$('#photo').alt=$('#cap').textContent=m.caption;$('#count').textContent=`${i+1} of ${C.memories.length}`;}
C.memories.forEach((m,k)=>{const t=new Image();t.src=m.src;t.alt=m.caption;t.onclick=()=>show(k);$('#thumbs').append(t);});
show(0);$('#prev').onclick=()=>show(i-1);$('#next').onclick=()=>show(i+1);
const tab=v=>view.className='show-'+v;
document.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>tab(b.dataset.v));
music.src=C.music;
$('#open').onclick=()=>{paper();view.hidden=false;tab('letter');if(!muted)music.play().catch(()=>{});};
$('.back').onclick=()=>{view.hidden=true;music.pause();};
$('#sound').onclick=e=>{muted=!muted;e.currentTarget.classList.toggle('off',muted);
  if(muted)music.pause();else if(!view.hidden)music.play().catch(()=>{});};

// gentle movement: bends the painted pixels themselves, so no cut edges or double images
const live=$('#live').getContext('2d'),art=new Image();art.src='assets/scene.jpg';
const fade=(v,a,b,e)=>Math.max(0,Math.min(1,(v-a)/e,(b-v)/e));
function warp(x0,y0,x1,y1,dx){const S=4;for(let y=y0;y<y1;y+=S)for(let x=x0;x<x1;x+=S){
  const a=dx(x,y+2),b=dx(x+S,y+2);live.drawImage(art,x,y,S,S,x+a,y,S+b-a+.7,S+.7);}}
const g=(x,y,cx,cy,rx,ry)=>Math.exp(-(((x-cx)/rx)**2)-(((y-cy)/ry)**2));
function move(t){if(art.complete&&art.naturalWidth){live.clearRect(0,0,1344,756);
  const lean=(1-Math.cos(t/1100))/2,sway=Math.sin(t/1400),arm=Math.sin(t/900);
  warp(408,216,652,568,(x,y)=>fade(x,408,652,24)*fade(y,216,590,22)*(
    sway*1.8*Math.min(1,(560-y)/240)      // both of you sway, feet stay still
    -lean*8*g(x,y,550,278,34,40)          // her head rests toward your shoulder
    +arm*2.2*g(x,y,448,370,20,48)));      // your left arm
  warp(0,0,600,100,(x,y)=>Math.sin(t/900+x/70+y/40)*1.8*fade(y,-20,100,30)*fade(x,0,600,30));}
  requestAnimationFrame(move);}
requestAnimationFrame(move);

// "our song": TikTok's embed player, loaded when the envelope opens
const T=C.tiktok;let player;
const tell=(type,value)=>player&&player.contentWindow.postMessage({type,value,'x-tiktok-player':true},'*');
$('#open').addEventListener('click',()=>{if(!T||!T.id)return;music.pause();music.removeAttribute('src');
  player=document.createElement('iframe');player.src=`https://www.tiktok.com/player/v1/${T.id}?autoplay=1&loop=1&rel=0&music_info=1`;
  player.allow='autoplay; encrypted-media; fullscreen';player.title='Alice by GDEE';$('#song').replaceChildren(player);});
addEventListener('message',e=>{if(!player||e.source!==player.contentWindow||!e.data)return;const d=e.data;
  if(d.type==='onPlayerReady'){tell('seekTo',T.start);tell(muted?'mute':'unMute');tell('play');}
  if(d.type==='onCurrentTime'&&T.end&&d.value.currentTime>=T.end)tell('seekTo',T.start);});
$('.back').addEventListener('click',()=>{$('#song').replaceChildren();player=null;});
$('#sound').addEventListener('click',()=>tell(muted?'mute':'unMute'));

// photos change by themselves while the envelope is open, and loop
let slide;
const auto=()=>{clearInterval(slide);if(!view.hidden)slide=setInterval(()=>{show(i+1);
  $('#photo').animate([{opacity:0},{opacity:1}],600);},3500);};
['#open','.back','#prev','#next','#thumbs'].forEach(q=>$(q).addEventListener('click',auto));
