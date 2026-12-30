const fs = require("node:fs"), vm = require("node:vm"), assert = require("node:assert/strict")
const src = fs.readFileSync("assets/tide.html","utf8").split("<script>")[1].split("</script>")[0]
const paint = new Proxy({}, {get:(_,key)=> (...args)=>{
  for (const value of args) if(typeof value==="number") assert(Number.isFinite(value),key)
  return {addColorStop(){},width:320}
}})
let clock=0
const env=vm.createContext({console,assert,document:{querySelector:()=>({getContext:()=>paint})},
  performance:{now:()=>clock},requestAnimationFrame(){}})
vm.runInContext(src+"\n"+fs.readFileSync("assets/scenes.js","utf8"),env)
const run=s=>vm.runInContext(s,env)
for(let i=0;i<4;i++){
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
run("choose(-1);assert.equal(scene,3);choose(4);assert.equal(scene,0)")
