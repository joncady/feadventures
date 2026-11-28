"""Summarize observed native pilot reports; never writes gameplay state."""
from pathlib import Path
import hashlib
import json
root=Path(__file__).resolve().parent
summary={}
for directory in sorted(root.iterdir()):
    path=directory/'report.json'
    if not path.is_file():continue
    report=json.loads(path.read_text())
    provenance=json.loads((directory/'provenance.json').read_text()) if (directory/'provenance.json').exists() else {}
    samples=[event for event in report['events'] if event['kind']=='sample']
    victories=[]
    for event in report['events']:
        if event['kind']!='victory':continue
        data=event['result']; result=data['result']
        victories.append({'restoredPendingResult':not any(sample['mission']==result['missionIndex'] for sample in samples),'missionIndex':result['missionIndex'],'missionId':result['missionId'],'elapsed':result['elapsed'],'kills':result['kills'],'gold':data['gold'],'members':[{'hero':member['hero'],'health':member['health'],'level':member['progress']['level'],'equipped':member['loadout']['items'][member['loadout']['equippedSlot']]['weaponId']} for member in data['members']]})
    terminal=report.get('final',{}).get('result') if report.get('complete') else None
    if terminal and not any(v['missionIndex']==terminal['result']['missionIndex'] for v in victories):
        data=terminal;result=data['result']
        victories.append({'restoredPendingResult':not any(sample['mission']==result['missionIndex'] for sample in samples),'missionIndex':result['missionIndex'],'missionId':result['missionId'],'elapsed':result['elapsed'],'kills':result['kills'],'gold':data['gold'],'observation':'Actual terminal Results scene data retained after native campaign-complete transition; not a separate victory-event log entry.','members':[{'hero':member['hero'],'health':member['health'],'level':member['progress']['level'],'equipped':member['loadout']['items'][member['loadout']['equippedSlot']]['weaponId']} for member in data['members']]})
    stages={}
    for index in sorted({sample['mission'] for sample in samples}):
        stage=[sample for sample in samples if sample['mission']==index]
        stages[index]={'lastBattleSeconds':round(stage[-1]['clock']/1000,2),'maxObservedEnemies':max(len(sample['enemies']) for sample in stage),'minSampledHP':{hero:min(next(member['health'] for member in sample['states'] if member['hero']==hero) for sample in stage) for hero in stage[0]['party']},'bossFirstSampleSeconds':next((round(sample['clock']/1000,2) for sample in stage if sample['phase']=='boss'),None)}
    reversals=[{'mission':a['mission'],'before':a['clock'],'after':b['clock']} for a,b in zip(samples,samples[1:]) if a['mission']==b['mission'] and b['clock']<a['clock']]
    armory=[]
    for event in report['events']:
        if event['kind']!='native armory choice':continue
        member=next(member for member in event['data']['members'] if member['hero']==event['hero'])
        item_id=event['name'].lower().replace(' ','-')
        armory.append({'hero':event['hero'],'item':item_id,'rawHelperPurchasedFlag':event.get('purchased'),'actualOwned':any(item['weaponId']==item_id for item in member['loadout']['items']),'actualEquipped':member['loadout']['items'][member['loadout']['equippedSlot']]['weaponId'],'treasury':event['data']['gold']})
    inputs=[event for event in report['events'] if event['kind']=='verified-native-input']
    unaccepted=[event for event in inputs if not event['accepted']]
    nonadvancing=[event for event in inputs if event['accepted'] and event['metric']=='attack' and (event.get('after') is None or isinstance(event.get('before'),(int,float)) and isinstance(event.get('after'),(int,float)) and event['after']<=event['before'])]
    summary[directory.name]={'armoryStateAudit':armory,'inputVerification':{'requestsObserved':len(inputs),'unacceptedRequests':unaccepted,'acceptedAttackValuesNotAdvancing':nonadvancing},'provenance':provenance,'complete':report.get('complete',False),'failure':report.get('failure'),'aborted':report.get('aborted'),'defeats':[{'mission':event['state']['mission'],'elapsed':round(event['state']['clock']/1000,2),'kills':event['state']['kills']} for event in report['events'] if event['kind']=='defeat'],'victories':victories,'stages':stages,'pageErrors':report['errors'],'withinMissionClockReversals':reversals}
summary['fixtureSHA256']=hashlib.sha256((root/'fixtures/earned-shrine-input.json').read_bytes()).hexdigest()
(root/'summary.json').write_text(json.dumps(summary,indent=2)+'\n')
print(json.dumps({mode:{key:value for key,value in data.items() if key in ['complete','defeats','victories']} for mode,data in summary.items() if isinstance(data,dict)},indent=2))
