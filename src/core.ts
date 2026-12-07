/** A civil date is not a timestamp. UTC millisecond arithmetic is internal only. */
const DAY = 86_400_000;
const anchors = [
  [1403, '2024-03-20'],
  [1404, '2025-03-21'],
  [1405, '2026-03-21'],
  [1406, '2027-03-21'], // End-exclusive boundary: not a supported year.
] as const;
type Parts = readonly [year:number, month:number, day:number];
type ErrorCode = 'shape'|'unsupported'|'day'|'api-shape'|'api-day'|'display';
export type CheckInput = { jalali: string; apiDate: string; displayed?: string };
export type CheckResult = {
  status:'pass'|'drift'|'invalid'; expectedIso?:string; actualIso?:string;
  actualJalali?:string; displayedJalali?:string; dayDelta?:number; error?:ErrorCode;
};
export const SUPPORTED = {min:1403,max:1405} as const;
export const ZONES = ['Asia/Tehran','America/Los_Angeles','UTC'] as const;
const iso = (day:number):string => new Date(day*DAY).toISOString().slice(0,10);
const start = anchors.map(([year,date])=>({year,day:Date.parse(date+'T00:00:00Z')/DAY}));
const key = (n:Parts):string => [String(n[0]).padStart(4,'0'), ...n.slice(1).map(x=>String(x).padStart(2,'0'))].join('-');
export function normalizeDigits(value:string):string {
  return value.replace(/[۰-۹٠-٩]/g,c=>String(c.charCodeAt(0)-(c.charCodeAt(0)>=0x6f0?0x6f0:0x660)));
}
function parseJalali(value:string):{day:number;date:string}|{error:ErrorCode} {
  const match=normalizeDigits(value.trim()).match(/^(\d{4})([/\-])(\d{1,2})\2(\d{1,2})$/);
  if(!match)return {error:'shape'};
  const y=Number(match[1]),m=Number(match[3]),d=Number(match[4]);
  const index=start.findIndex(a=>a.year===y);
  if(index<0||index>=start.length-1)return {error:'unsupported'};
  const off=m<=7?(m-1)*31:186+(m-7)*30;
  const max=m<=6?31:m<=11?30:start[index+1].day-start[index].day-336;
  if(m<1||m>12||d<1||d>max)return {error:'day'};
  return {day:start[index].day+off+d-1,date:key([y,m,d])};
}
function gregorianDay(value:string):number|null {
  if(!/^\d{4}-\d{2}-\d{2}$/.test(value))return null;
  const day=Date.parse(value+'T00:00:00Z')/DAY;
  return Number.isFinite(day)&&iso(day)===value?day:null;
}
export function fromIso(value:string):string|null {
  const day=gregorianDay(value);
  if(day===null)return null;
  const i=start.findIndex((a,k)=>k<start.length-1&&day>=a.day&&day<start[k+1].day);
  if(i<0)return null;
  const delta=day-start[i].day;
  const month=delta<186?Math.floor(delta/31)+1:Math.min(12,Math.floor((delta-186)/30)+7);
  const date=delta<186?delta%31+1:delta-(186+(month-7)*30)+1;
  return key([start[i].year,month,date]);
}
export function expectedIso(jalali:string):string|null {
  const value=parseJalali(jalali);
  return 'day' in value?iso(value.day):null;
}
export function checkDate({jalali,apiDate,displayed}:CheckInput):CheckResult {
  const expected=parseJalali(jalali);
  if('error' in expected)return {status:'invalid',error:expected.error};
  const wants=iso(expected.day);
  if(!/^\d{4}-\d{2}-\d{2}$/.test(apiDate))return {status:'invalid',expectedIso:wants,error:'api-shape'};
  const observed=gregorianDay(apiDate);
  if(observed===null)return {status:'invalid',expectedIso:wants,error:'api-day'};
  const actualJalali=fromIso(apiDate)??undefined;
  const actual={expectedIso:wants,actualIso:apiDate,actualJalali,dayDelta:observed-expected.day};
  const display=displayed!==undefined&&displayed.trim()!==''?parseJalali(displayed):null;
  if(display&&'error' in display)return {status:'invalid',...actual,error:'display'};
  const same=observed===expected.day&&(!display||display.date===expected.date);
  return {status:same?'pass':'drift',...actual,...(display?{displayedJalali:display.date}:{})};
}
/** Intentionally flawed fixture: treating UTC midnight as a zoned display instant. */
export function timestampDisplay(dateOnly:string,zone:string):string|null {
  const day=gregorianDay(dateOnly);
  if(day===null)return null;
  const formatter=new Intl.DateTimeFormat('en-US',{
    timeZone:zone,calendar:'gregory',numberingSystem:'latn',year:'numeric',month:'2-digit',day:'2-digit',
  });
  const result=Object.fromEntries(formatter.formatToParts(day*DAY).map(x=>[x.type,x.value]));
  return `${result.year}-${result.month}-${result.day}`;
}
