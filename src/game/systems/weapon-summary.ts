import type {Hero} from '../data/config';import {attackCooldown,type Progress} from './progression';
import type {WeaponDefinition} from '../data/equipment';import {weaponCapabilities} from './weapon-capabilities';

export function weaponPreview(weapon:WeaponDefinition,context?:{hero:Hero;progress:Progress}) {
 const ability=weaponCapabilities(weapon),shape=ability.shape;
 const effect=ability.healing?.kind==='area'? `Area ${ability.healing.radius} / ${ability.healing.maxTargets} allies`
  : weapon.type==='staff'?'':shape.kind==='impact'?`AOE ${shape.radius}`:shape.kind==='line'?'Piercing line':ability.burst?`${ability.burst.count} hits`:shape.kind==='cone'?'Melee':'Single shot';
 const range=weapon.minRange?`${weapon.minRange}–${weapon.range}`:String(weapon.range);
 const ready=`${((context?attackCooldown(context.progress,context.hero,weapon)*2.4:weapon.cooldown)/1000).toFixed(2)}s`;
 return {effect,range,ready,crit:weapon.criticalBonus?`+${weapon.criticalBonus}%`:undefined};
}

/** Compact comparison vocabulary stays consistent between purchase and forge previews. */
export function weaponSummary(weapon:WeaponDefinition,context?:{hero:Hero;progress:Progress}):string {
 const {effect,range,ready,crit}=weaponPreview(weapon,context);
 const behavior=weapon.type==='staff'?`Heal +${weapon.healingBonus??0}${effect?` · ${effect}`:''}`:`${effect} · Power ${weapon.damage}`;
 return `${behavior} · Range ${range} · Ready ${ready}${crit?` · Crit ${crit}`:''}`;
}

export function forgeBenefit(before:WeaponDefinition,after:WeaponDefinition):string {
 return before.type==='staff'?`Heal bonus +${before.healingBonus??0} → +${after.healingBonus??0}`:`Power ${before.damage} → ${after.damage}${before.capabilities?.shape.kind==='impact'&&after.capabilities?.shape.kind==='impact'&&before.type==='tome'?` · AOE ${before.capabilities.shape.radius} → ${after.capabilities.shape.radius}`:''}`;
}
