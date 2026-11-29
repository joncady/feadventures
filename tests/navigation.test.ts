import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NavigationField } from '../src/game/systems/navigation';
import { OBSTACLES, WORLD } from '../src/game/data/config';
import {CAMPAIGN_MAPS} from '../src/game/data/maps';

test('each authored camp follows legal waypoints to deployment and objective',()=>{
  for(const map of CAMPAIGN_MAPS)for(const target of [map.objective,{x:(map.courtyard.left+map.courtyard.right)/2,y:(map.courtyard.top+map.courtyard.bottom)/2}]){
    const field=new NavigationField(map.width,map.height,map.terrain);field.setTarget(target);
    for(const camp of map.camps){
      let position={x:camp.x,y:camp.y};assert.ok(field.hasRoute(position),`${map.id}: ${camp.name} disconnected`);
      for(let step=0;!field.canTravel(position,target)&&step<500;step++){
        const next=field.nextWaypoint(position);assert.ok(next,`${map.id}: missing waypoint`);
        assert.ok(field.canTravel(position,next),`${map.id}: illegal route segment`);
        assert.notDeepEqual(next,position,`${map.id}: route stalled`);position=next;
      }
      assert.ok(field.canTravel(position,target),`${map.id}: target never reached`);
    }
  }
});

test('routes around terrain with clearance for the entire body', () => {
  const field = new NavigationField(320, 240, [[140, 60, 40, 120]]);
  const target = { x: 280, y: 120 };
  let position = { x: 40, y: 120 };
  field.setTarget(target);
  assert.equal(field.canTravel(position, target), false);
  for (let steps = 0; !field.canTravel(position, target) && steps < 100; steps++) {
    const next = field.nextWaypoint(position);
    assert.ok(next);
    assert.ok(field.canTravel(position, next), 'every route segment respects body clearance');
    assert.notDeepEqual(next, position, 'route makes progress');
    position = next;
  }
  assert.ok(field.canTravel(position, target));
});

test('does not cross a disconnected wall or spawn beyond it', () => {
  const field = new NavigationField(320, 240, [[150, 0, 20, 240]]);
  field.setTarget({ x: 40, y: 120 });
  assert.equal(field.hasRoute({ x: 280, y: 120 }), false);
  assert.equal(field.nextWaypoint({ x: 280, y: 120 }), undefined);
  assert.ok(field.reachablePoints().every(point => point.x < 150));
  field.setTarget({ x: 280, y: 120 });
  assert.equal(field.hasRoute({ x: 280, y: 120 }), true);
  assert.equal(field.hasRoute({ x: 40, y: 120 }), false);
});

test('rejects corner cutting and paths too close to terrain', () => {
  const field = new NavigationField(240, 240, [[100, 100, 40, 40]]);
  assert.equal(field.canTravel({ x: 80, y: 110 }, { x: 110, y: 80 }), false);
  assert.equal(field.isWalkable({ x: 90, y: 120 }), false);
  assert.equal(field.canTravel({ x: 80, y: 80 }, { x: 160, y: 80 }), true);
});

test('original arena routes around its building and spawns only reachable points', () => {
  const field = new NavigationField(WORLD.width, WORLD.height, OBSTACLES);
  const target = { x: 190, y: 234.5 };
  let position = { x: 480, y: 84.5 };
  field.setTarget(target);
  assert.equal(field.canTravel(position, target), false);
  assert.ok(field.reachablePoints().length > 500);
  assert.ok(field.reachablePoints().every(point => field.hasRoute(point) && field.isWalkable(point)));
  for (let step = 0; !field.canTravel(position, target) && step < 200; step++) {
    const next = field.nextWaypoint(position);
    assert.ok(next);
    assert.ok(field.canTravel(position, next));
    assert.notDeepEqual(next, position);
    position = next;
  }
  assert.ok(field.canTravel(position, target));
});

test('ground enemies retain legal routes toward a flyer over terrain', () => {
  const field = new NavigationField(320, 240, [[140, 60, 40, 120]]);
  field.setTarget({ x: 160, y: 120 }, true);
  assert.ok(field.reachablePoints().length > 0);
  const from = { x: 40, y: 120 }, next = field.nextWaypoint(from);
  assert.ok(next && field.canTravel(from, next));
  assert.ok(field.reachablePoints().every(p => field.isWalkable(p)));
});

test('recovers an embedded body to nearby legal terrain without moving valid units', () => {
  const field = new NavigationField(WORLD.width, WORLD.height, OBSTACLES);
  const embedded = { x: 360, y: 105 };
  assert.equal(field.isWalkable(embedded), false);
  const safe = field.recoveryPoint(embedded);
  assert.ok(safe && field.isWalkable(safe));
  assert.ok(Math.hypot(safe.x - embedded.x, safe.y - embedded.y) < 40);
  field.setTarget({ x: 350, y: 65 });
  assert.ok(field.hasRoute(safe));
  assert.equal(field.recoveryPoint(safe), undefined);
});

test('pursuers can take different legal steps on an equal-length route', () => {
 const field=new NavigationField(320,240,[]);
 field.setTarget({x:248,y:184});
 const origin={x:72,y:72};
 const steps=Array.from({length:4},(_,bias)=>field.nextWaypoint(origin,false,bias));
 assert.equal(new Set(steps.map(point=>JSON.stringify(point))).size,2);
 assert.ok(steps.every(point=>point&&field.canTravel(origin,point)));
});
