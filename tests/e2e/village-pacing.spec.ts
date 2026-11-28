import {test,expect} from '@playwright/test';
// A clock-bound regression fixture, separate from native-input balance evidence.
test('Village Watch waits for scheduled releases but retains its timed hold-wave straggler contract',async({page})=>{
 test.setTimeout(60000);await page.goto('/');await expect(page.locator('#start')).toBeEnabled({timeout:30000});
 await page.evaluate(async()=>{const entry=(document.querySelector('script[src*="/src/main.ts"]') as HTMLScriptElement).src;const{game}=await import(entry);game.scene.start('Arena',{hero:'chrom',companions:['frederick','lissa','ricken'],tactical:true,missionIndex:1,campaignId:'awakening-ten'});});
 await expect.poll(()=>page.evaluate(async()=>{const entry=(document.querySelector('script[src*="/src/main.ts"]') as HTMLScriptElement).src;const{game}=await import(entry);return !!game.scene.getScene('Arena').player?.active;})).toBe(true);
 const proof=await page.evaluate(async()=>{
  const entry=(document.querySelector('script[src*="/src/main.ts"]') as HTMLScriptElement).src;const{game}=await import(entry);const a:any=game.scene.getScene('Arena');a.autoPlaceDeployment();const launched=a.launchBattle();game.scene.pause('Arena');
  const enemy=a.createHostile(a.map.objective.x+100,a.map.objective.y,'soldier');
  const outcome:{victory?:boolean}={};game.events.once('game-over',(result:any)=>{outcome.victory=result.victory;});
  a.stage.start(0);a.releases=[];a.updateStage(5000);const firstBudget=a.releases.length;
  for(const release of a.releases)release.at=Infinity;
  const firstQueue=a.releases;a.releases=[];a.updateStage(64999);const beforeMinimum=a.stage.phase;a.releases=firstQueue;
  a.updateStage(65000);const pendingFirst={phase:a.stage.phase,pending:a.releases.length,ended:a.ended};
  a.releases=[];a.updateStage(65000);const rest={phase:a.stage.phase,deadline:a.stage.deadline,straggler:enemy.active};
  a.updateStage(rest.deadline-1);const beforeNext=a.stage.phase;a.updateStage(rest.deadline);const secondBudget=a.releases.length;
  for(const release of a.releases)release.at=Infinity;
  const finalAt=a.stage.waveStarted+a.stage.settings.waveMinimum;const finalQueue=a.releases;a.releases=[];a.updateStage(finalAt-1);const beforeFinal=a.stage.phase;a.releases=finalQueue;a.updateStage(finalAt);const pendingFinal={phase:a.stage.phase,pending:a.releases.length,ended:a.ended};
  a.releases=[];a.battleClock=finalAt;a.updateStage(finalAt);
  return{launched,id:a.map.id,minimum:a.stage.settings.waveMinimum,firstBudget,secondBudget,beforeMinimum,pendingFirst,rest,beforeNext,beforeFinal,pendingFinal,final:{phase:a.stage.phase,ended:a.ended,victory:outcome.victory,straggler:enemy.active,at:finalAt}};
 });
 expect(proof.launched).toBe(true);expect(proof.id).toBe('village-watch');expect(proof.minimum).toBe(60000);
 expect(proof.firstBudget).toBe(16);expect(proof.secondBudget).toBe(16);expect(proof.beforeMinimum).toBe('wave');
 expect(proof.pendingFirst).toEqual({phase:'wave',pending:16,ended:false});expect(proof.rest).toEqual({phase:'rest',deadline:73000,straggler:true});expect(proof.beforeNext).toBe('rest');
 expect(proof.beforeFinal).toBe('wave');expect(proof.pendingFinal).toEqual({phase:'wave',pending:16,ended:false});expect(proof.final).toEqual({phase:'complete',ended:true,victory:true,straggler:true,at:133000});
});
