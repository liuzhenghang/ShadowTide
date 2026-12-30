const fs = require("node:fs"), vm = require("node:vm"), assert = require("node:assert/strict")
const src = fs.readFileSync("assets/tide.html","utf8").split("<script>")[1].split("</script>")[0]
const paint = new Proxy({}, {get:(_,key)=> (...args)=>{
  for (const value of args) if(typeof value==="number") assert(Number.isFinite(value),key)
  return {addColorStop(){},width:320}
}})
let clock=0
const env=vm.createContext({console,assert,document:{createElement:()=>({getContext:()=>paint}),querySelector:()=>({getContext:()=>paint})},
  performance:{now:()=>clock},requestAnimationFrame(){}})
vm.runInContext(src+"\n"+fs.readFileSync("assets/scenes.js","utf8")+"\n"+fs.readFileSync("assets/play.js","utf8"),env)
const run=s=>vm.runInContext(s,env)
for(let i=0;i<10;i++){
  run("choose("+i+");play('');tryScene()")
  for(let j=0;j<90;j++){
    clock+=50
    run("frame("+clock+")")
  }
  if(i===3)run("assert.equal(route.length,1)")
}
for(let i=0;i<3;i++){
  run("choose(3);chart="+i)
  for(let j=0;j<[7,5,8][i];j++){
    clock+=100
    run("tryScene();frame("+clock+")")
  }
  run("assert(finish>0)")
  clock+=3500
  run("frame("+clock+");assert.equal(chart,"+((i+1)%3)+");assert.equal(route.length,0)")
}
run("choose(-1);assert.equal(scene,9);choose(10);assert.equal(scene,0)")
run(`
choose(4);gesture(world,{x:190,y:200,at:0});gesture(world,{x:370,y:220,at:100});assert(world.wind.length)
choose(5);fireworks(world,.01,{x:250,y:230});fireworks(world,.6,{x:252,y:231});fireworks(world,.02,null);assert.equal(world.bursts,1)
choose(6);world.balls=[{x:120,y:300,r:45,c:palette[2]}];gesture(world,{x:121,y:301,at:1});assert.equal(world.score,1)
choose(7);world.fruit=[{x:250,y:340,r:45,i:0}];gesture(world,{x:100,y:340,at:5});gesture(world,{x:400,y:340,at:100});assert.equal(world.score,1);assert.equal(world.pieces.length,2)
choose(8);gesture(world,{x:210,y:70,at:0});gesture(world,{x:310,y:80,at:100});gesture(world,{x:350,y:110,at:650});assert.equal(world.strokes,2);choose(8);assert.equal(world.strokes,0)
choose(9);world.dust=[{x:220,y:310,vx:0,vy:0,c:palette[0],r:2}];gravity(world,.05,{x:440,y:310});assert(world.dust[0].vx>0)
`)
