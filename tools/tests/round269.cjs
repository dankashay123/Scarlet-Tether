// Round 269. Playwright check. Serve the repo on :8123 first (PORT=).
// Usage: node tools/tests/round269.cjs [part, e.g. 0/3]
//   Lets every kind of attack of every foe and Warden loose once (5 s) and lists what it leaves on the floor (kind:material) and which sounds it
//   plays (name x times @ second, volume). An attack that plays nothing is SILENT: spirals, volleys and sweeps are heard only shot by shot (their
//   shots are not fired here). Keep `bad` at 0. Three parts side by side take about 20 s.
const { chromium } = (() => { try { return require('/opt/node-tools/node_modules/playwright'); } catch { return require('playwright'); } })();
const [PI,PN]=(process.argv[2]||'0/1').split('/').map(Number);
(async()=>{const b=await chromium.launch(),p=await b.newPage(),errs=[];p.on('pageerror',(e)=>errs.push(String(e).slice(0,200)));
await p.goto(`http://localhost:${process.env.PORT||8123}/?town`);await p.waitForFunction(()=>window.HS&&HS.room&&game.state==='play',null,{timeout:60000});
const r=await p.evaluate(`(([PI,PN])=>{persist=()=>{};render=()=>{};SAVE.lvl=40;SAVE.story=10;SAVE.cleared=20;openYard();if(game.state==='load')game.state='play';damagePlayer=()=>0;hurtPlayerRaw=()=>0;
 let L0=[],T0=0;AUDIO.play=(n,o)=>{L0.push([n,T0,(o&&o.rate)||1,(o&&o.vol)??1])};const out=[];
 const ids=Object.keys(MON).filter((id)=>id!=='dummy'&&id!=='mirror').filter((_,i)=>i%PN===PI);
 for(const id of ids){const m=MON[id],L=[...(m.attacks||[]),...Object.values(m.phases||{}).flat()].filter((a)=>a&&a.type),seen=new Set();
  for(const a of L){const key=a.type+(a.style||'')+(a.shot||'')+(a.mat||'');if(seen.has(key))continue;seen.add(key);hazards=[];shots=[];enemies=[];const e=spawnMonster(id,player.x+60,player.y,{tier:m.tier});if(!e)break;e.spawnDelay=0;e.state='move';e.asleep=false;e.atk=a;e.ang=Math.PI;e.tx=player.x;e.ty=player.y;e.phase=2;game.time+=5;L0=[];T0=0;
   try{performAttack(e)}catch(q){}
   const K={};for(let k=0;k<60*5;k++){T0=k;game.time+=1/60;player.hp=player.maxHp;for(const h of hazards)K[h.kind+':'+hzMat(h)]=1;for(const s of shots)K['shot:'+s.kind]=1;updateHazards(1/60);}
   const M={};for(const [n,t,r,v] of L0){const q=M[n]||(M[n]={c:0,t,r,v});q.c++}
   out.push([id,a.type,a.windup||0,Object.keys(K).join(' '),Object.entries(M).map(([n,q])=>n+'x'+q.c+'@'+(q.t/60).toFixed(1)+' v'+(+q.v).toFixed(2)).join('  ')||'---- SILENT']);}}
 return out})(${JSON.stringify([PI,PN])})`);
for(const q of r)console.log(q[0].padEnd(12),q[1].padEnd(11),String(q[2]).padEnd(5),q[3].padEnd(34),'|',q[4]);const bad=r.filter((q)=>/SILENT/.test(q[4])&&!['spiral','volley','sweep','blink'].includes(q[1]));console.log('attacks',r.length,'bad',bad.length,'errors',errs.length,errs.slice(0,2));await b.close()})();
