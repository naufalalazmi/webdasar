/**
 * Wedding RSVP Google Sheets backend.
 * Create a Google Sheet, paste this into Extensions > Apps Script.
 * Set Script Property SPREADSHEET_ID, run setupSheet(), then deploy as Web App:
 * Execute as Me; Who has access: Anyone.
 */
const TAB = "RSVP";
const COLUMNS = ["Timestamp", "Nama", "Kehadiran", "Jumlah Tamu", "Ucapan"];

function setupSheet() {
  const id = PropertiesService.getScriptProperties().getProperty("SPREADSHEET_ID");
  if (!id) throw new Error("Set Script Property SPREADSHEET_ID first.");
  const ss = SpreadsheetApp.openById(id);
  let sh = ss.getSheetByName(TAB);
  if (!sh) sh = ss.insertSheet(TAB);
  if (sh.getLastRow() === 0) {
    sh.appendRow(COLUMNS);
    sh.setFrozenRows(1);
    sh.getRange(1,1,1,COLUMNS.length).setFontWeight("bold");
  }
  return ss.getUrl();
}

function doGet(e) {
  if (!e || !e.parameter || e.parameter.action !== "list") return out_(e, {ok:true,message:"Wedding RSVP API ready."});
  try {
    const sh = sheet_(), last = sh.getLastRow();
    if (last < 2) return out_(e, {ok:true,data:[]});
    const limit = Math.min(Math.max(Number(e.parameter.limit || 30),1),100);
    const first = Math.max(2,last-limit+1);
    const values = sh.getRange(first,1,last-first+1,COLUMNS.length).getDisplayValues();
    const data = values.map(r => ({timestamp:r[0],name:r[1],attendance:r[2],guestCount:r[3],message:r[4]}));
    return out_(e,{ok:true,data});
  } catch(err) { return out_(e,{ok:false,error:String(err)}); }
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const raw = e && e.postData && e.postData.contents;
    if (!raw || raw.length > 10000) throw new Error("Invalid request.");
    const v = JSON.parse(raw);
    if (v.website) return json_({ok:true});
    const name = clean_(v.name,100);
    const attendance = v.attendance === "Hadir" ? "Hadir" : v.attendance === "Tidak hadir" ? "Tidak hadir" : "";
    const message = clean_(v.message,1000);
    let guests = Number(v.guestCount || 0);
    if (!name || !attendance || !Number.isInteger(guests) || guests < 0 || guests > 5) throw new Error("Please check RSVP fields.");
    if (attendance === "Tidak hadir") guests = 0;
    if (attendance === "Hadir" && guests < 1) guests = 1;
    sheet_().appendRow([new Date(),name,attendance,guests,message]);
    return json_({ok:true});
  } catch(err) { return json_({ok:false,error:String(err)}); }
  finally { try { lock.releaseLock(); } catch(ignore) {} }
}

function sheet_() {
  const id = PropertiesService.getScriptProperties().getProperty("SPREADSHEET_ID");
  if (!id) throw new Error("Missing Script Property SPREADSHEET_ID.");
  const ss = SpreadsheetApp.openById(id);
  let sh = ss.getSheetByName(TAB);
  if (!sh) { sh = ss.insertSheet(TAB); sh.appendRow(COLUMNS); sh.setFrozenRows(1); }
  return sh;
}
function clean_(v,max) { return String(v || "").replace(/[<>]/g,"").trim().slice(0,max); }
function json_(v) { return ContentService.createTextOutput(JSON.stringify(v)).setMimeType(ContentService.MimeType.JSON); }
function out_(e,v) {
  const cb = e && e.parameter && e.parameter.callback;
  if (cb && /^[A-Za-z_$][0-9A-Za-z_$]*$/.test(cb))
    return ContentService.createTextOutput(cb+"("+JSON.stringify(v)+");").setMimeType(ContentService.MimeType.JAVASCRIPT);
  return json_(v);
}