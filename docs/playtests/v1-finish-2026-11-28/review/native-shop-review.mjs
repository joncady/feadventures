import {chromium,webkit} from '../../../../node_modules/playwright/index.mjs';
import fs from 'node:fs/promises';import assert from 'node:assert/strict';
const original=JSON.parse(await fs.readFile(new URL('../../campaign-balance-1.3.1/mixed/earned-late-campaign-checkpoint.json',import.meta.url),'utf8'));
const reports=[];const shots=[];
for(const [browserName,browserType,width] of [['chromium',chromium,667],['webkit',webkit,844]]){
 const browser=await browserType.launch({headless:true});
 for(const mode of ['archived-equip','free-slot','full-bag']){
  const context=await browser.newContext({viewport:{width,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:2});const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  const storage=structuredClone(original);if(mode!=='archived-equip'){const raw=JSON.parse(storage['feadventures.campaign.v1']);raw.campaign.gold=1000;if(mode==='free-slot')raw.campaign.members.find(m=>m.hero==='lissa').loadout.items.pop();storage['feadventures.campaign.v1']=JSON.stringify(raw);}
  await page.addInitScript(storage=>{if(!localStorage.getItem('feadventures.campaign.v1'))for(const[k,v]of Object.entries(storage))localStorage.setItem(k,v)},storage);
  const evalScene=fn=>page.evaluate(async text=>{const entry=document.querySelector('script[src*="/src/main.ts"]').src,{game}=await import(entry),scene=game.scene.getScene('Campaign');return Function('game','scene','return ('+text+')(game,scene)')(game,scene)},String(fn));
  const state=()=>evalScene((g,s)=>({active:g.scene.isActive('Campaign'),phase:s.phase,hero:s.dataState?.party[s.heroIndex],gold:s.dataState?.gold,purchase:s.purchase,replacement:s.replacement,equipment:s.equipment,rows:s.rows?.map(r=>r.text),lissa:s.dataState?.members.find(m=>m.hero==='lissa')?.loadout}));
  async function click(label){const p=await evalScene((g,s)=>s.rows.map(r=>({label:r.text,x:r.getBounds().centerX,y:r.getBounds().centerY})));const point=p.find(p=>p.label===label);assert(point,'missing '+label+' '+JSON.stringify(p));const box=await page.locator('canvas').boundingBox();await page.touchscreen.tap(box.x+point.x*box.width/896,box.y+point.y*box.height/544);await page.waitForTimeout(90);}
  async function resume(){await page.goto((process.env.FE_REVIEW_URL??'http://127.0.0.1:5176'));await page.waitForFunction(()=>!document.querySelector('#start').disabled);const point=await page.evaluate(async()=>{const entry=document.querySelector('script[src*="/src/main.ts"]').src,{game}=await import(entry);const r=game.scene.getScene('Interface').resumeLabel.getBounds();return{x:r.centerX,y:r.centerY}}),box=await page.locator('canvas').boundingBox();await page.touchscreen.tap(box.x+point.x*box.width/896,box.y+point.y*box.height/544);for(let i=0;i<10;i++){await page.waitForTimeout(80);const st=await state();if(st.active&&st.phase==='shop')break;await page.keyboard.press('Enter')}await page.keyboard.press('q');await page.waitForTimeout(100);assert.equal((await state()).hero,'lissa');}
  await resume();const initial=await state();
  if(mode==='archived-equip'){
   const row=(await state()).rows[0];await click(row);await click('Prev');assert.equal((await state()).equipment.slot,2);await click('Equip');assert.equal((await state()).lissa.equippedSlot,2);assert.equal((await state()).gold,75);
   const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('feadventures.campaign.v1')).campaign);assert.equal(saved.members.find(m=>m.hero==='lissa').loadout.equippedSlot,2);
   await page.reload();await page.waitForFunction(()=>!document.querySelector('#start').disabled);await resume();assert.equal((await state()).lissa.equippedSlot,2);
   await click((await state()).rows[0]);const geometry=await evalScene((g,s)=>{const scale=g.canvas.getBoundingClientRect().width/896,copy=s.content.list.find(o=>o.getData('equipment-copy')),frame=s.content.list.find(o=>o.getData('equipment-frame'));return{font:parseFloat(copy.style.fontSize)*scale,copyBottom:copy.getBounds().bottom,frameBottom:frame.getBounds().bottom,buttons:s.rows.map(r=>({label:r.text,h:r.input.hitArea.height*scale,w:r.input.hitArea.width*scale,y:r.y,bottom:r.getBounds().bottom}))}});assert(geometry.font>=12);assert(geometry.buttons.every(b=>b.h>=44&&b.w>=44&&b.bottom<=geometry.frameBottom));assert(geometry.buttons.every(b=>geometry.copyBottom<b.y));await click('Back');
   await click('Deploy →');await page.waitForTimeout(100);const arena=await evalScene(g=>{const a=g.scene.getScene('Arena');return{deploying:a.deploying,lissa:a.partyStates.get('lissa').loadout,treasury:a.treasuryGold}});assert.equal(arena.lissa.equippedSlot,2);assert.equal(arena.treasury,75);reports.push({browserName,width,mode,provenance:'Unmodified archived earned stage9 prep, native equip selection only; not a natural balance trial.',initial,geometry,arena,errors});
  }else{
   const desired=mode==='free-slot'?'Fortify':'Mend';for(let i=0;i<10;i++){const st=await state();if(st.rows.includes(desired)){await click(desired);break;}const more=st.rows.find(r=>r.startsWith('More weapons'));assert(more,'missing offer '+desired);await click(more)}
   if(mode==='full-bag'){
    assert((await state()).replacement);const before=await state();await click('Cancel');assert.equal((await state()).gold,1000);assert.deepEqual((await state()).lissa,initial.lissa);await click(desired);await click('Replace');assert.equal((await state()).gold,860);assert.equal((await state()).lissa.items[0].weaponId,'mend');assert.equal((await state()).lissa.equippedSlot,0);await click('Continue');
   }else{
    assert.equal((await state()).gold,620);assert.equal((await state()).lissa.equippedSlot,0);assert((await state()).purchase);const before=await state();await click('Keep current');assert.equal((await state()).lissa.equippedSlot,0);await click((await state()).rows[0]);await click('Prev');await click('Equip');assert.equal((await state()).lissa.equippedSlot,2);assert.equal((await state()).gold,620);
   }
   reports.push({browserName,width,mode,provenance:'Functional fixture derived from archived prep with1000G and (free-slot only) Fortify removed. Synthetic shop validation only, never natural campaign evidence.',initial,final:await state(),errors});
  }
  assert.deepEqual(errors,[]);shots.push({name:`${browserName}-${mode}`,data:await page.screenshot()});await context.close();console.log('PASS',browserName,width,mode);
 }
 await browser.close();
}
await fs.mkdir('/tmp/fe-independent-shop',{recursive:true});for(const shot of shots)await fs.writeFile(`/tmp/fe-independent-shop/${shot.name}.png`,shot.data);await fs.writeFile('/tmp/fe-independent-shop/report.json',JSON.stringify(reports,null,2));
