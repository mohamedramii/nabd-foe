/**
 * مبادرة نبض الموظف: الأسئلة الستة المعتمدة من المدير.
 * الردود تُحفظ بالكلمات. التحليل الرقمي في ورقة مستقلة.
 * تشغيل setup يمسح محتوى أوراق الردود والتحليل، ويمسح بيانات الأوراق القديمة.
 * لا يمس أوراقًا أخرى ولا يغيّر رمز الربط الحالي.
 */
var MIN_GROUP = 10;
var CYCLE = '2026-12-manager';
var HEAD = [
  'الدورة',
  'س١ عدالة واحترام الرئيس المباشر',
  'س٢ الاستماع للآراء والمشكلات',
  'س٣ تقدير الجهود والمساهمات',
  'س٤ بيئة العمل',
  'س٥ الرضا الوظيفي',
  'س٦ الرغبة في الاستمرار'
];
var ANALYSIS_HEAD = [
  'السؤال', 'المقياس المختار', 'متوسط الإجابة (١–٥)', 'المؤشر (٠–١٠٠)',
  'إيجابي %', 'محايد %', 'سلبي %', 'عدد الإجابات'
];
var METRICS = ['متوسط الإجابة (١–٥)', 'المؤشر (٠–١٠٠)', 'نسبة الإجابات الإيجابية'];

function setup() {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    resetSheet_(ss, 'الردود', HEAD);
    formatResponses();
    prepareAnalysis_(ss);
    clearLegacySheet_(ss, 'التعليقات');
    clearLegacySheet_(ss, 'النتائج');
    var props = PropertiesService.getScriptProperties();
    if (!props.getProperty('TOKEN')) props.setProperty('TOKEN', (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, ''));
    Logger.log('NABD_TOKEN = ' + props.getProperty('TOKEN'));
  } finally {
    lock.releaseLock();
  }
}

function clearLegacySheet_(ss, name) {
  var sh = ss.getSheetByName(name);
  if (sh) sh.clearContents();
}

function resetSheet_(ss, name, head) {
  var sh = ss.getSheetByName(name) || ss.insertSheet(name);
  sh.clearContents();
  sh.setRightToLeft(true);
  sh.setHiddenGridlines(true);
  sh.getRange(1, 1, 1, head.length).setValues([head])
    .setFontWeight('bold').setBackground('#202a36').setFontColor('#f4d58d')
    .setHorizontalAlignment('center').setVerticalAlignment('middle').setWrap(true);
  sh.setRowHeight(1, 48);
  sh.setFrozenRows(1);
  if (name === 'الردود') {
    sh.setFrozenColumns(1);
    sh.setColumnWidth(1, 125);
    for (var c = 2; c <= head.length; c++) sh.setColumnWidth(c, 250);
    sh.getRange(2, 1, Math.max(1, sh.getMaxRows() - 1), head.length)
      .setVerticalAlignment('middle').setHorizontalAlignment('center').setWrap(true);
    sh.getRange(1, 1, sh.getMaxRows(), head.length).applyRowBanding(SpreadsheetApp.BandingTheme.BLUE, true, false);
    var answerRange = sh.getRange(2, 2, sh.getMaxRows() - 1, head.length - 1);
    var answerColors = [
      ['أوافق بشدة', '#d9ead3', '#274e13'], ['أوافق', '#eaf3e4', '#38761d'],
      ['محايد', '#fff2cc', '#7f6000'], ['لا أوافق', '#fce5cd', '#783f04'],
      ['لا أوافق بشدة', '#f4cccc', '#990000']
    ];
    sh.setConditionalFormatRules(answerColors.map(function (item) {
      return SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo(item[0])
        .setBackground(item[1]).setFontColor(item[2]).setRanges([answerRange]).build();
    }));
  }
  return sh;
}

