import {readFileSync,writeFileSync} from 'node:fs';
import {stripTypeScriptTypes} from 'node:module';
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const core=stripTypeScriptTypes(read('./src/core.ts')).replace(/^export /gm,'');
const script=core+'\n'+read('./src/ui.js');
if(/<\/script/i.test(script))throw new Error('Unsafe closing script tag');
writeFileSync(new URL('./Jalali-Date-Check-Preview.html',import.meta.url),
  read('./src/preview.html').replace('/* CORE_AND_UI */',()=>script));
