import {readFileSync} from 'node:fs';
import {checkDate,type CheckInput} from './core.ts';

try {
  const file=process.argv[2];
  if(!file)throw new Error('Usage: npm run check -- fixtures/cases.json');
  const data:unknown=JSON.parse(readFileSync(file,'utf8'));
  if(!Array.isArray(data)||!data.length)throw new Error('Expected a non-empty JSON array.');
  let passed=0;
  for(const [index,row] of data.entries()){
    if(!row||typeof row.jalali!=='string'||typeof row.apiDate!=='string'||
      (row.displayed!==undefined&&typeof row.displayed!=='string'))throw new Error('Invalid row '+(index+1));
    const input:CheckInput=row;
    const result=checkDate(input);
    if(result.status==='pass')passed++;
    console.log(JSON.stringify({row:index+1,...result}));
  }
  console.error(`${passed}/${data.length} date checks passed`);
  if(passed!==data.length)process.exitCode=1;
}catch(err){
  console.error(err instanceof Error?err.message:String(err));process.exitCode=2;
}
