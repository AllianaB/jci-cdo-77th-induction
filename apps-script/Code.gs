/**
 * JCI Cagayan de Oro · 77th Induction RSVP → Google Sheet
 * Sheet: "Oro Induction" (Sheet1)
 * Deploy: Deploy > New deployment > Web app
 *   Execute as: Me   ·   Who has access: Anyone
 * Paste the web app URL into SHEET_URL in index.html.
 */
const SPREADSHEET_ID = '11F_TB5IQWi5eK1DZrV7sBK4NOuU_QfC7ErLGMRhADJw';
const SHEET_NAME = 'Sheet1';
const FIELDS = ['name','chapter','position','transport','arrival','departure','accommodation'];
const HEADERS = ['Timestamp','Name','Local Organization Chapter','Position','Means of Transportation','Flight/Travel Arrival','Flight/Travel Departure','Accommodation'];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const p = (e && e.parameter) || {};
    if (p.website) return reply({ ok: true }); // spam trap
    if (!p.name || !p.chapter || !p.position) return reply({ ok: false, error: 'missing fields' });

    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    const sh = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
    if (sh.getLastRow() === 0) {
      sh.appendRow(HEADERS);
      sh.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold').setBackground('#1a1209').setFontColor('#f6e1a0');
      sh.setFrozenRows(1);
    }
    sh.appendRow([new Date()].concat(FIELDS.map(f => clean(p[f]))));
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
