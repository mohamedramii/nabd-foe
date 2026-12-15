/**
 * مبادرة نبض الجهاز: يستقبل الإجابات من الموقع ويكتبها في هذا الملف.
 * شغّل setup مرة واحدة، ثم انشر السكربت تطبيق ويب. الخطوات في README.md.
 */
var MIN_GROUP = 10; // لا تُعرض نتيجة لمجموعة أقل من ذلك
var HEAD = ['الدورة', 'س١ الرعاية', 'س٢ المساندة', 'س٣ الهمّ المالي', 'س٤ التقدير', 'س٥ التوصية', 'ما يعوق الإنجاز', 'مكان العمل'];

function setup() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  sheet_(ss, 'الردود', HEAD);
  sheet_(ss, 'التعليقات', ['الدورة', 'التعليق']);
  sheet_(ss, 'النتائج', ['الدورة', 'المجموعة', 'عدد الردود', 'مؤشر النبض من ١٠٠', 'مؤشر التوصية', 'أكثر ما يعوق الإنجاز']);
  var props = PropertiesService.getScriptProperties();
  if (!props.getProperty('TOKEN')) props.setProperty('TOKEN', (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, ''));
  Logger.log('NABD_TOKEN = ' + props.getProperty('TOKEN'));
}

function sheet_(ss, name, head) {
  var sh = ss.getSheetByName(name) || ss.insertSheet(name);
  sh.setRightToLeft(true);
  sh.getRange(1, 1, 1, head.length).setValues([head]).setFontWeight('bold').setBackground('#f0d9a4');
  sh.setFrozenRows(1);
  return sh;
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    var d = JSON.parse(e.postData.contents);
    var token = PropertiesService.getScriptProperties().getProperty('TOKEN');
    if (!token || d.token !== token) return json_({ ok: false });
    lock.waitLock(20000);
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    insert_(ss.getSheetByName('الردود'), [text_(d.cycle)].concat(d.answers.map(Number), [text_(d.barrier), text_(d.place)]));
    if (d.comment) insert_(ss.getSheetByName('التعليقات'), [text_(d.cycle), text_(d.comment)]);
    SpreadsheetApp.flush();
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false });
  } finally {
    lock.releaseLock();
  }
}

// بلا وقت، وفي صف عشوائي: فلا يدل ترتيب الصفوف على صاحب الرد، ولا يُربط التعليق بإجاباته.
function insert_(sh, row) {
  var at = 2 + Math.floor(Math.random() * sh.getLastRow());
  sh.insertRowBefore(at);
  sh.getRange(at, 1, 1, row.length).setValues([row]).setFontWeight('normal').setBackground(null);
}

// الفاصلة العليا تمنع أن يُقرأ النص معادلة.
function text_(v) { return v ? "'" + String(v).slice(0, 500) : ''; }
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

function onOpen() {
  SpreadsheetApp.getUi().createMenu('نبض الجهاز').addItem('تحديث النتائج', 'updateResults').addToUi();
}

function updateResults() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var rows = ss.getSheetByName('الردود').getDataRange().getValues().slice(1).filter(function (r) { return r[0] !== ''; });
  var out = [];
  group_(rows, 0).forEach(function (c) {
    out.push(line_(c.key, 'كل الردود', c.rows));
    var places = group_(c.rows, 7);
    // إذا قلّت مجموعة واحدة عن الحد يُحجب التقسيم كله، حتى لا تُستنتج بالطرح من الإجمالي.
    var safe = places.every(function (p) { return p.rows.length >= MIN_GROUP; });
    if (safe && places.length > 1) places.forEach(function (p) { out.push(line_(c.key, p.key || 'غير محدد', p.rows)); });
    else out.push([c.key, 'حسب مكان العمل', 'محجوب', '', '', '']);
  });
  var sh = ss.getSheetByName('النتائج');
  if (sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, 6).clearContent();
  if (out.length) sh.getRange(2, 1, out.length, 6).setValues(out);
}

function group_(rows, col) {
  var map = {}, list = [];
  rows.forEach(function (r) {
    var k = String(r[col]);
    if (!map[k]) { map[k] = { key: k, rows: [] }; list.push(map[k]); }
    map[k].rows.push(r);
  });
  return list;
}

function line_(cycle, name, rows) {
  var n = rows.length;
  if (n < MIN_GROUP) return [cycle, name, 'أقل من ' + MIN_GROUP, 'محجوب', 'محجوب', 'محجوب'];
  var pulse = 0, up = 0, down = 0;
  rows.forEach(function (r) {
    // كل إجابة من ٠ إلى ١٠٠، والسؤال الثالث معكوس
    pulse += ((r[1] - 1) + (r[2] - 1) + (5 - r[3]) + (r[4] - 1)) * 25 / 4;
    if (r[5] >= 9) up++; else if (r[5] <= 6) down++;
  });
  var top = group_(rows.filter(function (r) { return r[6] !== ''; }), 6).sort(function (a, b) { return b.rows.length - a.rows.length; })[0];
  return [cycle, name, n, Math.round(pulse / n), Math.round((up - down) * 100 / n), top ? top.key : ''];
}
