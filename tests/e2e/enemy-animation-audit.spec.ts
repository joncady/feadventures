import {test,expect} from '@playwright/test';
test('every enemy walks without mirrored diagonals and holds correctly oriented actions',async({page})=>{
 await page.goto('/?battle=legacy');await page.getByRole('button',{name:'Begin battle'}).press('Enter');
 const records=await page.evaluate(async()=>{
  const entry='/src/main.ts';const{game}=await import(entry);const cfg='/src/game/data/config.ts';const{ENEMY_TYPES}=await import(cfg);
  const s=game.scene.getScene('Arena');s.scene.pause();s.allies.clear(true,true);s.enemies.clear(true,true);s.time.removeAllEvents();s.spawning=1;const result=[];
  for(const def of ENEMY_TYPES){
   const e=s.enemies.create(160,300,def.key);e.setSize(28,28).setOffset(11,15);e.body.updateFromGameObject();e.setData({health:100,speed:80,damage:0});
   s.player.body.reset(500,390);s.player.body.updateFromGameObject();s.navigation.setTarget(s.bodyCenter(s.player));s.brains=new WeakMap();s.updateEnemy(e,1000);
   const v=e.body.velocity;const length=Math.hypot(v.x,v.y);const horizontal=v.x/length>.3?'right':v.x/length<-.3?'left':'';const vertical=v.y/length>.3?'down':v.y/length<-.3?'up':'';const name=vertical&&horizontal?`${vertical}-${horizontal}`:horizontal||vertical;
   const moving=Math.hypot(v.x,v.y)>1;
   const movement={key:e.anims.currentAnim?.key,row:Math.floor(Number(e.frame.name)/4),flip:e.flipX,direction:name,moving};
   const actions=[];
   for(const sign of [-1,1]){
    const distance=def.weapon==='bow'?160:def.weapon==='tome'?120:40;
    e.body.reset(300,230);e.body.updateFromGameObject();s.player.body.reset(300+sign*distance,230);s.player.body.updateFromGameObject();s.navigation.setTarget(s.bodyCenter(s.player));s.brains=new WeakMap();
    s.updateEnemy(e,1000);s.updateEnemy(e,1250);s.updateEnemy(e,1300);actions.push({key:e.anims.currentAnim.key,flip:e.flipX,sign});
   }
   const rows:Record<string,number[]>={};for(const direction of ['left','right','down','up','down-left','down-right','up-right','up-left']){const animation=s.anims.get(`${def.key}-walk-${direction}`);rows[direction]=animation.frames.map((f:any)=>Math.floor(Number(f.textureFrame)/4));}
   result.push({type:def.key,movement,actions,rows});e.destroy();
  }
  return result;
 });
 const rows:Record<string,number>={'left':2,'right':3,'down':4,'up':5,'down-left':6,'down-right':7,'up-right':8,'up-left':9};
 expect(records).toHaveLength(7);
 for(const r of records){
  expect(r.movement.moving).toBe(true);expect(r.movement.flip).toBe(false);
  expect(r.movement.key).toBe(`${r.type}-walk-${r.movement.direction}`);
  expect(r.movement.row).toBe(rows[r.movement.direction]);
  for(const [name,row] of Object.entries(rows))expect(r.rows[name]).toEqual([row,row,row,row]);
  for(const action of r.actions){expect(action.key).toBe(`${r.type}-action`);expect(action.flip).toBe(r.type==='archer'?action.sign<0:action.sign>0);}
 }
});

test('enemy downhill facing follows applied motion during a steering reversal', async ({page})=>{
 await page.goto('/?battle=legacy');
 await page.getByRole('button',{name:'Begin battle'}).press('Enter');
 const poses=await page.evaluate(async()=>{
  const entry=document.querySelector<HTMLScriptElement>('script[type="module"][src*="/src/main.ts"]')!.src;
  const {game}=await import(entry);
  const arena=game.scene.getScene('Arena');
  game.scene.pause('Arena');
  arena.enemies.clear(true,true);
  const enemy=arena.createHostile(180,220,'soldier');
  const body=enemy.body;

  return [-1,1].map(sign=>{
   arena.placeSwappedBody(enemy,{x:180,y:220});
   body.setVelocity(sign*60,60);
   body.update(1/60);
   body.postUpdate();

   // Steering is already planning the opposite turn while Arcade has just
   // applied the previous velocity to this frame's visible position.
   const planned=sign===1?'down-left':'down-right';
   enemy.anims.play(`soldier-walk-${planned}`);
   arena.physics.world.emit('worldstep',1/60);
   arena.events.emit('postupdate');
   return {animation:enemy.anims.currentAnim.key,frame:Number(enemy.frame.name),flipped:enemy.flipX};
  });
 });
 expect(poses).toEqual([
  {animation:'soldier-walk-down-left',frame:24,flipped:false},
  {animation:'soldier-walk-down-right',frame:28,flipped:false},
 ]);
});

test('Aversa has a complete sprite and a grounded shadow in every atlas frame',async({page})=>{
 await page.goto('/');
 await expect(page.locator('#start')).toBeEnabled();
 const frames=await page.evaluate(async()=>{
  const entry=document.querySelector<HTMLScriptElement>('script[type="module"][src*="/src/main.ts"]')!.src;
  const {game}=await import(entry);
  const texture=game.textures.get('aversa');
  const image=texture.getSourceImage();
  const canvas=document.createElement('canvas');
  canvas.width=image.width;
  canvas.height=image.height;
  const context=canvas.getContext('2d')!;
  context.drawImage(image,0,0);
  return texture.getFrameNames().map((name:string)=>{
   const {cutX,cutY,cutWidth,cutHeight}=texture.get(name);
   const pixels=context.getImageData(cutX,cutY,cutWidth,cutHeight).data;
   const shadowPixels=Array<number>(cutHeight).fill(0);
   let spriteAtTop=false;
   for(let i=0;i<pixels.length;i+=4){
    const y=Math.floor(i/4/cutWidth);
    if(y<4&&pixels[i+3]===255)spriteAtTop=true;
    if(pixels[i]===32&&pixels[i+1]===34&&pixels[i+2]===32&&pixels[i+3]===255){
     shadowPixels[y]++;
    }
   }
   // The outline uses the same dark color. Detect the wide shadow band.
   const shadowAtBase=shadowPixels.slice(-9).some(count=>count>=16);
   const strayShadow=shadowPixels.slice(0,-12).some(count=>count>=16);
   return {name,width:cutWidth,height:cutHeight,spriteAtTop,shadowAtBase,strayShadow};
  });
 });
 expect(frames).toHaveLength(40);
 for(const {name,...frame} of frames){
  expect(frame,`Aversa frame ${name}`).toEqual({width:50,height:50,spriteAtTop:true,shadowAtBase:true,strayShadow:false});
 }
});
