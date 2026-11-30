import {test,expect,type Page} from '@playwright/test';
import {newCampaign,buyCampaignItem,equipCampaignItem,upgradeCampaignItem} from '../../src/game/systems/campaign';
import {missionIdAt} from '../../src/game/data/campaign-catalog';

// Each case owns its browser save; individual contracts can be sharded while CI keeps one worker.
test.describe.configure({mode:'parallel'});

// Synthetic preparation fixture for shop transactions only, not natural campaign evidence.
async function prepare(page:Page,options:{gold?:number;forge?:number;replacementReady?:boolean}={}){
 const campaign=newCampaign(['lissa','chrom'],'awakening-ten');campaign.missionIndex=8;campaign.missionId=missionIdAt(8,'awakening-ten');campaign.gold=options.gold??1000;campaign.members[0].loadout.items[0].forge=options.forge??2;
 // The replacement-only fixture is exactly the 520 gold / Fortify +1 / equipped slot2 state
 // produced by the separately verified native purchase/equip/forge contract.
 if(options.replacementReady&&(!buyCampaignItem(campaign,'lissa','fortify')||!equipCampaignItem(campaign,'lissa',2)||!upgradeCampaignItem(campaign,'lissa',2)))throw new Error('Cannot prepare the full-inventory replacement fixture');
 await page.addInitScript(save=>{if(!localStorage.getItem('feadventures.campaign.v1'))localStorage.setItem('feadventures.campaign.v1',JSON.stringify(save));localStorage.setItem('feadventures:first-time-controls:v1',JSON.stringify({status:'completed'}));},{version:2,savedAt:new Date().toISOString(),campaignId:'awakening-ten',missionId:campaign.missionId,campaign});
 await page.goto('/');await resume(page);
}
async function resume(page:Page){
 await expect(page.locator('#start')).toBeEnabled();
 const point=await page.evaluate(async()=>{const entry=document.querySelector<HTMLScriptElement>('script[type="module"][src*="/src/main.ts"]')!.src,{game}=await import(entry);const bounds=game.scene.getScene('Interface').resumeLabel.getBounds(),canvas=game.canvas.getBoundingClientRect();return{x:canvas.left+bounds.centerX*canvas.width/896,y:canvas.top+bounds.centerY*canvas.height/544};});
 await page.mouse.click(point.x,point.y);
 await expect.poll(()=>page.evaluate(async()=>{const entry=document.querySelector<HTMLScriptElement>('script[type="module"][src*="/src/main.ts"]')!.src,{game}=await import(entry);return game.scene.isActive('Campaign');})).toBe(true);
 for(let i=0;i<3;i++)await page.keyboard.press('Enter');
}
async function shopState(page:Page){return page.evaluate(async()=>{const entry=document.querySelector<HTMLScriptElement>('script[type="module"][src*="/src/main.ts"]')!.src,{game}=await import(entry),scene=game.scene.getScene('Campaign'),scale=game.canvas.getBoundingClientRect().width/896;const texts=scene.content.list.filter((o:any)=>o.text).map((o:any)=>o.text);return {rows:scene.rows.map((row:any)=>row.text),texts,member:scene.dataState.members[0],gold:scene.dataState.gold,hero:scene.heroIndex,purchase:scene.purchase,replacement:scene.replacement,modal:scene.rows.map((row:any)=>({label:row.text,height:row.input.hitArea.height*scale})),copy:scene.content.list.filter((o:any)=>o.getData('purchase-copy')||o.getData('equipment-copy')).map((o:any)=>({text:o.text,bottom:o.getBounds().bottom,font:parseFloat(o.style.fontSize)*scale})),saved:JSON.parse(localStorage.getItem('feadventures.campaign.v1')!)};});}
async function activate(page:Page,label:string,touch:boolean){
 const point=await page.evaluate(async(label:string)=>{const entry=document.querySelector<HTMLScriptElement>('script[type="module"][src*="/src/main.ts"]')!.src,{game}=await import(entry),scene=game.scene.getScene('Campaign'),row=scene.rows.find((r:any)=>r.text===label||(label==='Forge'&&r.text.startsWith('Forge ·')));if(!row)throw new Error(`Missing shop action: ${label}`);const bounds=row.getBounds(),canvas=game.canvas.getBoundingClientRect();return{x:canvas.left+bounds.centerX*canvas.width/896,y:canvas.top+bounds.centerY*canvas.height/544};},label);
 if(touch)await page.touchscreen.tap(point.x,point.y);else await page.mouse.click(point.x,point.y);
}

