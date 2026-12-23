'use strict';
const id=x=>document.getElementById(x);
const frame=id('frame'),stage=document.querySelector('.stage'),movie=id('journey'),bar=id('track'),map=id('map'),hit=id('hit');
const stops=[['国王十字车站',0],['九又四分之三站台',5.91],['特快列车',15.87],['靠窗的座位',23.04],['黑湖',32.22],['霍格沃茨礼堂',43.92]];
let mode='cover',focused=0,hideTimer=0,wasPlaying=false,timer,seek=false,drag=null,zoom=1,x=0,y=0,awaiting=false;
const noFX=matchMedia('(prefers-reduced-motion: reduce)').matches;
function icon(name,key,label){id(name).querySelector('use').setAttribute('href','#i-'+key);id(name).setAttribute('aria-label',label)}
function change(k){
 frame.dataset.mode=mode=k;id('cover').inert=k!=='cover';id('outro').inert=k!=='end';hit.inert=k!=='trip';
 document.querySelector('.bottom').inert=k!=='trip';document.querySelector('.top').inert=k==='cover';frame.classList.remove('hush');
}
function notify(msg,sec=2200){clearTimeout(timer);id('note').textContent=msg;timer=setTimeout(()=>id('note').textContent='',sec)}
function wake(delay=2850){frame.classList.remove('hush');clearTimeout(hideTimer);
 if(mode==='trip'&&!movie.paused&&map.hidden&&!seek)hideTimer=setTimeout(()=>frame.classList.add('hush'),delay)}
function clock(t){return Math.floor(t/60)+':'+('0'+Math.floor(t%60)).slice(-2)}
function update(){
 const t=movie.currentTime||0;if(!seek)bar.value=t;
 bar.style.setProperty('--seen',100*t/(movie.duration||55.25)+'%');
 id('time').textContent=clock(t);
 let f=0;for(let j=0;j<stops.length;j++){if(t>=stops[j][1]-.02)f=j}
 if(id('scene').textContent!==stops[f][0]){
   id('scene').textContent=stops[f][0];focused=f;
   id('glow').style.backgroundImage='url(s'+f+'.jpg)';
 }
 let q=(t-7.18)/2.23;q=Math.max(0,Math.min(1,q));
 movie.style.setProperty('--focus',f===1?(7+q*83)+'%':f===3?'56%':'50%');
}
function look(z,dx=0,dy=0){
 zoom=Math.max(1,Math.min(1.88,z));const w=stage.clientWidth*.5*(zoom-1),h=stage.clientHeight*.5*(zoom-1);
 x=Math.max(-w,Math.min(w,dx));y=Math.max(-h,Math.min(h,dy));
 movie.style.setProperty('--z',zoom);movie.style.setProperty('--x',x+'px');movie.style.setProperty('--y',y+'px');
}
function play(){
 let p=movie.play();if(p)p.catch(e=>{if(e.name!=='AbortError'){awaiting=false;wake();notify('轻触播放，继续旅程')}});
}
function travel(offset=0){
 map.hidden=true;change('trip');look(1);if(movie.error)movie.load();
 movie.currentTime=offset;update();awaiting=true;play();wake();
}
function sound(){icon('sound',movie.muted?'off':'on',movie.muted?'开启声音':'静音')}
function toggle(){
 if(movie.paused){look(1);play()}else{movie.pause()}
 wake()
}
function openMap(){
 wasPlaying=!movie.paused;movie.pause();
 id('list').querySelectorAll('button').forEach((el,i)=>el.classList.toggle('active',i===focused));
 map.hidden=false;id('close').focus();wake();
}
function dismiss(){map.hidden=true;id('chapters').focus();if(wasPlaying)play();wake()}
stops.forEach(([name,start],index)=>{
 const button=document.createElement('button');button.className='stop';
 button.innerHTML='<img src="s'+index+'.jpg" alt="">'+name+'<time>'+clock(start)+'</time>';
 button.onclick=()=>travel(start);id('list').appendChild(button);
});
id('board').onclick=()=>{movie.muted=false;sound();travel()};
id('again').onclick=()=>travel();id('play').onclick=toggle;
id('goHome').onclick=()=>{movie.pause();movie.currentTime=0;change('cover');look(1);id('board').focus({preventScroll:true})};
id('sound').onclick=()=>{movie.muted=!movie.muted;sound();wake()};
id('chapters').onclick=openMap;id('close').onclick=dismiss;
map.onclick=e=>{if(e.target===map)dismiss()};
movie.onplay=()=>{icon('play','hold','暂停');id('tip').textContent='轻触画面可停留，拖动可环顾';wake()};
movie.onplaying=()=>{awaiting=false;notify('');wake()};
movie.onpause=()=>{icon('play','play','继续');id('tip').textContent='拖动看细节，轻触继续';wake()};
movie.onvolumechange=sound;movie.ontimeupdate=update;
movie.onloadedmetadata=()=>{bar.max=movie.duration;id('length').textContent=clock(movie.duration);update()};
movie.onended=()=>{change('end');look(1);wake()};
movie.onwaiting=()=>{setTimeout(()=>{if(mode==='trip'&&movie.readyState<3&&!movie.paused)notify('正在载入风景…',4000)},550)};
movie.onerror=()=>{notify('车票暂时没能载入，请重新打开',5000);change('cover')};
bar.onpointerdown=()=>{seek=true;wake()};bar.oninput=()=>{movie.currentTime=+bar.value;look(1);update();wake()};
bar.onchange=bar.onpointercancel=bar.onpointerup=()=>{seek=false;wake()};
hit.onpointerdown=e=>{
 drag={mx:e.clientX,my:e.clientY,dx:x,dy:y,swipe:false};
 hit.setPointerCapture(e.pointerId);wake();starsAt(e.clientX,e.clientY,11)
};
hit.onpointermove=e=>{
 if(mode!=='trip')return;if(!drag){if(e.pointerType==='mouse')wake(2100);return}
 const a=e.clientX-drag.mx,b=e.clientY-drag.my;
 if(!drag.swipe&&Math.hypot(a,b)<8)return;
 drag.swipe=true;frame.classList.add('drag');
 look(movie.paused?1.5:1.21,drag.dx+a,drag.dy+b);
 if(Math.random()<.4)starsAt(e.clientX,e.clientY,2);wake();
};
hit.onpointerup=()=>{if(!drag)return;frame.classList.remove('drag');
 if(!drag.swipe)toggle();else if(!movie.paused)look(1);
 drag=null;
};
hit.onpointercancel=()=>{drag=null;frame.classList.remove('drag');look(1)};
document.addEventListener('keydown',e=>{
 if(!map.hidden){if(e.key==='Escape')dismiss();return}
 if(e.target.matches('input,button')&&[' ','Enter'].includes(e.key))return;
 if(mode==='trip'&&!e.target.matches('input')){
 if(e.key===' '){e.preventDefault();toggle()}
 else if(e.key.toLowerCase()==='m'){id('sound').click()}
 else if(e.key==='ArrowRight'||e.key==='ArrowLeft'){movie.currentTime=Math.max(0,Math.min(movie.duration,movie.currentTime+(e.key==='ArrowRight'?5:-5)));wake()}
 }});
