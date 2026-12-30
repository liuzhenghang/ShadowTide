// Interactive scenes in projector coordinates. Keep the ocean base visible for shadow sensing.
scenes.push(
 ['樱花飘落','挥动手影，掀起花瓣'],
 ['指尖烟花','停住蓄力，移开绽放'],
 ['梦幻泡泡','戳破彩色泡泡'],
 ['水果切切乐','快速划过水果，连续切开'],
 ['光影画板','移动绘画，抬手换色，下键清空'],
 ['引力星球','用手影牵引星尘']
)
const palette=['#78f9ff','#ff98ce','#ffd570','#84ffc3','#cdb0ff','#fff3ae']
const rand=(a,b)=>a+(b-a)*Math.random()
const limit=(x,a,b)=>Math.max(a,Math.min(b,x))
let world
function resetWorld(){
 world={age:0,prev:null,pending:[],particles:[],pieces:[],score:0,next:0,charge:null,
  bursts:0,wind:[],color:0,strokes:0,comets:[],launch:0}
 const w=world
 if(scene===4)w.petals=Array.from({length:94},()=>petal(true))
 if(scene===6)w.balls=Array.from({length:18},(_,i)=>bubble(i,true))
 if(scene===7){w.fruit=[];toss(w,true)}
 if(scene===9)w.dust=Array.from({length:148},(_,i)=>{
  const a=i*2.4,r=rand(60,540),v=150*Math.sqrt(250/r)
  return {x:640+r*cos(a),y:360+.68*r*sin(a),vx:-v*sin(a),vy:.68*v*cos(a),c:palette[i%6],r:rand(1.5,4)}
 })
}
function line(a,b,c,width){
 g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);stroke(c,width)
}
function gradient(a,b,alpha){
 const fill=g.createLinearGradient(0,0,0,720)
 fill.addColorStop(0,a);fill.addColorStop(1,b)
 g.globalAlpha=alpha;g.fillStyle=fill;g.fillRect(0,0,1280,720);g.globalAlpha=1
}
function label(text){
 g.fillStyle='#fff8da';g.textAlign='center';g.font='bold 29px sans-serif';g.fillText(text,640,670)
}
function stars(count){
 for(let i=0;i<count;i++){
  const x=i*317%1270+5,y=(i*i*77+i*13)%710+5
  if(i%12===0)spark(x,y,6+2*sin(now+i),'#f4e3ff')
  else dot(x,y,1.8+sin(now*2+i),'#cef8ffae')
 }
}
function scatter(w,x,y,n,c,v,life,gravity){
 for(let i=0;i<n;i++){
  const a=i*tau/n+rand(-.04,.04),s=v*rand(.48,1)
  w.particles.push({x,y,vx:s*cos(a),vy:s*sin(a),life:life*rand(.65,1),age:0,c:i%6?c:'#fffbdb',gravity})
 }
 if(w.particles.length>300)w.particles.splice(0,w.particles.length-300)
}
function debris(w,dt){
 w.particles=w.particles.filter(f=>{
  f.age+=dt;if(f.age>=f.life)return false
  const k=1-f.age/f.life
  f.vy+=dt*f.gravity;f.vx*=Math.exp(-dt*.65)
  const x=f.x,y=f.y;f.x+=dt*f.vx;f.y+=dt*f.vy
  g.globalAlpha=k
  line({x:x-f.vx*.038,y:y-f.vy*.038},f,f.c,3.4*k+1)
  dot(f.x,f.y,3.4*k,'#fffce4');return true
 })
 g.globalAlpha=1
}
function petal(initial){
 return {x:rand(0,1280),y:initial?rand(0,730):-22,vx:rand(-15,30),vy:rand(28,88),r:rand(5,16),a:rand(0,tau),spin:rand(1,4)}
}
function blossom(x,y,r,a){
 move(x,y,a)
 for(let j=0;j<5;j++){
  g.rotate(tau/5);ellipse(0,r*.59,r*.38,r*.57,0,'#ffd5e8');ellipse(0,r*.31,r*.16,r*.35,0,'#ff8cb0')
 }
 dot(0,0,r*.22,'#ffdc83');g.restore()
}
function sakura(w,dt){
 gradient('#ae649c','#cb92ad',.31)
 aura(941,215,205,'#ffbe9d',.7);dot(941,215,91,'#fff1cf')
 for(let j=0;j<3;j++){
  g.beginPath();g.moveTo(0,720)
  for(let x=0;x<=1290;x+=12)g.lineTo(x,525+75*j+42*cos(x/108+j)+35*sin(x/58-j))
  g.lineTo(1280,720);g.fillStyle=['#b789bd','#827aba','#606ca7'][j];g.fill()
 }
 for(let j=0;j<4;j++){
  const tip={x:226+j*152,y:[284,161,220,87][j]}
  g.beginPath();g.moveTo(-30,44+j*29);g.quadraticCurveTo(125+j*82,20+j*25,tip.x,tip.y);stroke('#89658d',10-j)
  for(let i=0;i<14;i++){
   const u=i/14
   blossom(tip.x*(1-u*.65)+33*cos(i*12),tip.y*(1-u*.64)+34*sin(i*4+j),13+8*cos(i*2),i)
  }
 }
 w.wind=w.wind.filter(wave=>(wave.life-=dt)>0)
 for(let i=0;i<w.petals.length;i++){
  let f=w.petals[i];f.a+=dt*f.spin
  for(const v of w.wind){
   const k=1-hypot(f.x-v.x,f.y-v.y)/295
   if(k>0){f.vx+=k*v.dx*dt*9;f.vy+=k*(v.dy-190)*dt*8}
  }
  f.vx+=(32-f.vx)*dt*1.45;f.vy+=(f.r*5-f.vy)*dt*1.8
  f.x+=dt*(f.vx+37*sin(f.a));f.y+=dt*f.vy
  if(f.y>750||f.y< -180)f=w.petals[i]=petal(false)
  f.x=(f.x+1320)%1320
  ellipse(f.x-20,f.y,f.r,f.r*(.2+.42*Math.abs(cos(f.a))),f.a,i%3?'#fff2fa':'#ffaacb')
 }
}
function explode(w,q){
 const r=Math.min(1,q.age/1.15),c=palette[w.bursts++%6]
 scatter(w,q.x,q.y,46,c,190+230*r,1.65,141)
 scatter(w,q.x,q.y,26,'#fff0ab',100+105*r,1.12,108)
 w.ring={x:q.x,y:q.y,t:w.age,c}
}
function fireworks(w,dt,p){
 gradient('#5f558d','#a26093',.24);stars(86)
 for(let i=0;i<44;i++){
  const h=41+69*(1+cos(i*33))*.5
  g.fillStyle='#436998';g.fillRect(i*30,720-h,29,h)
  for(let j=0;j<3;j++)if((i+j)%3){g.fillStyle='#ffd584';g.fillRect(i*30+10,735-h+j*23,5,7)}
 }
 const q=w.charge
 if(q&&(!p||hypot(p.x-q.x,p.y-q.y)>72)){
  if(q.age>=.4)explode(w,q)
  w.charge=null
 }
 if(p&&!w.charge)w.charge={x:p.x,y:p.y,age:0}
 if(w.charge){
  const b=w.charge;b.age+=dt
  const a=Math.min(1,b.age/1.15)
  aura(b.x,b.y,58+65*a,'#ffb659',.68);spark(b.x,b.y,12+22*a,'#fffbe6')
  g.beginPath();g.arc(b.x,b.y,52,-tau/4,tau*(a-.25));stroke('#fff3ac',6)
  for(let j=0;j<9;j++)dot(b.x+68*cos(now*3+j*tau/9),b.y+68*sin(now*3+j*tau/9),3,'#ffdf84')
 }
 if(w.ring&&w.age-w.ring.t<.6){
  const age=w.age-w.ring.t;g.globalAlpha=1-age/.6;ring(w.ring.x,w.ring.y,20+age*250,w.ring.c,4);g.globalAlpha=1
 }
 if(!p&&!w.bursts&&w.age>.35){
  explode(w,{x:rand(240,1040),y:rand(150,410),age:.9});w.next=w.age+5
 }
}
function bubble(i,initial){
 return {x:rand(65,1215),y:initial?rand(60,715):rand(800,960),r:rand(31,77),v:rand(37,91),a:i*5,c:palette[i%6]}
}
function bubbles(w,dt){
 gradient('#267ab2','#309fad',.27)
 for(let i=0;i<49;i++)dot((i*237+16*sin(i+now))%1280,720-(i*97+now*27)%720,1+i%4,'#b7ffff78')
 w.balls.forEach((b,i)=>{
  b.y-=b.v*dt;b.x+=22*cos(b.a+now)*dt
  if(b.y< -b.r){w.balls[i]=bubble(i,false);return}
  const {x,y,r,c}=b
  dot(x,y,r,c+'23');ring(x,y,r,c,3)
  g.beginPath();g.arc(x,y,r*.87,.16,2.05);stroke('#ffa5d6b0',5)
  g.beginPath();g.arc(x,y,r*.82,3.55,4.63);stroke('#ffffffd9',6)
  ellipse(x-r*.34,y-r*.51,r*.19,r*.085,-.51,'#ffffffcc')
  dot(x+r*.44,y+r*.44,r*.08,'#fcffea')
 })
 label('✧  '+w.score)
}
const fruitColors=[
 ['#60ce82','#ff5d67','#ffd9be'],['#ffab36','#ffce65','#fff7bd'],
 ['#b98a48','#bcf272','#f9ffb7'],['#cf7ec2','#ff87bc','#fff2bd']
]
function toss(w,first){
 const i=w.launch++,x=rand(190,1090),r=rand(47,65)
 const f={x,y:790,vx:(640-x)*.52+rand(-65,65),vy:-rand(823,1050),a:0,r,i:i%4,spin:rand(-2,2)}
 if(first){
  for(let k=0;k<4;k++)w.fruit.push({...f,x:195+282*k,y:282+147*sin(k*5),i:k,vy:-200+100*k,a:k*1.7})
 }else w.fruit.push(f)
 w.next=w.age+.52
}
function drawFruit(f){
 move(f.x,f.y,f.a)
 const [skin,flesh,core]=fruitColors[f.i],r=f.r
 if(f.side){
  g.beginPath();g.rect(f.side<0?-r:0,-r,r,2*r);g.clip()
 }
 dot(0,0,r,skin);dot(0,0,r*.91,core);dot(0,0,r*.82,flesh)
 if(f.i===1){
  for(let j=0;j<10;j++){g.rotate(tau/10);line({x:0,y:0},{x:0,y:r*.85},core,3)}
 }else for(let j=0;j<13;j++){
  g.rotate(tau/13);ellipse(0,r*.54,r*.035,r*.084,0,f.i===3?'#fff4cf':'#654251')
 }
 dot(0,0,r*(f.i===2?.28:.095),f.i===0?flesh:core)
 g.restore()
}
function fruitGame(w,dt){
 gradient('#47669a','#ba9271',.24)
 for(let j=0;j<11;j++){
  g.beginPath();g.moveTo(-100,140+j*74);g.quadraticCurveTo(625,100+j*66,1410,-80+j*77);stroke('#a4e4ff23',3)
 }
 if(w.age>=w.next)toss(w,false)
 function advance(f){
  f.vy+=dt*810;f.y+=dt*f.vy;f.x+=dt*f.vx;f.a+=dt*f.spin
  drawFruit(f);return f.y<880
 }
 w.fruit=w.fruit.filter(advance);w.pieces=w.pieces.filter(advance)
 w.comets=w.comets.filter(c=>{
  const k=1-(w.age-c.t)/.24
  if(k<=0)return false
  line(c.a,c.b,'#80ffe480',22*k);line(c.a,c.b,'#fff8cf',7*k);return true
 })
 label('切中  '+w.score)
}
function paintPath(w){
 // Cache ink on a small transparent layer. Drawing cost stays constant over a long session.
 if(!w.paper){
  w.paper=document.createElement('canvas');w.paper.width=640;w.paper.height=360
  w.ink=w.paper.getContext('2d');w.ink.scale(.5,.5);w.ink.lineCap='round'
 }
 return w.ink
}
function board(w){
 for(let x=40;x<1280;x+=60)for(let y=38;y<700;y+=60)dot(x,y,1.6,'#94fafa50')
 paintPath(w);g.drawImage(w.paper,0,0,1280,720)
 palette.forEach((c,i)=>{
  dot(515+i*50,670,12,c)
  if(w.color===i)ring(515+i*50,670,19,'#fff',3)
 })
}
function gravity(w,dt,p){
 stars(66)
 const x=p?p.x:640+92*cos(now*.48),y=p?p.y:350+47*sin(now*.95)
 const time=Math.min(dt,.055)
 for(const b of w.dust){
  const dx=x-b.x,dy=y-b.y,d=Math.sqrt(dx*dx+dy*dy+3600)
  const f=(p?21000000:7300000)/(d*d*d),v=Math.exp(-time*.16)
  b.vx=(b.vx+time*(f*dx-dy/d*22))*v;b.vy=(b.vy+time*(f*dy+dx/d*22))*v
  const a={x:b.x,y:b.y};b.x+=time*b.vx;b.y+=time*b.vy
  if(b.x<0||b.x>1280)b.vx=Math.abs(b.vx)*(b.x<0?1:-1)
  if(b.y<0||b.y>720)b.vy=Math.abs(b.vy)*(b.y<0?1:-1)
  b.x=limit(b.x,0,1280);b.y=limit(b.y,0,720)
  line({x:a.x-b.vx*.035,y:a.y-b.vy*.035},b,b.c+'99',b.r)
  dot(b.x,b.y,b.r,b.c)
 }
 move(x,y,-.32)
 const r=p?65:50
 aura(0,0,145,'#c9a1ff',.58)
 g.beginPath();g.ellipse(0,0,r*2.04,r*.47,0,Math.PI,tau);stroke('#ffdb8f',7)
 const sphere=g.createRadialGradient(-r*.4,-r*.46,4,0,0,r)
 sphere.addColorStop(0,'#fff3cf');sphere.addColorStop(.46,'#e9a2ee');sphere.addColorStop(1,'#7271e6')
 dot(0,0,r,sphere)
 for(let i=0;i<4;i++){
  g.beginPath();g.ellipse(0,0,r*(1.77+i*.14),r*(.36+i*.04),0,0,Math.PI);stroke(i%2?'#ffe9b4':'#ecaaec',i===2?6:2)
 }
 g.restore()
}
// Segment intersection also catches targets crossed between two camera samples.
function distanceToSwipe(a,b,o){
 const dx=b.x-a.x,dy=b.y-a.y
 const u=limit(((o.x-a.x)*dx+(o.y-a.y)*dy)/(dx*dx+dy*dy||1),0,1)
 return hypot(a.x+u*dx-o.x,a.y+u*dy-o.y)
}
function gesture(w,b){
 let a=w.prev
 if(!a||b.at-a.at>300)a=b
 w.prev=b
 const dx=b.x-a.x,dy=b.y-a.y,n=hypot(dx,dy),speed=1000*n/Math.max(16,b.at-a.at)
 if(scene===4&&n>8){
  w.wind.push({x:b.x,y:b.y,dx:limit(dx*3,-370,370),dy:limit(dy*3,-320,320),life:.42})
  if(w.wind.length>6)w.wind.shift()
 }
 if(scene===6)w.balls.forEach((o,i)=>{
  if(o.y<770&&distanceToSwipe(a,b,o)<o.r+14){
   w.score++;scatter(w,o.x,o.y,18,o.c,172,.65,60);w.balls[i]=bubble(i,false)
  }
 })
 if(scene===7&&speed>260&&n>=14){
  w.comets.push({a,b,t:w.age})
  w.fruit=w.fruit.filter(o=>{
   if(o.y>755||distanceToSwipe(a,b,o)>o.r+12)return true
   w.score++
   for(const side of [-1,1])w.pieces.push({...o,side,vx:side*180,vy:-172,spin:side*3})
   scatter(w,o.x,o.y,22,fruitColors[o.i][1],262,.72,353)
   return false
  })
 }
 if(scene===8){
  const ctx=paintPath(w)
  if(a===b){w.color=w.strokes++%palette.length}
  const c=palette[w.color]
  if(n>395)a=b
  for(const [width,color] of [[34,c+'29'],[18,c+'60'],[10,c],[4,'#fffadb']]){
   ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath()
   ctx.moveTo(a.x,a.y);ctx.lineTo(b.x+.1,b.y+.1);ctx.stroke()
  }
 }
}
function newScene(w,clock,dt,p){
 w.age+=dt
 if(w.pending.length){
  for(const sample of w.pending)gesture(w,sample)
  w.pending.length=0
 }
 if(!p&&clock<demoUntil){
  const u=(5000-demoUntil+clock)/1000
  if(scene===5)p=u%2.2<1.45?{x:u<2.2?485:840,y:u<2.2?298:350}:null
  if(scene===6){
   const o=w.balls.find(o=>o.y>90&&o.y<620)
   if(o&&w.age>=(w.next||0)){p={x:o.x,y:o.y};w.next=w.age+.4}
  }
  if(scene===7)p={x:640+526*sin(u*6),y:352+120*cos(3*u)}
  if(scene===8)p={x:640+380*sin(u*2.52),y:340+210*sin(5.04*u)}
  if(scene===4||scene===9)p={x:640+440*sin(u*2),y:376+141*cos(u*3)}
  if(p)gesture(w,{...p,at:clock})
  if(scene===5&&!p)w.prev=null
 }
 if(scene===4)sakura(w,dt)
 if(scene===5)fireworks(w,dt,p)
 if(scene===6)bubbles(w,dt)
 if(scene===7)fruitGame(w,dt)
 if(scene===8)board(w)
 if(scene===9)gravity(w,dt,p)
 debris(w,dt)
}
