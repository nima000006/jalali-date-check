import {test} from 'node:test';
import {strict as assert} from 'node:assert';
import {spawnSync} from 'node:child_process';
import {expectedIso,fromIso,checkDate,timestampDisplay} from '../src/core.ts';

test('official Nowruz boundaries and 1403 leap day',()=>{
  const examples={'1403-01-01':'2024-03-20','1403-12-29':'2025-03-19','1403-12-30':'2025-03-20','1404-01-01':'2025-03-21','1404-12-29':'2026-03-20','1405-01-01':'2026-03-21','1405-12-29':'2027-03-20'};
  for(const [j,g] of Object.entries(examples)){assert.equal(expectedIso(j),g);assert.equal(fromIso(g),j);}
});
test('Persian, Arabic-Indic and unpadded dates normalize',()=>{
  assert.equal(expectedIso('۱۴۰۵/۱/۱'),'2026-03-21');
  assert.equal(expectedIso('١٤٠٥-٠١-٠١'),'2026-03-21');
});
test('invalid leap day, impossible dates, separators and unsupported range reject',()=>{
  for(const j of ['1404-12-30','1405-00-01','1403-07-31','1403-12-31','1403/12-30','1406-01-01','1402-12-29','1404-02-00'])assert.equal(expectedIso(j),null,j);
  assert.equal(fromIso('2025-02-29'),null);
  assert.equal(fromIso('2027-03-21'),null);
});
test('API drift and display-only drift are distinguished',()=>{
  assert.equal(checkDate({jalali:'1404-01-01',apiDate:'2025-03-20'}).dayDelta,-1);
  const mismatch=checkDate({jalali:'1404-01-01',apiDate:'2025-03-21',displayed:'۱۴۰۳/۱۲/۳۰'});
  assert.equal(mismatch.status,'drift');assert.equal(mismatch.dayDelta,0);
  assert.equal(checkDate({jalali:'1404-01-01',apiDate:'2025-03-21',displayed:'۱۴۰۴/۱/۱'}).status,'pass');
});
test('API audit rejects ISO timestamps and nonexistent Gregorian dates',()=>{
  assert.equal(checkDate({jalali:'1404-01-01',apiDate:'2025-03-21T00:00:00Z'}).error,'api-shape');
  assert.equal(checkDate({jalali:'1404-01-01',apiDate:'2025-02-29'}).error,'api-day');
});
test('all supported dates roundtrip and agree with independent Node ICU',()=>{
  const formatter=new Intl.DateTimeFormat('en-US',{calendar:'persian',timeZone:'UTC',year:'numeric',month:'2-digit',day:'2-digit'});
  let count=0;
  for(let t=Date.parse('2024-03-20T00:00:00Z');t<Date.parse('2027-03-21T00:00:00Z');t+=86_400_000){
    const g=new Date(t).toISOString().slice(0,10);
    const parts=Object.fromEntries(formatter.formatToParts(t).map(p=>[p.type,p.value]));
    const j=`${parts.year}-${parts.month}-${parts.day}`;
    assert.equal(fromIso(g),j,g);assert.equal(expectedIso(j),g,j);count++;
  }
  assert.equal(count,1096);
});
test('same CLI output in two process time zones',()=>{
  const opts={encoding:'utf8'} as const;
  const results=['Asia/Tehran','America/Los_Angeles'].map(TZ=>spawnSync(process.execPath,['src/cli.ts','fixtures/cases.json'],{...opts,env:{...process.env,TZ}}));
  for(const r of results)assert.equal(r.status,0,r.stderr);
  assert.equal(results[0].stdout,results[1].stdout);
});
test('intentional UTC-midnight fixture drifts in LA, not Tehran',()=>{
  assert.equal(timestampDisplay('2025-03-21','America/Los_Angeles'),'2025-03-20');
  assert.equal(timestampDisplay('2025-03-21','Asia/Tehran'),'2025-03-21');
});
test('CLI detects invalid and drift rows (exit 1)',()=>{
  const r=spawnSync(process.execPath,['src/cli.ts','fixtures/drift.json'],{encoding:'utf8'});
  assert.equal(r.status,1,r.stderr);assert.match(r.stdout,/"status":"invalid"/);assert.match(r.stdout,/"status":"drift"/);
});
