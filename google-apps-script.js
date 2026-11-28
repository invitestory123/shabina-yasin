/**
 * Google Apps Script Web App to automatically log wedding RSVPs into a Google Sheet.
 *
 * Setup:
 * 1. Create a Google Sheet (e.g. "Shabina & Yasin Wedding RSVPs").
 * 2. Open Extensions -> Apps Script and paste this file's contents.
 * 3. Click Deploy -> New deployment -> Web app:
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 4. Copy the Web App URL and paste it into `GOOGLE_SHEETS_WEBHOOK_URL` inside `app.js`.
 */

function doPost(e) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();

  if (sheet.getLastRow() === 0) {
    sheet.appendRow(["Timestamp", "Guest Name", "Mobile Number", "Status", "Guests", "Events Attending"]);
    sheet.getRange(1, 1, 1, 6).setFontWeight("bold");
  }

  var data = JSON.parse(e.postData.contents || "{}");

  sheet.appendRow([
    data.timestamp || new Date().toISOString(),
    data.name || "",
    data.phone || "",
    data.status || "",
    data.guests || 0,
    data.events || ""
  ]);

  return ContentService
    .createTextOutput(JSON.stringify({ ok: true }))
    .setMimeType(ContentService.MimeType.JSON);
}
