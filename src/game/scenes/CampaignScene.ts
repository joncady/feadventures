import {weaponPreview,forgeBenefit} from '../systems/weapon-summary';
import { reducedMotion } from '../input/control-preferences';
import Phaser from 'phaser';
import {mapForCampaign} from '../data/campaign-expansion';
import type {CampaignId} from '../data/campaign-catalog';
import { HERO_NAMES, type Hero } from '../data/config';
import { WEAPONS, canEquip, itemWeapon, shopWeaponIds, type Loadout, type WeaponDefinition } from '../data/equipment';
import type {Progress} from '../systems/progression';
import { SHOP_PRICES,campaignForgeCost,type LegacyEquipmentNotice } from '../systems/campaign';
import { missionBrief, missionDialogue } from '../data/campaign-dialogue';
const PREPARATIONS_PANEL_BOTTOM = 527;
const PREPARATIONS_FOOTER_BOTTOM = PREPARATIONS_PANEL_BOTTOM - 12;
const SHOP_ACTION_MIN_CSS_HEIGHT = 44;
const ARMORY_PREVIEW_WIDTH = 370;
type ShopStat = {label:string;value:string};
type ShopWeaponDetails = {weapon:WeaponDefinition;member:CampaignMemberView};
export interface CampaignMemberView {hero:Hero;progress:Progress;loadout:Loadout;health:number;}
export interface CampaignSceneData {campaignId?:CampaignId;migrationNotice?:LegacyEquipmentNotice;missionIndex:number;gold:number;party:Hero[];members:CampaignMemberView[];skipDialogue?:boolean;complete?:boolean;victory?:boolean;victoryReason?:string;}
export class CampaignScene extends Phaser.Scene {
 private dataState!:CampaignSceneData;private line=0;private phase:'dialogue'|'shop'='dialogue';private heroIndex=0;private focus=0;private rows:Phaser.GameObjects.Text[]=[];private choiceActions:(()=>void)[]=[];private content?:Phaser.GameObjects.Container;private message='';private finished=false;private ownedSlot?:number;private detailsText?:Phaser.GameObjects.Text;private replacement?:{hero:Hero;itemId:string};private purchase?:{hero:Hero;itemId:string};private resizeFrame=0;private renderedWidth=0;
 private readonly style={fontFamily:'FE',fontSize:'16px',color:'#44351e'};
 private armoryStats?:Phaser.GameObjects.Container;
 constructor(){super('Campaign');}
 init(data:CampaignSceneData):void{this.dataState=data;this.line=0;this.phase=data.skipDialogue?'shop':'dialogue';this.heroIndex=0;this.focus=0;this.message='';this.finished=false;this.ownedSlot=undefined;this.replacement=undefined;this.purchase=undefined;this.resizeFrame=0;this.renderedWidth=0;}
 create():void{
  this.cameras.main.setBackgroundColor('#132f3a');
  const background=mapForCampaign(this.dataState.campaignId??'classic-four',Math.min(this.dataState.missionIndex,this.dataState.campaignId==='awakening-ten'?9:3))!.backgroundKey;
  if(this.textures.exists(background))this.add.image(448,272,background).setDisplaySize(896,544).setAlpha(.3);
  const listener=(state:{gold:number;members:CampaignMemberView[];message?:string;purchase?:{hero:Hero;itemId:string}})=>{this.purchase=state.purchase;this.dataState.gold=state.gold;this.dataState.members=state.members;this.message=state.message??'Equipment updated.';this.render();};
  this.game.events.on('campaign-shop-state',listener);
  const key=(event:KeyboardEvent)=>{
   // Paused scenes keep window listeners, but their overlay owns keyboard input.
   if(this.finished||!this.sys.isActive()||this.registry.get('controls-open')||document.querySelector<HTMLDialogElement>('#audio-settings')?.open)return;
   const k=event.key.toLowerCase(),modal=Boolean(this.purchase||this.replacement);
   if(k==='escape'){
    if(!modal)return;
    event.preventDefault();event.stopImmediatePropagation();
    if(!event.repeat){this.purchase=undefined;this.replacement=undefined;this.focus=0;this.render();}
    return;
   }
   if(!['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright',' ','enter','q','e'].includes(k))return;
   event.preventDefault();event.stopImmediatePropagation();if(event.repeat)return;
   if(modal&&['q','e'].includes(k))return;
   if(this.phase==='dialogue'){if(k===' '||k==='enter')this.advance();return;}
   if(['q','e'].includes(k)){this.selectHero((this.heroIndex+(k==='q'?-1:1)+this.dataState.party.length)%this.dataState.party.length);}
   else if(['w','a','arrowup','arrowleft','s','d','arrowdown','arrowright'].includes(k)){this.focus=(this.focus+(['w','a','arrowup','arrowleft'].includes(k)?-1:1)+this.choiceActions.length)%this.choiceActions.length;this.feedback('cursor');this.updateFocus();}
   else if(k===' '||k==='enter')this.choiceActions[this.focus]?.();
  };
  const resized=()=>{if(this.resizeFrame)return;this.resizeFrame=requestAnimationFrame(()=>{this.resizeFrame=0;if(this.finished||(!this.sys.isActive()&&!this.sys.isPaused()))return;const width=this.game.canvas.getBoundingClientRect().width;if(!Number.isFinite(width)||width<=0||Math.abs(width-this.renderedWidth)<.1)return;const focus=this.focus;this.render();this.focus=Math.min(focus,Math.max(0,this.rows.length-1));this.updateFocus();});};
  this.scale.on(Phaser.Scale.Events.RESIZE,resized);
  window.addEventListener('keydown',key,true);this.events.once('shutdown',()=>{window.removeEventListener('keydown',key,true);this.game.events.off('campaign-shop-state',listener);this.scale.off(Phaser.Scale.Events.RESIZE,resized);if(this.resizeFrame)cancelAnimationFrame(this.resizeFrame);this.resizeFrame=0;});this.render();
 }
 private feedback(kind:string,message?:string):void{this.game.events.emit('ux-feedback',{kind,message});}
 private panel(x:number,y:number,w:number,h:number):Phaser.GameObjects.NineSlice{return this.add.nineslice(x,y,'ui-parchment',undefined,w,h,12,12,12,12).setOrigin(0);}
 private text(x:number,y:number,value:string,size=16):Phaser.GameObjects.Text{return this.add.text(x,y,value,{...this.style,fontSize:`${size}px`,wordWrap:{width:680}});}
 private render():void{
  const width=this.game.canvas.getBoundingClientRect().width;if(Number.isFinite(width)&&width>0)this.renderedWidth=width;
  this.content?.destroy(true);this.content=this.add.container();this.rows=[];this.choiceActions=[];
  const add=(obj:Phaser.GameObjects.GameObject)=>{this.content!.add(obj);return obj;};
  if(this.phase==='dialogue'&&!this.dataState.complete){this.renderDialogue();return;}
  const complete=this.dataState.complete,brief=missionBrief(this.dataState.missionIndex,this.dataState.campaignId);
  add(this.panel(44,complete?32:28,808,complete?80:98));
  add(this.text(65,45,complete?'Campaign complete':brief.title,24));
  add(this.text(65,79,complete?'The roads are safe. Your companions fought together to the end.':brief.objective,13).setWordWrapWidth(complete?680:570));
  if(this.dataState.victoryReason)add(this.text(65,115,this.dataState.victoryReason,12).setColor('#eadab7'));
  if(this.dataState.complete){add(this.panel(180,160,536,260));add(this.text(218,190,'The campaign is won.',25));add(this.text(218,239,`Treasury: ${this.dataState.gold} gold\n${this.dataState.members.map(m=>`${HERO_NAMES[m.hero]} · Level ${m.progress.level}`).join('\n')}`,17));this.shopCard(240,365,260,40,'Return to the main menu',()=>this.continue());this.updateFocus();return;}
  this.renderShop();
  if(this.dataState.migrationNotice&&!this.dataState.migrationNotice.acknowledged)this.renderMigrationNotice();else if(this.replacement)this.renderReplacement();else if(this.purchase)this.renderPurchase();
 }
 private renderDialogue():void{
  const dialogue=missionDialogue(this.dataState.missionIndex,this.dataState.party,this.dataState.campaignId),current=dialogue[this.line];
  const activeSide=Math.max(0,this.dataState.party.indexOf(current.hero))%2;
  const other=dialogue.find((entry,i)=>i!==this.line&&entry.hero!==current.hero)?.hero;
  const heroes=activeSide===0?[current.hero,other]:[other,current.hero];
  const add=(obj:Phaser.GameObjects.GameObject)=>{this.content!.add(obj);return obj;};
  const brief=missionBrief(this.dataState.missionIndex,this.dataState.campaignId);
  add(this.text(30,24,brief.title,19).setColor('#f4e7c7').setShadow(1,2,'#10212b',3));
  add(this.text(30,51,brief.objective,12).setColor('#eadab7').setWordWrapWidth(760));
  heroes.forEach((hero,side)=>{if(!hero)return;const portrait=this.add.image(side===0?550:755,416,`portrait-${side===activeSide?'selected-':''}${hero}`).setOrigin(.5,1);
   const scale=Math.min(220/portrait.width,310/portrait.height);
   portrait.setScale(scale).setAlpha(side===activeSide?1:.42).setTint(side===activeSide?0xffffff:0x8295a0).setData('dialogue-side',side).setData('speaker-active',side===activeSide);add(portrait);
  });
  add(this.panel(25,405,846,119));
  add(this.panel(activeSide===0?48:634,380,214,39).setTint(0x403726));
  add(this.text(activeSide===0?65:651,389,HERO_NAMES[current.hero],19).setColor('#f7e5b2'));
  add(this.text(49,430,current.text,19).setWordWrapWidth(775).setLineSpacing(6));
  const caret=add(this.text(834,494,'▼',18).setColor('#62447d')) as Phaser.GameObjects.Text;
  if(!reducedMotion())this.tweens.add({targets:caret,alpha:.35,duration:650,yoyo:true,repeat:-1});
  const next=this.add.zone(25,405,846,119).setOrigin(0).setInteractive().setData('dialogue-next',true);add(next);
  next.on('pointerdown',()=>this.advance());
  this.content!.setData('dialogue-speaker',current.hero).setData('dialogue-line',this.line);
 }
 private updateFocus():void {
  const details=this.rows[this.focus]?.getData('weapon-details') as ShopWeaponDetails|undefined;
  if(this.armoryStats?.active){
   this.armoryStats.removeAll(true);
   if(details){
    const {stats,effect}=this.shopWeaponStats(details.weapon,details.member);
    const end=this.statTiles(this.armoryStats,0,0,stats);
    if(effect)this.armoryStats.add(this.text(end+4,2,effect,13).setWordWrapWidth(ARMORY_PREVIEW_WIDTH-end-4));
   }
  }
  if(this.detailsText?.active){
   const hint=this.rows[this.focus]?.getData('details')??'';
   this.detailsText.setText(details?'':hint||this.message);
  }
  this.rows.forEach((row,i)=>{
   const focused=i===this.focus;
   const primary=row.getData('primary');
   row.setColor(row.getData('unaffordable')?'#827258':primary?'#fff0c6':focused?'#153e66':'#44351e');
   row.setBackgroundColor(primary?(focused?'#2f6277':'#203e4d'):focused?'#fff2cd':row.getData('owned-selected')?'#f6e1ab':'#e6d2a9');
  });
 }
 private shopWeaponStats(weapon:WeaponDefinition,member:CampaignMemberView,previous?:WeaponDefinition):{stats:ShopStat[];effect:string} {
  const {effect,range,ready,crit}=weaponPreview(weapon,member);
  const power:ShopStat=weapon.type==='staff'
   ?{label:'Heal',value:`+${weapon.healingBonus??0}`}
   :{label:'Atk',value:String(weapon.damage)};
  const stats=[power,{label:'Rng',value:range},{label:'Rdy',value:previous?`${weaponPreview(previous,member).ready} → ${ready}`:ready}];
  if(crit)stats.push({label:'Crit',value:crit});
  return {stats,effect};
 }
 private statTiles(parent:Phaser.GameObjects.Container,x:number,y:number,stats:ShopStat[],size=14):number {
  const height=size+7;
  for(const {label,value} of stats){
   const heading=this.text(0,0,label,size).setColor('#fff0c6').setOrigin(0,.5);
   const amount=this.text(0,0,value,size).setOrigin(0,.5);
   const labelWidth=heading.width+10,valueWidth=amount.width+12;
   parent.add([
    this.add.rectangle(x,y,labelWidth,height,0x49341f).setOrigin(0),
    this.add.rectangle(x+labelWidth,y,valueWidth,height,0xf2dfb2).setOrigin(0),
    heading.setPosition(x+5,y+height/2),
    amount.setPosition(x+labelWidth+6,y+height/2),
   ]);
   x+=labelWidth+valueWidth+5;
  }
  return x;
 }
 private advance():void{this.game.events.emit('effect','dialogue-advance',{volume:.22});const count=missionDialogue(this.dataState.missionIndex,this.dataState.party,this.dataState.campaignId).length;if(this.dataState.complete){this.continue();return;}if(++this.line>=count){this.phase='shop';this.focus=0;}this.render();}
 private selectHero(index:number):void{
  if(index===this.heroIndex)return;
  this.heroIndex=index;this.focus=0;this.message='';this.ownedSlot=undefined;this.replacement=undefined;this.purchase=undefined;this.feedback('cursor');this.render();
 }
 private renderPartyStrip():void{
  const width=64,height=60,gap=6,start=66;
  this.dataState.party.forEach((hero,index)=>{
   const x=start+index*(width+gap),selected=index===this.heroIndex;
   const tile=this.add.container(x,PREPARATIONS_FOOTER_BOTTOM-height).setData('shop-party-hero',hero).setData('shop-party-selected',selected);
   const frame=this.add.rectangle(0,0,width,height,selected?0x203e4d:0xd3bd94).setOrigin(0).setStrokeStyle(selected?2:1,selected?0xc9a251:0x9d875e);
   const portrait=this.add.image(width/2,23,`portrait-face-${hero}`).setDisplaySize(37,37);
   const label=hero==='robin'?'Robin (M)':hero==='robin-female'?'Robin (F)':HERO_NAMES[hero];
   const name=this.text(width/2,43,label,11).setOrigin(.5,0).setColor(selected?'#f9ebc7':'#44351e');
   const hit=this.add.zone(0,0,width,height).setOrigin(0).setInteractive({useHandCursor:true}).setData('shop-party-select',hero);
   hit.on('pointerdown',()=>this.selectHero(index));
   tile.add([frame,portrait,name,hit]);this.content!.add(tile);
  });
 }
 private shopCard(x:number,y:number,width:number,height:number,label:string,action:()=>void,icon?:string,price?:number,details='',muted=false):void {
  const index=this.rows.length;
  const size=price!==undefined?(label.split(' ').some(word=>word.length>10)?11:13):icon?16:this.readableSize();
  const row=this.text(x,y,label,size);
  if(!icon&&row.width>width-16)row.setFontSize(Math.floor(size*(width-16)/row.width));
  const textHeight=row.height;
  row.setFixedSize(width,height)
   .setPadding(icon?40:0,price!==undefined?6:Math.max(0,(height-textHeight)/2),icon?4:0,0)
   .setAlign(icon?'left':'center').setWordWrapWidth(width-(icon?44:0))
   .setInteractive(new Phaser.Geom.Rectangle(0,0,width,height),Phaser.Geom.Rectangle.Contains)
   .setData('unaffordable',muted).setData('details',details);
  this.content!.add(row);
  if(icon)this.content!.add(this.add.image(x+20,y+(price===undefined?height/2:17),icon).setDisplaySize(29,29));
  if(price!==undefined){
   this.content!.add(this.add.image(x+13,y+height-9,'gold').setDisplaySize(10,10));
   this.content!.add(this.text(x+22,y+height-15,String(price),11).setColor('#62471f'));
  }
  const select=()=>{this.focus=index;this.updateFocus();};
  this.rows.push(row);
  this.choiceActions.push(()=>{select();action();});
  row.on('pointerover',select).on('pointerdown',this.choiceActions[index]);
 }
 private renderShop():void {
  const hero=this.dataState.party[this.heroIndex];
  const member=this.dataState.members.find(m=>m.hero===hero);
  const add=(obj:Phaser.GameObjects.GameObject)=>this.content!.add(obj);
  const scale=this.game.canvas.getBoundingClientRect().height/544;
  // Bound expansion so the fixed-world layout still fits short landscape canvases.
  const actionHeight=Phaser.Math.Clamp(Math.ceil(SHOP_ACTION_MIN_CSS_HEIGHT/Math.max(.1,scale)),44,84);
  const equipmentActionY=310;
  add(this.panel(44,129,808,PREPARATIONS_PANEL_BOTTOM-129));
  add(this.text(66,139,'Preparations',22));
  add(this.add.image(742,159,'gold').setDisplaySize(22,22));
  add(this.text(760,146,String(this.dataState.gold),20).setColor('#183e57'));
  this.shopCard(649,77-actionHeight/2,180,actionHeight,'Settings',()=>this.game.events.emit('ui-action','audio-options'));
  add(this.text(66,175,'Equipment',15));
  add(this.text(346,175,`${HERO_NAMES[hero]} · LV ${member?.progress.level??1}`,15).setOrigin(1,0));
  add(this.text(365,177,'Armory',18));
  this.renderPartyStrip();
  if(member){
   const {items,equippedSlot}=member.loadout;
   const selected=Math.min(this.ownedSlot??equippedSlot,items.length-1);
   items.forEach((item,slot)=>{
    const weapon=itemWeapon(item);
    this.shopCard(66,195+slot*38,280,36,`${weapon.name}${slot===equippedSlot?'  ✓':''}`,()=>{
     this.ownedSlot=slot;
     this.render();
    },weapon.icon);
    this.rows.at(-1)!.setData('owned-slot',slot);
   });
   const weapon=itemWeapon(items[selected]);
   const level=items[selected].forge??0;
   const cost=campaignForgeCost(this.dataState.campaignId,level);
   const equipped=selected===equippedSlot;
   const forgeDetails=level<3?forgeBenefit(weapon,itemWeapon({...items[selected],forge:level+1}))
    .replace('Power ','Atk ').replace('Heal bonus ','Heal '):'Fully forged (+3)';
   this.shopCard(66,equipmentActionY,132,actionHeight,equipped?'Equipped':'Equip',()=>{
    if(!equipped)this.game.events.emit('campaign-shop-equip',{hero,slot:selected});
   },undefined,undefined,'',equipped);
   this.shopCard(204,equipmentActionY,142,actionHeight,level>=3?'Max forge':`Forge · ${cost} G`,()=>{
    if(level<3&&this.dataState.gold>=cost)this.game.events.emit('campaign-shop-upgrade',{hero,slot:selected});
    else this.feedback('reject');
   },undefined,undefined,forgeDetails,level>=3||this.dataState.gold<cost);
   const owned=new Set(items.map(item=>item.weaponId));
   const stock=this.dataState.campaignId==='awakening-ten'
    ?shopWeaponIds(this.dataState.missionIndex+1)
    :['steel-lance','steel-axe','steel-bow','killing-edge','thunder','wind','heal','nosferatu'];
   const offers=stock.filter(id=>!owned.has(id)&&canEquip(hero,{weaponId:id,uses:null})&&SHOP_PRICES[id])
    .sort((a,b)=>(WEAPONS[b].tier??1)-(WEAPONS[a].tier??1));
   const columns=offers.length<=4?2:4;
   const spacing=468/columns;
   const rowStep=offers.length>16?44:50;
   offers.forEach((id,index)=>{
    const offer=WEAPONS[id],price=SHOP_PRICES[id];
    this.shopCard(365+index%columns*spacing,203+Math.floor(index/columns)*rowStep,spacing-4,rowStep-3,offer.name,()=>{
     if(this.dataState.gold<price){this.feedback('reject');return;}
     if(items.length===3){this.replacement={hero,itemId:id};this.render();}
     else this.game.events.emit('campaign-shop-buy',{hero,itemId:id});
    },offer.icon,price,'',this.dataState.gold<price);
    this.rows.at(-1)!.setData('weapon-details',{weapon:offer,member});
   });
   if(!offers.length)add(this.text(365,210,'All class weapons stocked.',15));
   const {stats,effect}=this.shopWeaponStats(weapon,member);
   const twoRows=stats.length>3;
   const statY=equipmentActionY+actionHeight+4;
   if(twoRows){
    this.statTiles(this.content!,66,statY,stats.slice(0,2),11);
    this.statTiles(this.content!,66,statY+18,stats.slice(2),11);
   }else this.statTiles(this.content!,66,statY,stats);
   const forgeY=statY+(twoRows?36:25);
   const end=this.statTiles(this.content!,66,forgeY,[{label:'Forge',value:forgeDetails}],twoRows?11:12);
   if(effect)add(this.text(end+3,forgeY+2,effect,12).setWordWrapWidth(346-end-3));
   this.armoryStats=this.add.container(458,175).setData('armory-stats',true);
   add(this.armoryStats);
   this.detailsText=this.text(458,177,'',12).setWordWrapWidth(ARMORY_PREVIEW_WIDTH).setData('weapon-preview',true);
   add(this.detailsText);
   // The selected item remains visible while comparing armory stock.
   this.rows.find(row=>row.getData('owned-slot')===selected)?.setData('owned-selected',true);
  }
  const footerY=PREPARATIONS_FOOTER_BOTTOM-actionHeight;
  this.shopCard(365,footerY,180,actionHeight,'Change party',()=>{this.finished=true;this.feedback('confirm');this.game.events.emit('campaign-edit-party');});
  this.shopCard(649,footerY,180,actionHeight,'Deploy →',()=>this.continue());
  this.rows.at(-1)?.setData('primary',true);
  this.focus=Math.min(this.focus,Math.max(0,this.rows.length-1));
  this.updateFocus();
 }
 private readableSize():number {return Math.max(16,Math.ceil(12/Math.max(.1,this.game.canvas.getBoundingClientRect().width/896)));}
 private modalButton(x:number,y:number,width:number,label:string,action:()=>void,disabled=false):void {
  const scale=Math.max(.1,this.game.canvas.getBoundingClientRect().width/896),height=Math.ceil(SHOP_ACTION_MIN_CSS_HEIGHT/scale),size=this.readableSize(),index=this.rows.length;
  const row=this.text(x,y,label,size).setFixedSize(width,height).setPadding(8,Math.max(5,Math.floor((height-size-4)/2)),8,5).setInteractive(new Phaser.Geom.Rectangle(0,0,width,height),Phaser.Geom.Rectangle.Contains).setData('modal-action',label).setData('unaffordable',disabled);
  this.content!.add(row);this.rows.push(row);const activate=()=>{if(disabled)this.feedback('reject');else action();};this.choiceActions.push(activate);row.on('pointerover',()=>{this.focus=index;this.updateFocus();});row.on('pointerdown',activate);
 }
 private renderPurchase():void {
  const pending=this.purchase!,member=this.dataState.members.find(m=>m.hero===pending.hero),slot=member?.loadout.items.findIndex(item=>item.weaponId===pending.itemId)??-1;
  if(!member||slot<0){this.purchase=undefined;return;}
  const purchased=itemWeapon(member.loadout.items[slot]),equipped=itemWeapon(member.loadout.items[member.loadout.equippedSlot]),isEquipped=slot===member.loadout.equippedSlot,size=this.readableSize();
  this.content!.add(this.add.rectangle(448,272,896,544,0x10242c,.85).setInteractive());this.content!.add(this.panel(140,116,660,360).setData('purchase-frame',true));
  this.content!.add(this.text(168,138,`${purchased.name} purchased`,Math.max(24,size)));
  this.content!.add(this.text(168,190,isEquipped?`${HERO_NAMES[pending.hero]} has ${purchased.name} equipped.\nReady for the next battle.\nTreasury: ${this.dataState.gold} gold`:`Added to ${HERO_NAMES[pending.hero]}'s bag.\n${equipped.name} is still equipped.\nEquip ${purchased.name} for the next battle?\nTreasury: ${this.dataState.gold} gold`,size).setWordWrapWidth(604).setData('purchase-copy',true));
  this.rows=[];this.choiceActions=[];
  const close=()=>{this.purchase=undefined;this.focus=0;this.render();};
  this.content!.add(this.add.image(752,158,purchased.icon).setDisplaySize(48,48));
  if(isEquipped)this.modalButton(268,374,360,'Continue',close);
  else {this.modalButton(168,374,280,'Keep current',close);this.modalButton(492,374,280,'Equip now',()=>{this.purchase=undefined;this.game.events.emit('campaign-shop-equip',{hero:pending.hero,slot});});}
  this.focus=0;this.updateFocus();
 }
 private renderReplacement():void {
  const pending=this.replacement!,member=this.dataState.members.find(m=>m.hero===pending.hero)!,old=itemWeapon(member.loadout.items[member.loadout.equippedSlot]),next=WEAPONS[pending.itemId],size=this.readableSize();
  this.content!.add(this.add.rectangle(448,272,896,544,0x10242c,.85).setInteractive());this.content!.add(this.panel(140,116,660,360).setData('replacement-frame',true));this.content!.add(this.text(168,138,'Replace equipped item?',Math.max(24,size)));
  const {stats,effect}=this.shopWeaponStats(next,member,old);
  const copy=this.text(168,190,`${old.name} → ${next.name}\n${SHOP_PRICES[pending.itemId]} gold · ${HERO_NAMES[pending.hero]}\nThe replaced item is removed.`,size).setWordWrapWidth(604).setData('replacement-copy',true);
  this.content!.add(copy);
  const statY=copy.getBounds().bottom+12;
  this.statTiles(this.content!,168,statY,stats,size);
  if(effect)this.content!.add(this.text(168,statY+size+13,effect,size));
  this.rows=[];this.choiceActions=[];this.modalButton(168,374,280,'Cancel',()=>{this.replacement=undefined;this.render();});this.modalButton(492,374,280,'Replace',()=>{this.replacement=undefined;this.game.events.emit('campaign-shop-buy',pending);});this.focus=0;this.updateFocus();
 }
 private renderMigrationNotice():void {
  const notice=this.dataState.migrationNotice!,size=this.readableSize();this.content!.add(this.add.rectangle(448,272,896,544,0x10242c,.85).setInteractive());this.content!.add(this.panel(140,116,660,360).setData('migration-frame',true));
  this.content!.add(this.text(168,138,'Equipment updated',Math.max(24,size)));
  const affected=[...new Set(notice.items.map(item=>HERO_NAMES[item.hero]))],names=affected.length<=3?affected.join(', '):`${affected.slice(0,2).join(', ')} and ${affected.length-2} others`;
  this.content!.add(this.text(168,190,`${names}\n${notice.refundGold} gold refunded for class-restricted items and all forge costs.\nYour original save was backed up.`,size).setWordWrapWidth(604).setData('migration-copy',true));
  this.rows=[];this.choiceActions=[];this.modalButton(268,374,360,'Continue',()=>{notice.acknowledged=true;this.game.events.emit('campaign-migration-acknowledge');this.render();});this.focus=0;this.updateFocus();
 }
 private continue():void{if(this.finished)return;this.finished=true;this.feedback('confirm');this.game.events.emit('campaign-continue');}
}