for(const viewport of [{width:1280,height:800},{width:667,height:375},{width:844,height:390}]){
 const touch=viewport.width<1000;
 test.describe(`shop equip ${viewport.width}`,()=>{
  test.use({viewport,hasTouch:touch,isMobile:touch,deviceScaleFactor:touch?2:1});
  test('native purchase choice, owned equip and forge persist through reload',async({page})=>{
   const errors:string[]=[];page.on('pageerror',error=>errors.push(error.message));await prepare(page);
   await activate(page,'Fortify',touch);
   let state=await shopState(page);expect(state.gold).toBe(620);expect(state.member.loadout.equippedSlot).toBe(0);expect(state.copy[0].text).toContain('Heal +2 is still equipped.');
   expect(state.modal.map((r:any)=>r.label)).toEqual(['Keep current','Equip now']);expect(Math.min(...state.modal.map((r:any)=>r.height))).toBeGreaterThanOrEqual(44);
   expect(state.copy[0].font).toBeGreaterThanOrEqual(12);expect(state.copy[0].bottom).toBeLessThan(374);
   await page.keyboard.press('e');expect((await shopState(page)).hero).toBe(0); // Modal owns input; Q/E must not switch recipients.
   await page.keyboard.press('Enter');state=await shopState(page);expect(state.purchase).toBeUndefined();expect(state.saved.campaign.members[0].loadout.equippedSlot).toBe(0);
   expect(state.rows).toContain('Mend');
   expect(state.rows.some((label:string)=>label.startsWith('More weapons'))).toBe(false);
   await activate(page,'Fortify',touch);
   if(touch)await activate(page,'Equip',true);
   else {await page.keyboard.press('ArrowRight');await page.keyboard.press('Enter');}
   state=await shopState(page);expect(state.saved.campaign.members[0].loadout.equippedSlot).toBe(2);expect(state.gold).toBe(620);expect(state.rows).toContain('Fortify  ✓');
   await activate(page,'Forge',touch);state=await shopState(page);expect(state.gold).toBe(520);expect(state.member.loadout.items[2].forge).toBe(1);expect(state.rows).toContain('Fortify +1  ✓');
   await page.reload();await resume(page);state=await shopState(page);expect(state.member.loadout.items[2].weaponId).toBe('fortify');expect(state.member.loadout.items[2].forge).toBe(1);expect(state.member.loadout.equippedSlot).toBe(2);expect(state.purchase).toBeUndefined();
   expect(errors).toEqual([]);
  });
  test('full inventory cancel and replacement preserve the equipped item through deployment',async({page})=>{
   const errors:string[]=[];page.on('pageerror',error=>errors.push(error.message));await prepare(page,{replacementReady:true});
   let state=await shopState(page);expect(state.gold).toBe(520);expect(state.member.loadout.items).toHaveLength(3);expect(state.member.loadout.items[2]).toMatchObject({weaponId:'fortify',forge:1});expect(state.member.loadout.equippedSlot).toBe(2);expect(state.rows).toContain('Fortify +1  ✓');
   await activate(page,'Mend',touch);expect((await shopState(page)).rows).toEqual(['Cancel','Replace']);await activate(page,'Cancel',touch);expect((await shopState(page)).gold).toBe(520);
   await activate(page,'Mend',touch);await activate(page,'Replace',touch);state=await shopState(page);expect(state.gold).toBe(380);expect(state.member.loadout.items).toHaveLength(3);expect(state.member.loadout.items[2].weaponId).toBe('mend');expect(state.member.loadout.equippedSlot).toBe(2);expect(state.copy[0].text).toContain('Lissa has Mend equipped.');await activate(page,'Continue',touch);
   await activate(page,'Deploy →',touch);
   await expect.poll(()=>page.evaluate(async()=>{const entry=document.querySelector<HTMLScriptElement>('script[type="module"][src*="/src/main.ts"]')!.src,{game}=await import(entry);return game.scene.isActive('Arena');})).toBe(true);
   const loadout=await page.evaluate(async()=>{const entry=document.querySelector<HTMLScriptElement>('script[type="module"][src*="/src/main.ts"]')!.src,{game}=await import(entry);return game.scene.getScene('Arena').partyStates.get('lissa').loadout;});expect(loadout.items[loadout.equippedSlot].weaponId).toBe('mend');expect(errors).toEqual([]);
  });
 });
}


test.describe('immediate equip choice',()=>{
 test.use({viewport:{width:667,height:375},hasTouch:true,isMobile:true,deviceScaleFactor:2});
 test('Equip now checkpoints immediately and MAX items remain freely equippable with no gold',async({page})=>{
  await prepare(page,{gold:380,forge:3});await activate(page,'Fortify',true);
  await page.keyboard.press('ArrowRight');await page.keyboard.press('Enter');
  let state=await shopState(page);expect(state.gold).toBe(0);expect(state.saved.campaign.members[0].loadout.equippedSlot).toBe(2);expect(state.rows).toContain('Fortify  ✓');
  await activate(page,'Heal +3',true);
  state=await shopState(page);expect(state.rows).toContain('Equip');expect(state.rows).toContain('Max forge');
  await activate(page,'Equip',true);state=await shopState(page);expect(state.gold).toBe(0);expect(state.member.loadout.equippedSlot).toBe(0);expect(state.member.loadout.items[0].forge).toBe(3);
  await page.keyboard.press('e');state=await shopState(page);expect(state.hero).toBe(1);expect(state.purchase).toBeUndefined();
 });
});