function prepareAnalysis_(ss) {
  var sh = ss.getSheetByName('تحليل البيانات') || ss.insertSheet('تحليل البيانات');
  sh.clear();
  sh.setHiddenGridlines(true);
  sh.setRightToLeft(true);
  sh.getRange('A1:H1').merge().setValue('لوحة تحليل مبادرة نبض الموظف')
    .setBackground('#17212b').setFontColor('#f4d58d').setFontSize(18).setFontWeight('bold')
    .setHorizontalAlignment('center').setVerticalAlignment('middle');
  sh.setRowHeight(1, 48);
  sh.getRange('A2:H2').merge().setValue('اختر طريقة العرض من الخانة B3. النسب لا تظهر قبل اكتمال ١٠ إجابات.')
    .setBackground('#263543').setFontColor('#ffffff').setHorizontalAlignment('center');
  sh.getRange('A3').setValue('طريقة العرض').setFontWeight('bold').setFontColor('#17212b');
  sh.getRange('B3').setValue(METRICS[1]).setBackground('#fff2cc').setFontWeight('bold');
  sh.getRange('B3').setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(METRICS, true).setAllowInvalid(false).build());
  sh.getRange('A5:B5').merge().setValue('عدد المشاركين').setBackground('#d9eaf7').setFontWeight('bold').setHorizontalAlignment('center');
  sh.getRange('C5:D5').merge().setValue('المؤشر العام من ١٠٠').setBackground('#e7dfc4').setFontWeight('bold').setHorizontalAlignment('center');
  sh.getRange('E5:F5').merge().setValue('الإجابات الإيجابية').setBackground('#d9ead3').setFontWeight('bold').setHorizontalAlignment('center');
  sh.getRange('G5:H5').merge().setValue('الإجابات السلبية').setBackground('#f4cccc').setFontWeight('bold').setHorizontalAlignment('center');
  sh.getRange('A6:B6').merge(); sh.getRange('C6:D6').merge(); sh.getRange('E6:F6').merge(); sh.getRange('G6:H6').merge();
  sh.getRange('A6:H6').setBackground('#f7f8fa').setFontSize(16).setFontWeight('bold').setHorizontalAlignment('center');
  sh.getRange(8, 1, 1, ANALYSIS_HEAD.length).setValues([ANALYSIS_HEAD])
    .setBackground('#202a36').setFontColor('#f4d58d').setFontWeight('bold')
    .setHorizontalAlignment('center').setVerticalAlignment('middle').setWrap(true);
  sh.setRowHeight(8, 42);
  sh.setFrozenRows(8);
  sh.setColumnWidth(1, 390);
  for (var c = 2; c <= 8; c++) sh.setColumnWidth(c, c === 2 ? 210 : 145);
  sh.getRange(9, 1, 6, 8).setWrap(true).setVerticalAlignment('middle');
  sh.getRange('A18:F18').setValues([['السؤال', 'أوافق بشدة', 'أوافق', 'محايد', 'لا أوافق', 'لا أوافق بشدة']])
    .setBackground('#34495e').setFontColor('#ffffff').setFontWeight('bold').setWrap(true);
  sh.getRange('A19:A24').setValues(HEAD.slice(1).map(function (label) { return [label]; }));
  sh.getRange('B19:F24').setNumberFormat('0%');
  sh.setTabColor('#d2a64c');
  sh.getCharts().forEach(function (chart) { sh.removeChart(chart); });
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    var d = JSON.parse(e.postData.contents);
    var token = PropertiesService.getScriptProperties().getProperty('TOKEN');
    if (!token || d.token !== token || d.cycle !== CYCLE) return json_({ ok: false });
    var allowed = ['أوافق بشدة', 'أوافق', 'محايد', 'لا أوافق', 'لا أوافق بشدة'];
    if (!Array.isArray(d.answers) || d.answers.length !== 6 ||
        !d.answers.every(function (answer) { return allowed.indexOf(answer) !== -1; })) {
      return json_({ ok: false });
    }
    lock.waitLock(20000);
    var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('الردود');
    if (!sh) return json_({ ok: false });
    // صف عشوائي، دون اسم أو وقت أو بيانات جهاز.
    var at = 2 + Math.floor(Math.random() * Math.max(1, sh.getLastRow()));
    sh.insertRowBefore(at);
    sh.getRange(at, 1, 1, HEAD.length).setValues([[CYCLE].concat(d.answers.map(text_))]);
    styleNewResponse_(sh, at);
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false });
  } finally {
    if (lock.hasLock()) lock.releaseLock();
  }
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

function onOpen() {
  SpreadsheetApp.getUi().createMenu('نبض الموظف')
    .addItem('تحديث التحليل والرسوم', 'updateResults')
    .addSeparator().addItem('تطبيق تنسيق الردود', 'formatResponses').addToUi();
}

function onEdit(e) {
  if (e && e.range.getSheet().getName() === 'تحليل البيانات' && e.range.getA1Notation() === 'B3') updateResults();
}

function styleNewResponse_(sh, row) {
  sh.getRange(row, 1, 1, HEAD.length).setBackground(row % 2 ? '#f5f8fb' : '#ffffff')
    .setFontColor('#263543').setVerticalAlignment('middle').setHorizontalAlignment('center').setWrap(true);
  sh.setRowHeight(row, 38);
}