document.addEventListener('visibilitychange',()=>{if(document.hidden)movie.pause()});
const full=id('fullscreen');
if(!frame.requestFullscreen&&!movie.webkitEnterFullscreen)full.hidden=true;
full.onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();
 else if(frame.requestFullscreen)await frame.requestFullscreen();
 else if(movie.webkitEnterFullscreen)movie.webkitEnterFullscreen()}catch(e){full.hidden=true}};
const canvas=id('dust'),ctx=canvas.getContext('2d');
let W,H,glints=[],last=0;
function size(){
 let d=Math.min(2,devicePixelRatio);W=frame.clientWidth;H=frame.clientHeight;
 canvas.width=W*d;canvas.height=H*d;ctx.setTransform(d,0,0,d,0,0);look(1);
}
window.addEventListener('resize',size);size();
function starsAt(x,y,n){
 if(noFX)return;
 for(let j=0;j<n;j++){let a=Math.random()*2*Math.PI,v=1.3+1.25*Math.random();
 glints.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,age:0,k:1+2*Math.random()})}
}
let sky=Array.from({length:115},()=>[Math.random(),Math.random(),.42+Math.random()*1.42,Math.random()*4]);
function draw(a,b,r,light){
 ctx.fillStyle='rgba(255,225,166,'+light+')';ctx.beginPath();ctx.arc(a,b,r,0,6.29);ctx.fill();
 if(r>1.13){ctx.fillStyle='rgba(255,187,77,'+light*.18+')';ctx.beginPath();ctx.arc(a,b,2.7*r,0,6.29);ctx.fill()}
}
function spark(ms){
 requestAnimationFrame(spark);if(ms-last<28)return;last=ms;ctx.clearRect(0,0,W,H);
 let u=ms*.001;
 if(mode!=='trip'||movie.paused){
  for(let [dx,dy,r,q] of sky){draw(W*dx+9*Math.sin(q*10+u*.4),H*((dy+u*(.007+.002*q))%1),r*(r>1.7?1.14:.63),(.34+.28*Math.sin(5*q+u))*(mode==='trip'?.48:1))}
 }
 glints=glints.filter(p=>p.age<39);for(let p of glints){p.x+=p.vx;p.y+=p.vy;p.vx*=.938;p.vy=p.vy*.951-.03;draw(p.x,p.y,p.k*(1.-p.age/44),1-p.age++/39)}
}
if(!noFX)requestAnimationFrame(spark);change('cover');sound();update();
