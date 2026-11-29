import { waitForAsyncReady } from './async-readiness';
import {test,expect,type Page} from '@playwright/test';
async function clickCanvas(page:Page,x:number,y:number){const b=(await page.locator('#game canvas').boundingBox())!;await page.mouse.click(b.x+x*b.width/896,b.y+y*b.height/544);}
test('narrow road deploys every selected hero using actual native clicks and Space without HUD interception',async({page})=>{
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('/');await page.waitForFunction(()=>!(document.querySelector('#start') as HTMLButtonElement).disabled);await expect.poll(()=>page.evaluate(async()=>{const entry='/src/main.ts';const{game}=await import(entry);return !!game.registry.get('character-card-centers');})).toBe(true);await clickCanvas(page,78,154);for(const hero of ['frederick','lissa','miriel']){const p=await page.evaluate(async hero=>{const entry='/src/main.ts';const{game}=await import(entry);return game.registry.get('character-card-centers')[hero];},hero);await clickCanvas(page,p.x,p.y);}await clickCanvas(page,791,458);for(let n=0;n<3;n++)await page.keyboard.press('Space',{delay:100});
 const deploy=await page.evaluate(async()=>{
  const {game}=await import(String('/src/main.ts'));
  const row=game.scene.getScene('Campaign').rows.find((choice:any)=>choice.text==='Deploy →');
  if(!row)throw new Error('Preparations Deploy button is missing');
  const bounds=row.getBounds();
  return {x:bounds.centerX,y:bounds.centerY};
 });
 await clickCanvas(page,deploy.x,deploy.y);
 await waitForAsyncReady(page, async()=>{const entry='/src/main.ts';const{game}=await import(entry);return game.scene.getScene('Arena')?.deploying;});
 const initial=await page.evaluate(async()=>{const entry='/src/main.ts';const{game}=await import(entry);const a=game.scene.getScene('Arena');return{party:a.party,npcs:a.allies.getChildren().filter((u:any)=>!u.getData('companionHero')).length,cursor:a.deploymentCursor};});expect(initial.party).toEqual(['chrom','frederick','lissa','miriel']);expect(initial.npcs).toBe(0);expect(initial.cursor.y%64).toBe(32);
 for(const world of [{x:96,y:224},{x:160,y:224},{x:224,y:288}]){
  const screen=await page.evaluate(async p=>{const entry='/src/main.ts';const{game}=await import(entry);const c=game.scene.getScene('Arena').cameras.main;const s=c.matrix.transformPoint(p.x-c.scrollX,p.y-c.scrollY);const round=c.getWorldPoint(s.x,s.y);return{x:s.x,y:s.y,round:{x:round.x,y:round.y}};},world);expect(screen.round.x).toBeCloseTo(world.x);expect(screen.round.y).toBeCloseTo(world.y);await clickCanvas(page,screen.x,screen.y);
 }
 const placed=await page.evaluate(async()=>{const entry='/src/main.ts';const{game}=await import(entry);const a=game.scene.getScene('Arena');return {deployment:a.deployment,selected:a.selectedDeployment,cursor:a.deploymentCursor};});expect(placed.deployment).toMatchObject({chrom:{x:96,y:224},frederick:{x:160,y:224},lissa:{x:224,y:288}});expect(placed.selected).toBe('miriel');expect(placed.cursor.y%64).toBe(32);
 await page.keyboard.press('Space',{delay:100});await expect.poll(()=>page.evaluate(async()=>{const entry='/src/main.ts';const{game}=await import(entry);return Object.keys(game.scene.getScene('Arena').deployment).length;})).toBe(4);await page.keyboard.press('r',{delay:100});await expect.poll(()=>page.evaluate(async()=>{const entry='/src/main.ts';const{game}=await import(entry);return game.scene.getScene('Arena').deploying;})).toBe(false);expect(errors).toEqual([]);
});
