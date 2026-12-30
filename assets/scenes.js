/* ShadowTide 2.2. Coordinates in the same 1280 x 720 plane as the camera map. */
const scenes=[
 ['潮汐花园','划过花心与水箱'],
 ['锦鲤听雨','慢慢移动手影，带领鱼群'],
 ['流萤山谷','停下手影聚拢流萤，移开后放飞'],
 ['星图漫游','依次点亮星星，完成星图']
]
let scene=0, tick=0, demoUntil=0, step=0, pond=[], lights=[], waves=[], lastWave=0
let chart=0, route=[], finish=0, showTitle=0
const charts=[
 [[150,206],[295,252],[442,352],[593,380],[726,245],[960,272],[1057,445]],
 [[176,252],[419,465],[613,232],[830,496],[1098,213]],
 [[188,384],[364,222],[546,300],[737,188],[973,254],[1103,468],[784,549],[530,484]]
]
function choose(n){
 scene=(n+scenes.length)%scenes.length;resetWorld();input=null;inside=-1;prev=-1;events=[];demoUntil=0;step=0;waves=[]
 route=[];finish=0;chart=0;hintUntil=0;showTitle=performance.now()+3800
 pond=Array.from({length:6},(_,i)=>({x:640+390*cos(i*1.04),y:360+180*sin(i*1.04),a:i*1.04+1.57}))
 lights=Array.from({length:74},(_,i)=>({x:(i*197)%1280,y:95+(i*283)%550}))
 console.log('scene '+scene+' '+scenes[scene][0])
}
function tryScene(){
 if(!scene){hit(step++%4);return}
 if(scene===3){
  const p=charts[chart].find((_,i)=>!route.includes(i))
  if(p)touch(...p)
 }else demoUntil=performance.now()+5000
}
function caption(clock){
 if(clock<showTitle||clock<hintUntil){
  g.save();g.textAlign='center'
  let text=clock<hintUntil?hint:'‹   '+(scene+1)+' / '+scenes.length+'    '+scenes[scene][0]+'   ›      '+scenes[scene][1]
  g.font='bold 25px sans-serif'
  const w=g.measureText(text).width+66
  g.fillStyle='#266889ee';g.beginPath();g.roundRect(640-w/2,31,w,55,28);g.fill()
  g.fillStyle='#f0fffa';g.fillText(text,640,68);g.restore()
 }
}
function ellipse(x,y,w,h,a,c){
 g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,a,0,tau);g.fill()
}
function ripple(x,y){
 if(now-lastWave>.21){waves.push({x,y,t:now});lastWave=now}
}
function koi(f,i,t){
 const phase=sin(t*5+i)*15
 const paint=['#ff7841','#ffb73c','#ff4c38','#ffa344','#ff6351','#ffba33'][i]
 move(f.x,f.y,f.a)
 const size=[1,.72,.91,.6,.83,.68][i];g.scale(size,size)
 g.fillStyle='#fff0c9cf';g.beginPath()
 g.moveTo(-48,0);g.quadraticCurveTo(-67,phase-19,-91,phase-26)
 g.lineTo(-78,phase);g.lineTo(-91,phase+26);g.quadraticCurveTo(-66,phase+17,-48,0);g.fill()
 for(let k of [-1,1])ellipse(-5,k*19,17,7,-k*.68,'#ffe4acbb')
 g.beginPath();g.moveTo(-67,phase)
 g.bezierCurveTo(-27,phase*.35-8,-13,-23,16,-19)
 g.bezierCurveTo(54,-16,54,16,16,19)
 g.bezierCurveTo(-13,23,-27,phase*.35+8,-67,phase)
 g.fillStyle=i%3===1?paint:'#fff2db';g.fill();g.clip()
 ellipse(22,-1,13,14,.2,i%3===1?'#fff4cc':paint)
 ellipse(-6,-9,16,13,-.4,paint);ellipse(-25,8,12,10,.25,paint)
 if(i%2===0){ellipse(6,12,8,7,0,'#354561');ellipse(-30,-6,9,5,0,'#34445c')}
 ellipse(-6,0,20,2.4,0,'#ffffffaa')
 for(let k of [-1,1]){dot(31,k*10,3.7,'#253951');dot(32,k*10,1.3,'#fff')}
 g.restore()
}
function pondScene(dt,p){
 const t=now
 for(let i=0;i<15;i++){
  const x=640+575*cos(i*2.4+t*.03),y=360+327*sin(i*2.4+t*.03)
  move(x,y,i*.9);const r=25+i%4*11
  g.beginPath();g.moveTo(0,0);g.arc(0,0,r,.24,6.12);g.fillStyle=i%2?'#40b89e':'#229998';g.fill()
  for(let j=1;j<9;j++){g.beginPath();g.moveTo(0,0);g.lineTo(.85*r*cos(.7*j),.85*r*sin(.7*j));stroke('#91e4b565',1.6)}
  if(i%4===1){for(let j=0;j<9;j++)ellipse(17*cos(j*.7),17*sin(j*.7),18,7,j*.7,'#ffc6df');dot(0,0,9,'#ffcf5a')}
  g.restore()
 }
 if(p)ripple(p.x,p.y)
 for(let i=0;i<pond.length;i++){
  const f=pond[i],q=t*.9+i*2.4
  let tx=p?p.x+76*cos(q):640+421*cos(q*.35+i),ty=p?p.y+60*sin(q):360+185*sin(q*.55+i)
  let dx=tx-f.x,dy=ty-f.y
  for(const b of pond){
   const u=f.x-b.x,v=f.y-b.y,d=hypot(u,v)
   if(d>0&&d<108){dx+=u*(108-d)*4/d;dy+=v*(108-d)*4/d}
  }
  const diff=atan2(dy,dx)-f.a
  f.a+=Math.max(-3.8*dt,Math.min(3.8*dt,atan2(sin(diff),cos(diff))))
  const v=Math.min(p?323:163,60+hypot(dx,dy)*.65)*dt
  f.x+=v*cos(f.a);f.y+=v*sin(f.a)
  koi(f,i,t)
 }
 waves=waves.filter(w=>t-w.t<1.1)
 for(const w of waves){g.globalAlpha=.65*(1-(t-w.t)/1.1);ring(w.x,w.y,8+(t-w.t)*111,'#b7fff5',2.7)}
 g.globalAlpha=1
}
function valley(dt,p){
 const t=now
 aura(986,158,222,'#ffd59d',.45);dot(986,158,68,'#fff1c6')
 for(let k=0;k<3;k++){
  g.beginPath();g.moveTo(0,720)
  for(let x=0;x<=1290;x+=10){
   const y=479+k*86+52*sin(x*.009+k*3)+33*cos(x*.016+k)+.00012*(640-x)*(x-640)
   g.lineTo(x,y)
  }
  g.lineTo(1280,720);g.fillStyle=['#398e99','#247f91','#196584'][k];g.fill()
 }
 for(let j=0;j<54;j++){
  const x=j*79%1280,y=698-j*73%103,s=18*sin(t+j)
  g.beginPath();g.moveTo(x,732);g.quadraticCurveTo(x,688,x+s,y);stroke('#6bc9b6',2)
  ellipse(x+s,y,4,12,s*.034,'#96debd')
 }
 if(p)aura(p.x,p.y,110,'#ffe868',.3)
 lights.forEach((f,i)=>{
  const q=i*2.4+t*(1+i%4*.25),r=26+(i*37)%114
  const tx=p?p.x+cos(q)*r:(i*197%1280)+70*sin(q*.45)
  const ty=p?p.y+sin(q)*r*.65:120+(i*283)%500+39*cos(q*.78)
  const a=1-Math.exp(-dt*(p?3+i%4:1.2))
  f.x+=(tx-f.x)*a;f.y+=(ty-f.y)*a
  const b=3.7+1.7*sin(q*2)
  if(i%3===0)aura(f.x,f.y,6*b,'#ffdb42',.68)
  dot(f.x,f.y,b*2.5,'#ffe44c26');dot(f.x,f.y,b,i%5?'#fff896':'#b9ffdf')
  if(i%3===0)ellipse(f.x+3,f.y-5,6,2.5,sin(q*8),'#fff9d1a0')
 })
}
function spark(x,y,r,c){
 g.fillStyle=c;g.beginPath()
 for(let j=0;j<8;j++){
  const a=j*tau/8,d=j%2?r*.26:r;g.lineTo(x+cos(a)*d,y+sin(a)*d)
 }
 g.closePath();g.fill()
}
function skyScene(dt,p){
 const t=now,points=charts[chart]
 for(let i=0;i<110;i++){
  const x=(i*439)%1280,y=(i*i*17+209*i)%720
  if(i%7)dot(x,y,1.6+sin(t+i),'#9ad4ff')
  else spark(x,y,6+3*cos(t+i),'#b6edff')
 }
 for(let i=0;i<3;i++){
  const u=(t*.16+i*.37)%1,x=1500-1800*u,y=18+335*u+i*130
  g.beginPath();g.moveTo(x,y);g.lineTo(x+72,y-13);stroke('#bfe8ff77',2);dot(x,y,3,'#fff')
 }
 if(p&&!finish){
  const idx=points.findIndex(([x,y],i)=>!route.includes(i)&&hypot(p.x-x,p.y-y)<80)
  if(idx>=0){route.push(idx);if(route.length===points.length)finish=t}
 }
 g.beginPath()
 for(let i of route)g.lineTo(...points[i])
 if(route.length&&p&&!finish)g.lineTo(p.x,p.y)
 stroke('#6fceff77',12);stroke('#f9e8ab',3)
 points.forEach(([x,y],i)=>{
  const lit=route.includes(i)
  aura(x,y,58,lit?'#ffb44d':'#6eafff',.75)
  ring(x,y,34+4*cos(t*3+i),lit?'#ffe894':'#a7e7ff',2)
  spark(x,y,lit?34:23,lit?'#ffeb91':'#f6faff')
  dot(x,y,6,'#fff')
 })
 g.fillStyle='#ffefcc';g.textAlign='center';g.font='bold 24px sans-serif'
 g.fillText(finish?'星图完成  ✦  下一片星空即将展开':(route.length+'  /  '+points.length),640,668)
 if(finish){
  const age=t-finish
  for(let i=0;i<60;i++){
   const [x,y]=points[i%points.length],d=170*(1-Math.exp(-age*1.4))
   spark(x+d*cos(i*5),y+d*sin(i*5)+age*26,Math.max(0,10-3*age),'#ffde8c')
  }
  if(age>3.2){chart=(chart+1)%charts.length;route=[];finish=0}
 }
}
function extra(clock){
 const dt=Math.min(.08,(clock-tick)/1000);tick=clock
 let p=input&&clock-input.at<310?input:null
 if(scene<4&&!p&&clock<demoUntil)p={x:640+370*sin(now*1.7),y:360+150*cos(now*2.4)}
 if(scene===1)pondScene(dt,p)
 if(scene===2)valley(dt,p)
 if(scene===3)skyScene(dt,p)
 if(scene>=4)newScene(world,clock,dt,p)
 caption(clock)
}
