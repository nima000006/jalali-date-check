const el = (id) => document.getElementById(id);
const errors = {
  shape:'قالب شمسی درست نیست؛ نمونه: ۱۴۰۳/۱۲/۳۰.',
  unsupported:'فقط سال‌های رسمی ۱۴۰۳ تا ۱۴۰۵ این نسخه پشتیبانی می‌شوند.',
  day:'این روز در ماه انتخابی وجود ندارد.',
  'api-shape':'پاسخ API باید فقط YYYY-MM-DD باشد، بدون ساعت یا منطقهٔ زمانی.',
  'api-day':'پاسخ API یک تاریخ میلادی معتبر نیست.',
  display:'تاریخ شمسیِ برگشتی معتبر یا در بازهٔ این نسخه نیست.',
};
function panels(){
  const mode=el('mode').value;
  el('zonePanel').hidden=mode!=='timestamp';
  el('manualPanel').hidden=mode!=='manual';
  el('api').required=mode==='manual';
}
function run(event){
  event?.preventDefault();
  const mode=el('mode').value;
  const jalali=el('jalali').value;
  const expected=expectedIso(jalali);
  const apiDate=mode==='manual'?el('api').value.trim():expected??'';
  const displayIso=mode==='timestamp'&&expected?timestampDisplay(expected,el('zone').value):null;
  const displayed=mode==='manual'?el('displayed').value:displayIso!==null?fromIso(displayIso)??'':undefined;
  const result=checkDate({jalali,apiDate,displayed});
  let status=result.status;
  if(mode==='timestamp'&&displayIso!==null&&expected!==displayIso)status='drift';
  el('status').className='result '+status;
  el('status').textContent=status==='pass'?'بدون تغییر: تاریخ درست برگشت.':status==='drift'?'اختلاف پیدا شد: تاریخ فرم و نتیجه یکسان نیستند.':'ورودی نامعتبر یا خارج از محدوده است.';
  el('expected').textContent=result.expectedIso??'—';
  el('observed').textContent=displayIso??result.actualIso??'—';
  el('back').textContent=mode==='timestamp'?(displayed||'—'):(result.displayedJalali??result.actualJalali??'—');
  el('delta').textContent=result.dayDelta===undefined?'—':String(result.dayDelta);
  el('detail').textContent=result.error?errors[result.error]:mode==='timestamp'
    ?`API تاریخ ${apiDate} را نگه داشته؛ خط احتمالی در نمایش است، چون نیمه‌شب UTC را به ${el('zone').value} بردیم.`
    :mode==='manual'?'اختلاف API و اختلاف در نمایش جداگانه بررسی می‌شوند.':'رشتهٔ تاریخ بدون ساعت ذخیره شد؛ تنظیم منطقهٔ زمانی مرورگر در آن دخیل نیست.';
}
el('check').addEventListener('submit',run);
el('mode').addEventListener('change',()=>{panels();if(el('mode').value!=='manual')run();});
el('zone').addEventListener('change',run);
for(const button of document.querySelectorAll('button[data-date]')){
  button.addEventListener('click',()=>{el('jalali').value=button.dataset.date;el('mode').value=button.dataset.mode;panels();run();});
}
panels();run();
