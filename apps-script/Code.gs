/**
 * JCI Cagayan de Oro · 77th Induction RSVP → Google Sheet
 * Sheet: "Oro Induction"
 *
 * One-time setup:
 *  1. Paste this whole file into Extensions → Apps Script (replace everything) and Save.
 *  2. In the toolbar pick the function "setupSheet" and click Run (allow permissions).
 *  3. Deploy → Manage deployments → ✏️ Edit → Version: New version → Deploy.
 *     (Keeps the same /exec URL the website already uses.)
 */
const SPREADSHEET_ID = '11F_TB5IQWi5eK1DZrV7sBK4NOuU_QfC7ErLGMRhADJw';
const SHEET_NAME = 'RSVPs';
const FIELDS = ['name','chapter','position','transport','arrival','departure','accommodation'];
const HEADERS = ['#','Timestamp','Name','Local Organization Chapter','Position','Means of Transportation','Flight / Travel Arrival','Flight / Travel Departure','Accommodation','Status','Notes'];
const WIDTHS  = [44, 150, 200, 210, 170, 200, 210, 210, 210, 120, 220];
const STATUS  = ['New','Confirmed','Pickup arranged','Cancelled'];
const TRANSPORT = ['By air (flight)','By land (private vehicle)','By land (bus / public transport)','By sea (ferry)','Local, already in Cagayan de Oro'];

const BLACK = '#14100a', GOLD = '#d9b35f', CREAM = '#fbf3dc', CREAM2 = '#f3e6c3', INK = '#2a1d0a';

/** Run once from the editor: builds and styles the RSVP sheet. Safe to run again. */
function setupSheet() {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    const first = ss.getSheets()[0];
    if (first.getLastRow() === 0 && first.getName() === 'Sheet1') { sh = first; sh.setName(SHEET_NAME); }
    else sh = ss.insertSheet(SHEET_NAME, 0);
  }

  // Title band
  sh.getRange('A1:K1').merge().setValue('JCI CAGAYAN DE ORO · 77TH INDUCTION & TURNOVER CEREMONIES · RSVP')
    .setBackground(BLACK).setFontColor(GOLD).setFontFamily('Cinzel').setFontSize(14).setFontWeight('bold')
    .setHorizontalAlignment('center').setVerticalAlignment('middle');
  sh.setRowHeight(1, 44);
  sh.getRange('A2:K2').merge()
    .setFormula('="Friday, Feb 19, 2027 · 6:00 PM · Bayanihan, Pearlmont Hotel   |   Total RSVPs: "&MAX(0,COUNTA(C4:C))&"   ·   By air: "&COUNTIF(F4:F,"By air*")')
    .setBackground('#2a1d0c').setFontColor(CREAM).setFontFamily('Josefin Sans').setFontSize(10)
    .setHorizontalAlignment('center').setVerticalAlignment('middle');
  sh.setRowHeight(2, 26);

  // Header row
  sh.getRange(3, 1, 1, HEADERS.length).setValues([HEADERS])
    .setBackground(GOLD).setFontColor(BLACK).setFontWeight('bold').setFontFamily('Josefin Sans')
    .setFontSize(10).setHorizontalAlignment('center').setVerticalAlignment('middle').setWrap(true);
  sh.setRowHeight(3, 34);
  sh.setFrozenRows(3);
  sh.setFrozenColumns(3);
  WIDTHS.forEach((w, i) => sh.setColumnWidth(i + 1, w));

  // Body styling for plenty of rows
  const maxRows = Math.max(sh.getMaxRows(), 503);
  if (sh.getMaxRows() < maxRows) sh.insertRowsAfter(sh.getMaxRows(), maxRows - sh.getMaxRows());
  const body = sh.getRange(4, 1, maxRows - 3, HEADERS.length);
  body.setFontFamily('Josefin Sans').setFontSize(10).setFontColor(INK).setVerticalAlignment('middle').setWrap(true);
  sh.getRange(4, 2, maxRows - 3, 1).setNumberFormat('mmm d, yyyy h:mm am/pm');
  sh.getRange(4, 1, maxRows - 3, 1).setHorizontalAlignment('center');

  // Alternating cream rows
  sh.getBandings().forEach(b => b.remove());
  const band = sh.getRange(3, 1, maxRows - 2, HEADERS.length).applyRowBanding(SpreadsheetApp.BandingTheme.LIGHT_GREY, true, false);
  band.setHeaderRowColor(GOLD).setFirstRowColor(CREAM).setSecondRowColor(CREAM2);

  // Dropdowns
  sh.getRange(4, 6, maxRows - 3, 1).setDataValidation(
    SpreadsheetApp.newDataValidation().requireValueInList(TRANSPORT, true).setAllowInvalid(true).build());
  sh.getRange(4, 10, maxRows - 3, 1).setDataValidation(
    SpreadsheetApp.newDataValidation().requireValueInList(STATUS, true).setAllowInvalid(false).build());

  // Status colours
  const st = sh.getRange(4, 10, maxRows - 3, 1);
  const rule = (txt, bg, fg) => SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo(txt).setBackground(bg).setFontColor(fg).setRanges([st]).build();
  sh.setConditionalFormatRules([
    rule('New', '#fff1c7', '#7a5420'),
    rule('Confirmed', '#d9f2dc', '#1e5b2b'),
    rule('Pickup arranged', '#dbe8f7', '#1f4470'),
    rule('Cancelled', '#f6d6d2', '#8a2a1f')
  ]);

  sh.getRange(3, 1, 1, HEADERS.length).setBorder(true, true, true, true, true, true, BLACK, SpreadsheetApp.BorderStyle.SOLID);
  sh.setHiddenGridlines(true);
  SpreadsheetApp.flush();
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const p = (e && e.parameter) || {};
    if (p.website) return reply({ ok: true }); // spam trap
    if (!p.name || !p.chapter || !p.position) return reply({ ok: false, error: 'missing fields' });

    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    let sh = ss.getSheetByName(SHEET_NAME);
    if (!sh) { setupSheet(); sh = ss.getSheetByName(SHEET_NAME); }

    // First empty row under the header (column C = Name)
    const names = sh.getRange('C4:C').getValues();
    let r = names.findIndex(v => !v[0]); r = (r < 0 ? names.length : r) + 4;
    const num = r - 3;
    sh.getRange(r, 1, 1, 10).setValues([[num, new Date()].concat(FIELDS.map(f => clean(p[f]))).concat(['New'])]);
    return reply({ ok: true });
  } finally {
    lock.releaseLock();
  }
}

function doGet() { return reply({ ok: true, msg: 'RSVP endpoint is live' }); }

// Trim, cap length, and stop spreadsheet formula injection.
function clean(v) {
  let s = String(v || '').trim().slice(0, 300);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

function reply(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