function formatResponses() {
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('الردود');
  if (!sh) return;
  if (sh.getFilter()) sh.getFilter().remove();
  sh.getRange(1, 1, sh.getMaxRows(), HEAD.length).createFilter();
  sh.getRange(1, 1, 1, HEAD.length).setBackground('#202a36').setFontColor('#f4d58d').setFontWeight('bold');
  sh.setFrozenRows(1); sh.setFrozenColumns(1); sh.setHiddenGridlines(true);
}

function updateResults() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName('تحليل البيانات');
  var source = ss.getSheetByName('الردود');
  if (!sh || !source) return;
  var score = { 'لا أوافق بشدة': 1, 'لا أوافق': 2, 'محايد': 3, 'أوافق': 4, 'أوافق بشدة': 5 };
  var rows = source.getDataRange().getValues().slice(1).filter(function (r) {
    return r[0] === CYCLE && r.slice(1, 7).every(function (answer) { return Object.prototype.hasOwnProperty.call(score, answer); });
  });
  sh.getRange('A9:H14').clearContent(); sh.getRange('A6:H6').clearContent();
  sh.getRange('A19:F24').clearContent();
  sh.getCharts().forEach(function (chart) { sh.removeChart(chart); });
  if (rows.length < MIN_GROUP) {
    sh.getRange('A6').setValue('أقل من ' + MIN_GROUP);
    sh.getRange('C6').setValue('محجوب'); sh.getRange('E6').setValue('محجوب'); sh.getRange('G6').setValue('محجوب');
    return;
  }
  var questionNames = HEAD.slice(1);
  var detail = [], shares = [], indices = [], positives = [], negatives = [];
  for (var col = 1; col <= 6; col++) {
    var counts = [0, 0, 0, 0, 0];
    rows.forEach(function (r) { counts[5 - score[r[col]]]++; });
    var avg = rows.reduce(function (sum, r) { return sum + score[r[col]]; }, 0) / rows.length;
    var favorable = (counts[0] + counts[1]) / rows.length;
    var neutral = counts[2] / rows.length;
    var unfavorable = (counts[3] + counts[4]) / rows.length;
    var index = Math.round((avg - 1) * 25);
    indices.push(index); positives.push(favorable); negatives.push(unfavorable);
    shares.push(counts.map(function (count) { return count / rows.length; }));
    detail.push([questionNames[col - 1], '', Math.round(avg * 100) / 100, index, favorable, neutral, unfavorable, rows.length]);
  }
  var overall = Math.round(indices.reduce(function (sum, n) { return sum + n; }, 0) / indices.length);
  var overallPositive = positives.reduce(function (sum, n) { return sum + n; }, 0) / positives.length;
  var overallNegative = negatives.reduce(function (sum, n) { return sum + n; }, 0) / negatives.length;
  sh.getRange('A6').setValue(rows.length); sh.getRange('C6').setValue(overall);
  sh.getRange('E6').setValue(overallPositive).setNumberFormat('0%'); sh.getRange('G6').setValue(overallNegative).setNumberFormat('0%');
  sh.getRange('A9:H14').setValues(detail);
  sh.getRange('C9:C14').setNumberFormat('0.00'); sh.getRange('D9:D14').setNumberFormat('0');
  sh.getRange('E9:G14').setNumberFormat('0%');
  sh.getBandings().forEach(function (banding) { banding.remove(); });
  sh.getRange('A9:H14').applyRowBanding(SpreadsheetApp.BandingTheme.BLUE, false, false);
  sh.getRange('A19:A24').setValues(questionNames.map(function (label) { return [label]; }));
  sh.getRange('B19:F24').setValues(shares);
  var metric = sh.getRange('B3').getValue();
  var displayValues = detail.map(function (row) {
    if (metric === METRICS[0]) return [row[2]];
    if (metric === METRICS[2]) return [row[4]];
    return [row[3]];
  });
  sh.getRange('B9:B14').setValues(displayValues);
  if (metric === METRICS[2]) sh.getRange('B9:B14').setNumberFormat('0%');
  else sh.getRange('B9:B14').setNumberFormat(metric === METRICS[0] ? '0.00' : '0');
  var chart = sh.newChart().setChartType(Charts.ChartType.BAR)
    .addRange(sh.getRange('A18:F24')).setNumHeaders(1)
    .setOption('title', 'توزيع الإجابات لكل سؤال')
    .setOption('isStacked', 'percent').setOption('legend', { position: 'bottom' })
    .setOption('colors', ['#39765b', '#8fba8b', '#e8c86a', '#e59a5c', '#a94d4d'])
    .setOption('width', 780).setOption('height', 340)
    .setPosition(26, 1, 0, 0).build();
  sh.insertChart(chart);
  formatResponses();
}

function text_(value) {
  return String(value).replace(/[=+\-@]/g, function (match, offset) { return offset === 0 ? "'" + match : match; });
}
