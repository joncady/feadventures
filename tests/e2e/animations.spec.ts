import {test,expect} from '@playwright/test';
test('legacy hero has exact directional frames and melee action is not overwritten by idle',async({page})=>{
 await page.goto('/?battle=legacy');await page.getByRole('button',{name:'Begin battle'}).press('Enter');
 await page.evaluate(async()=>{const entry='/src/main.ts';const{game}=await import(entry);const s=game.scene.getScene('Arena');s.allies.clear(true,true);s.enemies.clear(true,true);s.time.removeAllEvents();s.spawning=1;});
 await page.locator('#game').focus();await page.keyboard.down('s');await page.keyboard.down('d');
 await expect.poll(()=>page.evaluate(async()=>{const entry='/src/main.ts';const{game}=await import(entry);const p=game.scene.getScene('Arena').player;return {key:p.anims.currentAnim.key,row:Math.floor(Number(p.frame.name)/4),width:p.frame.width,height:p.frame.height,flip:p.flipX};})).toEqual({key:'chrom-walk-down-right',row:6,width:50,height:50,flip:false});
 await page.keyboard.up('s');await page.keyboard.up('d');
 const action=await page.evaluate(async()=>{const entry='/src/main.ts';const{game}=await import(entry);const s=game.scene.getScene('Arena');s.scene.pause();s.attack();const before=s.player.anims.currentAnim.key;s.update(s.time.now+100);const during=s.player.anims.currentAnim.key;s.update(s.time.now+250);return {before,during,after:s.player.anims.currentAnim.key};});
 expect(action).toEqual({before:'chrom-action',during:'chrom-action',after:'chrom-idle'});
});

test('all playable diagonal animations retain their authored frame rows', async ({page}) => {
 await page.goto('/');
 await expect(page.locator('#start')).toBeEnabled();
 const roster=await page.evaluate(async()=>{
  const entry=document.querySelector<HTMLScriptElement>('script[type="module"][src*="/src/main.ts"]')!.src;
  const {game}=await import(entry);
  const {HEROES}=await import(String('/src/game/data/config.ts'));
  return HEROES.map((hero:string)=>({hero,frames:Object.fromEntries(
   ['down-left','down-right','up-right','up-left'].map(direction=>[
    direction, game.anims.get(`${hero}-walk-${direction}`).frames.map((frame:any)=>Number(frame.textureFrame)),
   ]),
  )}));
 });
 expect(roster).toHaveLength(17);
 for(const {hero,frames} of roster)expect(frames,hero).toEqual({
  'down-left':hero==='chrom'?[28,29,30,31]:[24,25,26,27],
  'down-right':hero==='chrom'?[24,25,26,27]:[28,29,30,31],
  'up-right':[32,33,34,35], 'up-left':[36,37,38,39],
 });
});
