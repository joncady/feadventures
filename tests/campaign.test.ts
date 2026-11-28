import {test} from 'node:test';import assert from 'node:assert/strict';
import {changeCampaignParty,newCampaign,buyCampaignItem,equipCampaignItem,upgradeCampaignItem,cloneMembers} from '../src/game/systems/campaign';
import {equippedWeapon,itemWeapon,WEAPONS} from '../src/game/data/equipment';
import {StageOne} from '../src/game/systems/stage-one';
test('campaign purchases honor classes, treasury, uniqueness and three-slot inventory',()=>{const s=newCampaign(['chrom','morgan','lissa']);assert.equal(buyCampaignItem(s,'chrom','thunder'),false);assert.equal(buyCampaignItem(s,'morgan','heal'),false);assert.equal(buyCampaignItem(s,'morgan','thunder'),false);assert.equal(s.gold,120);assert.equal(buyCampaignItem(s,'lissa','steel-axe'),true);assert.equal(s.gold,0);assert.equal(s.members[2].loadout.items.length,3);assert.equal(buyCampaignItem(s,'chrom','killing-edge'),false);});
test('campaign forging preserves weapon identity, derives power and checkpoints per-item state',()=>{const s=newCampaign(['morgan']);const copy=cloneMembers(s.members);assert.equal(upgradeCampaignItem(s,'morgan',0),true);assert.equal(s.members[0].loadout.items[0].weaponId,'fire');assert.equal(s.members[0].loadout.items[0].forge,1);assert.equal(equippedWeapon(s.members[0].loadout).damage,32);assert.equal(WEAPONS.fire.damage,30);assert.equal(copy[0].loadout.items[0].forge,undefined);assert.equal(s.gold,20);assert.equal(upgradeCampaignItem(s,'morgan',0),false);});
test('forging caps at three and improves staff healing rather than dealing damage',()=>{const s=newCampaign(['lissa']);s.gold=500;for(let i=0;i<3;i++)assert.equal(upgradeCampaignItem(s,'lissa',0),true);assert.equal(upgradeCampaignItem(s,'lissa',0),false);assert.equal(upgradeCampaignItem(s,'lissa',-1),false);assert.equal(upgradeCampaignItem(s,'lissa',.5),false);const heal=equippedWeapon(s.members[0].loadout);assert.equal(heal.damage,0);assert.equal(heal.healingBonus,6);assert.equal(heal.name,'Heal +3');assert.equal(s.gold,200);const serial=JSON.parse(JSON.stringify(cloneMembers(s.members)));assert.equal(serial[0].loadout.items[0].forge,3);assert.equal(itemWeapon(serial[0].loadout.items[0]).healingBonus,6);});
test('non-boss missions complete after configured cleared waves',()=>{const stage=new StageOne({waves:1,waveMinimum:1000,releaseInterval:500,intermission:0,bossWarning:0,hostileCap:5,bossHealth:0});stage.start(0);assert.equal(stage.advance(5000,true),'wave');assert.equal(stage.advance(6000,true),'complete');assert.equal(stage.phase,'complete');});

test('preparation party edits retain mission, treasury and benched equipment and progression',()=>{
 const state=newCampaign(['chrom','lissa']);state.missionIndex=2;state.gold=500;
 state.members[0].progress.xp=71;upgradeCampaignItem(state,'chrom',0);buyCampaignItem(state,'lissa','steel-axe');
 const prior=cloneMembers(state.members),gold=state.gold;
 assert.equal(changeCampaignParty(state,['lissa','virion']),true);assert.equal(state.missionIndex,2);assert.equal(state.gold,gold);
 assert.deepEqual(state.members[0],prior[1]);assert.equal(state.members[1].progress.xp,0);
 assert.equal(changeCampaignParty(state,['chrom','lissa']),true);assert.deepEqual(state.members,prior);
 assert.equal(changeCampaignParty(state,['chrom','chrom']),false);assert.equal(state.gold,gold);
});


test('preparation equip preserves purchase semantics and forged inventory without spending gold',()=>{
 const state=newCampaign(['lissa'],'awakening-ten');state.missionIndex=8;state.gold=1000;
 const member=state.members[0];member.loadout.items[0].forge=2;
 assert.equal(buyCampaignItem(state,'lissa','fortify'),true);
 assert.equal(member.loadout.items[member.loadout.equippedSlot].weaponId,'heal');
 const inventory=structuredClone(member.loadout.items),gold=state.gold;
 assert.equal(equipCampaignItem(state,'lissa',2),true);
 assert.equal(member.loadout.items[member.loadout.equippedSlot].weaponId,'fortify');
 assert.deepEqual(member.loadout.items,inventory);assert.equal(state.gold,gold);
 for(const slot of [-1,.5,3,NaN])assert.equal(equipCampaignItem(state,'lissa',slot),false);
 assert.equal(equipCampaignItem(state,'chrom',0),false);
 member.loadout.items[1]={weaponId:'thoron',uses:null};assert.equal(equipCampaignItem(state,'lissa',1),false);
 assert.equal(member.loadout.equippedSlot,2);
 state.complete=true;assert.equal(equipCampaignItem(state,'lissa',0),false);
 state.complete=false;state.pendingResult={missionIndex:8,reason:'test',kills:0,elapsed:0,gold:0,reward:0,progressBefore:[]};assert.equal(equipCampaignItem(state,'lissa',0),false);
});
