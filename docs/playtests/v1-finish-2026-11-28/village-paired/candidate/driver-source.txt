import {chromium} from '/Users/joncady/Developer/fire-emblem/node_modules/playwright/index.mjs';
import fs from 'node:fs';
import path from 'node:path';
const variant=process.argv[2]??'baseline',mode='village-verified',freshRoute=false,shrineStaff='fortify';
const outDir=new URL(`./${variant}/`,import.meta.url);fs.mkdirSync(outDir,{recursive:true});
const browser=await chromium.launch({headless:true,args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--remote-debugging-port=5278']});
const context=await browser.newContext({viewport:{width:1280,height:900},deviceScaleFactor:1});
const fixture=JSON.parse(fs.readFileSync(process.env.FE_EARNED_SAVE??new URL('./fixtures/earned-shrine-input.json',import.meta.url)));
if(mode!=='fresh')await context.addInitScript(storage=>{for(const[k,v]of Object.entries(storage))localStorage.setItem(k,v)},fixture);
const page=await context.newPage(),errors=[];page.on('pageerror',e=>{errors.push(e.message);console.log('PAGEERROR',e.message)});
const started=Date.now(),report={mode,variant,provenance:mode==='fresh'?'Fresh new story, native controls, carried progression.':freshRoute?'Own fresh-start route continued from exact earned Results save (FE_EARNED_SAVE); native controls and carried progression.':'Unchanged archived genuine earned stage9 preparation fixture; native loadout selection and controls. Not a newly earned full route.',events:[],errors};
report.provenance='Exact genuine fresh stage1 Results checkpoint restored unchanged; native Continue into Village, identical no-additional-purchases/forges policy, same effect-observed pilot. RNG unseeded; no causal difficulty claim.';
const out=new URL('report.json',outDir),save=()=>fs.writeFileSync(out,JSON.stringify(report,null,2));
async function clickLogical(x,y){const b=await page.locator('canvas').boundingBox();await page.mouse.click(b.x+x*b.width/896,b.y+y*b.height/544);}
async function clickText(scene,label){const p=await page.evaluate(async({scene,label})=>{const{game}=await import(document.querySelector('script[type=module][src*=main]').src);const found=[];function visit(o){if(o.text===label&&o.visible)found.push(o);if(o.list)for(const c of o.list)visit(c);}for(const o of game.scene.getScene(scene).children.list)visit(o);const b=found.at(-1)?.getBounds();if(!b)throw Error('missing '+label);return{x:b.centerX,y:b.centerY};},{scene,label});await clickLogical(p.x,p.y);}
let held=new Set();async function keys(next){const set=new Set(next);for(const k of held)if(!set.has(k))await page.keyboard.up(k);for(const k of set)if(!held.has(k))await page.keyboard.down(k);held=set;}
async function snap(){return page.evaluate(async()=>{const{game}=await import(document.querySelector('script[type=module][src*=main]').src);const s=game.scene.getScene('Arena'),active=game.scene.isActive('Arena');if(!active)return {arena:false,results:game.scene.isActive('Results'),campaign:game.scene.isActive('Campaign'),interface:game.registry.get('interface-state'),result:game.scene.getScene('Results').dataState,campaignData:game.scene.getScene('Campaign').dataState};const hero=s.hero,party=s.party,states=party.map(h=>({hero:h,health:h===hero?s.health:s.partyStates.get(h).health,max:s.partyStates.get(h).progress.stats.hp,level:s.partyStates.get(h).progress.level,xp:s.partyStates.get(h).progress.xp,slot:s.partyStates.get(h).loadout.equippedSlot,equipped:s.partyStates.get(h).loadout.items[s.partyStates.get(h).loadout.equippedSlot].weaponId})),p=s.bodyCenter(s.player),camera=s.cameras.main;const origin=camera.getWorldPoint(0,0),ex=camera.getWorldPoint(1,0),ey=camera.getWorldPoint(0,1),enemies=s.enemies.getChildren().filter(e=>e.active).map(e=>({x:s.bodyCenter(e).x,y:s.bodyCenter(e).y,hp:e.getData('health'),boss:!!e.getData('boss'),visible:camera.worldView.contains(e.x,e.y),key:e.texture.key,weapon:e.getData('weapon'),phase:s.brains.get(e)?.phase,targetPlayer:s.brains.get(e)?.targetUnit===s.player}));return {arena:true,deploying:s.deploying,ended:s.ended,health:s.health,hero,party,states,p,enemies,potions:s.pickups.getChildren().filter(e=>e.active&&e.getData('gold')===undefined&&camera.worldView.contains(e.x,e.y)).map(e=>({x:e.x,y:e.y})),clock:s.battleClock,mission:s.missionIndex,kills:s.kills,camp:s.camp?.getData('health'),phase:s.stage.phase,wave:s.stage.wave,boss:s.boss?.active&&camera.worldView.contains(s.boss.x,s.boss.y)?{x:s.boss.x,y:s.boss.y,hp:s.boss.getData('health'),phase:s.brains.get(s.boss)?.phase}:null,objective:s.map.objective,pending:s.releases.length,gates:s.map.advanceGates,routeReached:s.routeGateReached,rallyReady:s.time.now>=s.rallyReadyAt,width:s.width,height:s.height,guard:{...s.guard},lastAttack:s.lastAttack,sceneTime:s.time.now,attackDelay:s.attackDelay(),velocity:{x:s.player.body.velocity.x,y:s.player.body.velocity.y},profile:s.profile(),ready:s.time.now-s.lastAttack>=s.attackDelay(),camera:{origin,ex:{x:ex.x-origin.x,y:ex.y-origin.y},ey:{x:ey.x-origin.x,y:ey.y-origin.y}},heroPositions:party.map(h=>{const u=h===hero?s.player:s.allies.getChildren().find(a=>a.getData('companionHero')===h);return {hero:h,x:u?.x,y:u?.y,health:h===hero?s.health:s.partyStates.get(h).health};})};});}
async function inputValue(metric){return page.evaluate(async metric=>{const{game}=await import(document.querySelector('script[type=module][src*=main]').src);const s=game.scene.getScene('Arena');if(metric==='shopHero'){const c=game.scene.getScene('Campaign');return {active:game.scene.isActive('Campaign'),value:c.dataState?.party[c.heroIndex]}}return {active:game.scene.isActive('Arena'),ended:s.ended,value:metric==='attack'?s.lastAttack:metric==='rally'?s.rallyReadyAt:metric==='hero'?s.hero:s.profile().id,guard:s.guard?.active,clock:s.battleClock}},metric)}
async function verifiedInput(key,metric,self=false){
 if(metric==='attack')await keys([...held].filter(key=>key!=='Control'));
 const before=await inputValue(metric);let after=before,accepted=false;
 if(!before.active||before.ended)return false;
 try{
  if(self)await page.keyboard.down('Shift');
  await page.keyboard.down(key);
  const deadline=Date.now()+700;
  do{await page.waitForTimeout(20);after=await inputValue(metric);accepted=after.value!==before.value;if(accepted||!after.active||after.ended)break;}while(Date.now()<deadline);
 }finally{await page.keyboard.up(key).catch(()=>{});if(self)await page.keyboard.up('Shift').catch(()=>{});}
 report.events.push({kind:'verified-native-input',key:self?'Shift+'+key:key,metric,accepted,before:before.value,after:after.value,guard:after.guard,clock:after.clock});
 return accepted;
}
async function moveTowards(st,target){const way=await page.evaluate(async target=>{const{game}=await import(document.querySelector('script[type=module][src*=main]').src);const{NavigationField}=await import(String('/src/game/systems/navigation.ts'));const s=game.scene.getScene('Arena');if(!s.player?.body)return target;if(s.hero==='sumia')return target;const field=new NavigationField(s.width,s.height,s.terrain);field.setTarget(target);let w=field.canTravel(s.bodyCenter(s.player),target)?target:field.nextWaypoint(s.bodyCenter(s.player));if(!w)w=field.recoveryPoint(s.bodyCenter(s.player));if(!w)return null;return {...w,navigating:!field.canTravel(s.bodyCenter(s.player),target)};},target);if(!way)return [];const dx=way.x-st.p.x,dy=way.y-st.p.y;return [...(Math.abs(dx)>(way.navigating?2:12)?[dx>0?'d':'a']:[]),...(Math.abs(dy)>(way.navigating?2:12)?[dy>0?'s':'w']:[])];}
async function aim(st,target){const {origin,ex,ey}=st.camera,dx=target.x-origin.x,dy=target.y-origin.y,det=ex.x*ey.y-ex.y*ey.x,x=(dx*ey.y-dy*ey.x)/det,y=(dy*ex.x-dx*ex.y)/det,b=await page.locator('canvas').boundingBox();await page.mouse.move(b.x+Math.max(8,Math.min(888,x))*b.width/896,b.y+Math.max(44,Math.min(535,y))*b.height/544);}
async function switchHero(st,hero){await keys([]);for(let n=0;n<8;n++){const now=await snap();if(!now.arena||now.ended||now.hero===hero||!now.states.find(x=>x.hero===hero&&x.health>0))return;await verifiedInput('e','hero');await page.waitForTimeout(50);}}
async function shopHero(hero){for(let n=0;n<5;n++){const selected=await page.evaluate(async()=>{const{game}=await import(document.querySelector('script[type=module][src*=main]').src);const a=game.scene.getScene('Campaign');return a.dataState.party[a.heroIndex];});if(selected===hero)return;await verifiedInput('e','shopHero');await page.waitForTimeout(50);}}
async function shopRows(){return page.evaluate(async()=>{const{game}=await import(document.querySelector('script[type=module][src*=main]').src);return game.scene.getScene('Campaign').rows.map(r=>r.text)})}
async function shopBuy(hero,name){await shopHero(hero);let purchased=false;for(let n=0;n<12;n++){const rows=await shopRows();if(rows.includes(name)){await clickText('Campaign',name);await page.waitForTimeout(120);let modal=await shopRows();if(modal.includes('Replace')){await clickText('Campaign','Replace');await page.waitForTimeout(120);modal=await shopRows()}if(modal.includes('Equip now'))await clickText('Campaign','Equip now');else if(modal.includes('Continue'))await clickText('Campaign','Continue');purchased=true;break;}const more=rows.find(t=>t.startsWith('More weapons'));if(!more)break;await clickText('Campaign',more);await page.waitForTimeout(90)}const data=(await snap()).campaignData;purchased=!!data?.members.find(member=>member.hero===hero)?.loadout.items.some(item=>item.weaponId===name.toLowerCase().replaceAll(' ','-'));report.events.push({kind:'native armory choice',hero,name,purchased,wall:Date.now()-started,data});save();}
async function shopForge(hero,slot,count){await shopHero(hero);for(let i=0;i<count;i++){await clickLogical(300,244+slot*34);await page.waitForTimeout(100);const rows=await shopRows(),forge=rows.find(x=>x.startsWith('Forge · '));if(forge){const disabled=await page.evaluate(async label=>{const{game}=await import(document.querySelector('script[type=module][src*=main]').src);return game.scene.getScene('Campaign').rows.find(r=>r.text===label)?.getData('unaffordable')},forge);await clickText('Campaign',disabled?'Back':forge);await page.waitForTimeout(100)}}report.events.push({kind:'native forge choice',hero,slot,count,wall:Date.now()-started,data:(await snap()).campaignData});save();}

async function equip(hero,weapon){await switchHero(await snap(),hero);for(let i=0;i<4;i++){const st=await snap();if(st.profile.id===weapon)return;await verifiedInput('f','weapon');await page.waitForTimeout(30)}throw Error('Cannot equip '+hero+' '+weapon)}
async function pauseAndCapture(name){await keys([]);await page.keyboard.press('p');await page.screenshot({path:new URL(name+'.png',outDir).pathname});await page.keyboard.press('p')}
let lastMission=-1,lastLog=0,retries=0;
try{
await page.goto(variant==='baseline'?'http://127.0.0.1:5178/':'http://127.0.0.1:5179/');await page.waitForFunction(()=>!document.querySelector('#start').disabled);
await page.locator('#game').focus();
if(mode==='fresh'){
 await page.keyboard.press('Enter');for(const h of ['frederick','virion','lissa']){const p=await page.evaluate(async h=>{const{game}=await import(document.querySelector('script[type=module][src*=main]').src);return game.registry.get('character-card-centers')[h]},h);await clickLogical(p.x,p.y);await page.waitForTimeout(80)}await clickText('Interface','Begin Story');
}else {const label=await page.evaluate(async()=>{const{game}=await import(document.querySelector('script[type=module][src*=main]').src);return game.scene.getScene('Interface').resumeLabel.text});await clickText('Interface',label);}
for(;Date.now()-started<10*60*1000;){
 let st=await snap();if(fs.existsSync('/tmp/fe-campaign-stop-native')){await keys([]);if(st.arena&&!st.ended&&!st.deploying)await page.keyboard.press('p');report.stopped='Explicit pilot stop request; native pause before snapshot';break;}if(errors.length)throw Error(errors.at(-1));
 if(!st.arena){
  await keys([]);
  if(st.results){report.events.push({kind:st.result.result.missionIndex===0?'restored-result':'victory',wall:Date.now()-started,result:st.result});save();await page.screenshot({path:new URL(`stage-${st.result.result.missionIndex+1}-victory.png`,outDir).pathname});fs.writeFileSync(new URL(`stage-${st.result.result.missionIndex+1}-earned-checkpoint.json`,outDir),JSON.stringify(await page.evaluate(()=>({...localStorage})),null,2));if(st.result.result.missionIndex===1){report.villageComplete=true;break;}await page.keyboard.press('Enter');await page.waitForTimeout(300);continue;}
  if(st.campaign){if(st.campaignData.complete){report.complete=true;report.events.push({kind:'campaign-complete',data:st.campaignData});break;}const phase=await page.evaluate(async()=>{const{game}=await import(document.querySelector('script[type=module][src*=main]').src);return game.scene.getScene('Campaign').phase});if(phase==='dialogue'){await page.keyboard.press('Enter');await page.waitForTimeout(120);continue;}
   report.events.push({kind:'preparation',data:st.campaignData});save();
   if(freshRoute){
    const ix=st.campaignData.missionIndex;
    if(ix===5)await shopBuy('lissa','Physic');
    if(ix===7){await shopBuy('frederick','Hammer');await shopBuy('virion','Silver Bow')}
    if(ix===8)await shopBuy('lissa','Fortify');
    for(const hero of ['chrom','virion','frederick','lissa']){const d=(await snap()).campaignData,m=d.members.find(x=>x.hero===hero);if(d.gold>=100&&(m.loadout.items[0].forge??0)<3)await shopForge(hero,0,1)}
   }
   await clickText('Campaign','Deploy →');await page.waitForTimeout(200);continue;
  }
  throw Error('Unexpected menu '+JSON.stringify(st));
 }
 if(st.ended){await keys([]);report.events.push({kind:'defeat',wall:Date.now()-started,state:st});save();await page.screenshot({path:new URL(`defeat-${st.mission}-${retries}.png`,outDir).pathname});break;}
 if(st.deploying){lastMission=st.mission;await clickText('Interface','Auto-place');
  await page.evaluate(async()=>{const{game}=await import(document.querySelector('script[type=module][src*=main]').src),s=game.scene.getScene('Arena');window.__villageTrace=[];let prior='';game.events.on('poststep',()=>{if(s.missionIndex!==1||s.deploying)return;try{const value={clock:s.battleClock,phase:s.stage.phase,wave:s.stage.wave,pending:s.releases.length,enemies:s.enemies.getChildren().filter(x=>x.active).length,kills:s.kills,camp:s.camp?.getData('health'),ended:s.ended},signature=JSON.stringify({...value,clock:undefined});if(signature!==prior){window.__villageTrace.push(value);prior=signature;}}catch(error){window.__villageTraceError=String(error);}});});
  await clickText('Interface','Begin battle');await page.waitForTimeout(180);if(await page.evaluate(async()=>{const{game}=await import(document.querySelector('script[type=module][src*=main]').src);return game.registry.get('first-time-guide-open')})){await clickText('Interface','Skip & begin').catch(async()=>{for(let i=0;i<8;i++){await page.keyboard.press('Enter');await page.waitForTimeout(50)}})}
  if(st.mission>=8&&(mode==='shrine-fortify'||freshRoute))await equip('lissa',shrineStaff);
  if(st.mission>=7){const now=await snap();if(now.states.find(x=>x.hero==='frederick')?.equipped==='hammer'){} }
  await switchHero(await snap(),'chrom');report.events.push({kind:'battle-start',state:await snap()});save();continue;
 }
 if(Date.now()-lastLog>2000){lastLog=Date.now();const sample={kind:'sample',wall:Date.now()-started,...st};report.events.push(sample);save();console.log(JSON.stringify({mission:st.mission,clock:Math.round(st.clock/1000),wave:st.wave,phase:st.phase,kills:st.kills,enemies:st.enemies.length,pending:st.pending,hero:st.hero,hp:st.states.map(x=>[x.hero,Math.round(x.health)]),boss:st.boss?.hp,p:st.p}));}
 const living=st.states.filter(x=>x.health>0),chrom=living.find(x=>x.hero==='chrom');
 const fighter=(mode==='shrine-healercontrol'?living.find(x=>x.hero==='lissa'):undefined)??chrom??living.find(x=>x.hero==='frederick')??living.find(x=>x.hero==='virion')??living[0];
 if(st.hero!==fighter.hero){await switchHero(st,fighter.hero);continue;}
 const visible=st.enemies.filter(x=>x.visible),nearest=visible.sort((a,b)=>Math.hypot(a.x-st.p.x,a.y-st.p.y)-Math.hypot(b.x-st.p.x,b.y-st.p.y))[0];
 const threat=visible.find(e=>(!mode.includes('verified')&& !/retry[23]/.test(mode)||e.weapon!=='bow')&&e.phase==='windup'&&e.targetPlayer&&Math.hypot(e.x-st.p.x,e.y-st.p.y)<(e.weapon==='tome'?240:180));
 if(st.rallyReady&&visible.length>1)await verifiedInput('r','rally');
 const potion=st.potions?.sort((a,b)=>Math.hypot(a.x-st.p.x,a.y-st.p.y)-Math.hypot(b.x-st.p.x,b.y-st.p.y))[0];
 if(potion&&st.health<fighter.max*.60&&Math.hypot(potion.x-st.p.x,potion.y-st.p.y)<300){await keys(await moveTowards(st,potion));await page.waitForTimeout(120);continue;}
 if(st.profile.weapon==='staff'){
  const center={x:544,y:mode==='shrine-low'?680:432};await keys(Math.hypot(st.p.x-center.x,st.p.y-center.y)>80?await moveTowards(st,center):[]);if(st.ready)await verifiedInput('Space','attack',st.health<fighter.max*.7);await page.waitForTimeout(120);continue;
 }
 if(mode.includes('retry')&&st.objective.kind==='advance'&&st.pending===0&&!st.routeReached){
  const gate=st.gates?.[Math.min(st.gates.length-1,Math.max(0,st.wave-1))]??st.objective;
  if(nearest){await aim(st,nearest);if(st.ready&&Math.hypot(nearest.x-st.p.x,nearest.y-st.p.y)<=st.profile.range)await verifiedInput('Space','attack')}
  await keys(await moveTowards(st,gate));await page.waitForTimeout(120);continue;
 }
 if(threat&&threat.weapon!=='tome'){await aim(st,threat);await keys(['Control']);await page.waitForTimeout(90);continue;}
 let enemy=st.boss??nearest;
 if(enemy){
  await aim(st,enemy);const distance=Math.hypot(enemy.x-st.p.x,enemy.y-st.p.y),ranged=st.profile.weapon==='bow'||st.profile.weapon==='tome';
  if(st.ready&&distance<=st.profile.range&&(st.profile.minRange??0)<=distance)await verifiedInput('Space','attack');
  if((enemy.phase==='windup'&&(enemy===st.boss||enemy.weapon==='tome'))||ranged&&distance<115){
   const dx=st.p.x-enemy.x,dy=st.p.y-enemy.y,m=Math.max(1,Math.hypot(dx,dy));const side={x:Math.max(48,Math.min(st.width-48,st.p.x-dy/m*120)),y:Math.max(48,Math.min(st.height-48,st.p.y+dx/m*120))};await keys(await moveTowards(st,side));
  }else{
   // Grouped shrine pilot meets attacks in the open deployment courtyard, rather than chasing a lone distant mage.
   const grouped=st.mission===8&&st.phase!=='boss';const center={x:544,y:mode==='shrine-low'?680:432};
   const target=grouped&&Math.hypot(st.p.x-center.x,st.p.y-center.y)>145?center:enemy;
   await keys(distance>(ranged?Math.min(st.profile.range*.8,260):st.profile.range*.8)||grouped&&target===center?await moveTowards(st,target):[]);
  }
 }else{
  const goal=st.objective.kind==='advance'&&st.gates&&!st.routeReached?(st.gates[Math.min(st.gates.length-1,Math.max(0,st.wave-1))]??st.objective):st.mission>=8&&st.phase!=='boss'?{x:544,y:mode==='shrine-low'?680:432}:st.objective;
  await keys(await moveTowards(st,goal));
 }
 await page.waitForTimeout(120);
}
}catch(e){report.failure=String(e);console.error(e)}finally{await keys([]).catch(()=>{});report.final=await snap().catch(()=>null);report.waveTrace=await page.evaluate(()=>window.__villageTrace??[]).catch(()=>[]);report.waveTraceError=await page.evaluate(()=>window.__villageTraceError).catch(()=>undefined);report.checkpoints=await page.evaluate(()=>({...localStorage})).catch(()=>null);report.elapsedMs=Date.now()-started;save();await page.screenshot({path:new URL('final.png',outDir).pathname}).catch(()=>{});await browser.close();console.log(JSON.stringify({mode,complete:report.complete,failure:report.failure,elapsed:report.elapsedMs,final:report.final}));}