test.describe('compact Preparations actions',()=>{
 test.use({viewport:{width:667,height:375},hasTouch:true,isMobile:true,deviceScaleFactor:2});
 test('core actions reach 44 CSS pixels and remain reachable near their edges after resizing',async({page})=>{
  await prepare(page);
  await activate(page,'Iron Axe',true);
  const actions=()=>page.evaluate(async()=>{
   const entry=document.querySelector<HTMLScriptElement>('script[type="module"][src*="/src/main.ts"]')!.src;
   const {game}=await import(entry);
   const scene=game.scene.getScene('Campaign');
   const canvas=game.canvas.getBoundingClientRect();
   return scene.rows.filter((row:any)=>['Settings','Equip','Change party','Deploy →'].includes(row.text)||row.text.startsWith('Forge ·')).map((row:any)=>{
    const bounds=row.getBounds();
    return {label:row.text,height:row.input.hitArea.height*canvas.height/544,
     width:row.input.hitArea.width*canvas.width/896,x:canvas.left+bounds.centerX*canvas.width/896,
     edge:canvas.top+(bounds.bottom-4)*canvas.height/544};
   }) as {label:string;height:number;width:number;x:number;edge:number}[];
  });
  const fits=async()=>{
   const rows=await actions();
   return rows.length===5&&rows.every(row=>row.height>=44&&row.width>=44);
  };
  await expect.poll(fits).toBe(true);
  await page.setViewportSize({width:844,height:390});
  await expect.poll(fits).toBe(true);
  const settings=(await actions()).find(row=>row.label==='Settings')!;
  await page.touchscreen.tap(settings.x,settings.edge);
  const dialog=page.getByRole('dialog',{name:'Audio settings'});
  await expect(dialog).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  const changeParty=(await actions()).find(row=>row.label==='Change party')!;
  await page.touchscreen.tap(changeParty.x,changeParty.edge);
  await expect.poll(()=>page.evaluate(async()=>{
   const entry=document.querySelector<HTMLScriptElement>('script[type="module"][src*="/src/main.ts"]')!.src;
   const {game}=await import(entry);
   return game.scene.isActive('Interface')&&!game.scene.isActive('Campaign');
  })).toBe(true);
 });
});

test('Escape dismisses the owned shop modal but passes through while Campaign is paused by developer overlay',async({page})=>{
 await prepare(page);await activate(page,'Fortify',false);
 expect((await shopState(page)).purchase).toBeDefined();await page.keyboard.press('Escape');expect((await shopState(page)).purchase).toBeUndefined();
 await activate(page,'Mend',false);const before=(await shopState(page)).replacement;
 await page.keyboard.press('F9');
 const scenes=()=>page.evaluate(async()=>{const entry=document.querySelector<HTMLScriptElement>('script[type="module"][src*="/src/main.ts"]')!.src,{game}=await import(entry);return{dev:game.scene.isActive('Dev'),campaign:game.scene.isActive('Campaign'),paused:game.scene.isPaused('Campaign')};});
 await expect.poll(scenes).toEqual({dev:true,campaign:false,paused:true});
 await page.keyboard.press('ArrowRight');expect((await shopState(page)).replacement).toEqual(before);
 await page.keyboard.press('Escape');await expect.poll(scenes).toEqual({dev:false,campaign:true,paused:false});
 expect((await shopState(page)).replacement).toEqual(before);await page.keyboard.press('Escape');expect((await shopState(page)).replacement).toBeUndefined();
 await page.evaluate(()=>{(window as any).__unhandledShopEscape=0;window.addEventListener('keydown',event=>{if(event.key==='Escape'&&!event.defaultPrevented)(window as any).__unhandledShopEscape++;});});
 await page.keyboard.press('Escape');expect(await page.evaluate(()=>(window as any).__unhandledShopEscape)).toBe(1);
});

test('Preparations opens audio settings without activating the underlying shop', async ({page}) => {
 await prepare(page);
 await activate(page,'Settings',false);
 const settings=page.getByRole('dialog',{name:'Audio settings'});
 await expect(settings).toBeVisible();
 const saved=(await shopState(page)).saved;
 await page.locator('#music-volume').focus();
 await page.keyboard.press('ArrowRight');
 await page.keyboard.press('F9');
 expect(await page.evaluate(async()=>{
  const entry=document.querySelector<HTMLScriptElement>('script[type="module"][src*="/src/main.ts"]')!.src;
  const {game}=await import(entry);
  await new Promise(resolve=>game.events.once('poststep',resolve));
  return game.scene.isActive('Campaign')&&!game.scene.isActive('Dev');
 })).toBe(true);
 await expect(settings).toBeVisible();
 await page.keyboard.press('Escape');
 await expect(settings).toBeHidden();
 expect((await shopState(page)).saved).toEqual(saved);
});
