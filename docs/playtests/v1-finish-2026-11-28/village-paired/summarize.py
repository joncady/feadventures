from pathlib import Path
import json,hashlib
ROOT=Path(__file__).resolve().parent
summary={'notes':['Baseline is counterfactual75s timers in otherwise-same candidate, not an entire v1.3.0 snapshot.','Exact genuine stage1 Results checkpoint restored identically; no additional purchases or forging in either branch.','Same effect-observed native pilot policy; unseeded random outcomes and paths differ, so no causal difficulty/survivability claim.'],'runs':{}}
for name,minimum,floor in [('baseline',75,163),('candidate',60,133)]:
 p=ROOT/name/'report.json'
 if not p.exists():continue
 r=json.loads(p.read_text());prep=next(e['data'] for e in r['events'] if e['kind']=='preparation');start=next(e['state'] for e in r['events'] if e['kind']=='battle-start')
 state={'campaignId':prep['campaignId'],'missionIndex':prep['missionIndex'],'gold':prep['gold'],'members':prep['members']};canonical=json.dumps(state,sort_keys=True,separators=(',',':'));fingerprint=hashlib.sha256(canonical.encode()).hexdigest()
 (ROOT/name/'preparation-fingerprint.json').write_text(json.dumps({'sha256':fingerprint,'state':state},indent=2)+'\n')
 victory=next((e for e in r['events'] if e['kind']=='victory' and e['result']['result']['missionIndex']==1),None);trace=r.get('waveTrace',[]);inputs=[e for e in r['events'] if e['kind']=='verified-native-input'];waves=[]
 for wave in [1,2]:
  entries=[e for e in trace if e['phase']=='wave' and e['wave']==wave]
  if not entries:continue
  empty=next((e for e in entries if e['pending']==0 and e['enemies']==0 and e['kills']>=16*wave),None)
  pending=next((e for e in entries if e['pending']==0),None)
  transition=next((e for e in trace if e['wave']==wave and e['phase'] in ['rest','complete']),None)
  end=transition['clock'] if transition else victory['result']['result']['elapsed']*1000 if wave==2 and victory else None
  waves.append({'wave':wave,'startedMs':entries[0]['clock'],'pendingEmptyMs':pending['clock'] if pending else None,'lastEnemyGoneMs':empty['clock'] if empty else None,'endMs':end,'endSource':'poststep' if transition else 'integer Results.elapsed floor' if end is not None else None,'emptyTailMs':end-empty['clock'] if end is not None and empty else None})
 final=next((e['result'] for e in r['events'] if e['kind']=='victory' and e['result']['result']['missionIndex']==1),None)
 summary['runs'][name]={'minimumPerWaveSeconds':minimum,'theoreticalFloorSeconds':floor,'completed':bool(r.get('villageComplete')),'errors':r.get('errors'),'failure':r.get('failure'),'waveTraceError':r.get('waveTraceError'),'preparationFingerprint':fingerprint,'preparationGold':prep['gold'],'initialMembers':prep['members'],'initialDeployment':start.get('heroPositions'),'inputAttempts':len(inputs),'acceptedInputs':sum(e['accepted'] for e in inputs),'unacceptedInputs':[e for e in inputs if not e['accepted']],'waves':waves,'emptyTailTotalMs':sum(w['emptyTailMs'] for w in waves if w['emptyTailMs'] is not None),'result':final,'wallElapsedMs':r.get('elapsedMs')}
summary['identicalPreparation']=len(summary['runs'])==2 and len({v['preparationFingerprint'] for v in summary['runs'].values()})==1
(ROOT/'summary.json').write_text(json.dumps(summary,indent=2)+'\n')
print(json.dumps(summary,indent=2))
