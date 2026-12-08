/**
 * Google Apps Script for PIP's Academy Consultation Form
 *
 * Target Spreadsheet (shared with pipsacademyteam@gmail.com as writer):
 * https://docs.google.com/spreadsheets/d/1PmpAd-9M1mrvs1jsqP9PTfrE-uwXVA58_yrotQUIYcU/edit
 *
 * One-time deployment (signed in as pipsacademyteam@gmail.com):
 * 1. Open the spreadsheet above and click Extensions -> Apps Script (or go to https://script.google.com).
 * 2. Delete any starter code and paste this entire file.
 * 3. Click Deploy -> New deployment -> Select type: Web app.
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 4. Click Deploy, authorize access, and copy the Web app URL (ends with /exec).
 * 5. Paste that URL into GOOGLE_SHEETS_WEBAPP_URL in
 *    PIP_s_Academy___Market_Education___Institutional_Account_Management.html.
 */

const SPREADSHEET_ID = '1PmpAd-9M1mrvs1jsqP9PTfrE-uwXVA58_yrotQUIYcU';
const SHEET_NAME = 'Consultations';
const HEADERS = [
  'Timestamp',
  'Full Name',
  'WhatsApp Number or Email',
  'Preferred / Existing Broker',
  'Service / Account Management Tier',
  'Goals or Questions'
];

function getOrCreateSheet_() {
  const spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);
  let sheet = spreadsheet.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = spreadsheet.getActiveSheet();
    sheet.setName(SHEET_NAME);
  }
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);

  try {
    const params = (e && e.parameter) ? e.parameter : {};
    const sheet = getOrCreateSheet_();

    const row = [
      params.submittedAt ? new Date(params.submittedAt) : new Date(),
      params.fullName || '',
      params.contactHandle || '',
      params.selectedBroker || '',
      params.selectedService || '',
      params.enquiryMessage || ''
    ];

    sheet.appendRow(row);

    return ContentService
      .createTextOutput(JSON.stringify({ status: 'ok' }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ status: 'error', message: err.message }))
      .setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}
