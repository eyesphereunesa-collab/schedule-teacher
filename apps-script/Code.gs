/**
 * Backend API & Generator Template Spreadsheet Otomatis
 * Dashboard Jadwal Mengajar
 *
 * Cara pakai singkat:
 * 1. Tempel seluruh isi file ini ke editor Google Apps Script (Extensions > Apps Script
 *    dari Google Sheet, atau buat project baru di https://script.google.com).
 * 2. Jalankan fungsi `setupTemplate` sekali untuk otomatis membuat sheet `Jadwal`, `Guru`, `Murid`,
 *    lengkap dengan header, dropdown validasi, format kolom, dan data contoh.
 * 3. Deploy > New deployment > Web app (Execute as: Me, Who has access: Anyone).
 * 4. Salin URL `/exec` lalu tempel ke `CONFIG.API_URL` di `dashboard-jadwal-mengajar.html`.
 */

// Opsional: isi ID Spreadsheet jika script standalone ingin menunjuk ke file tertentu.
// Jika kosong:
// - Saat dibuka dari Spreadsheet (bound script), otomatis memakai spreadsheet aktif.
// - Saat dijalankan standalone, `setupTemplate()` otomatis membuat spreadsheet baru
//   bernama "Database Jadwal Mengajar" dan menyimpan ID-nya di ScriptProperties.
const SPREADSHEET_ID = '';

const SHEET_NAMES = {
  SCHEDULE: 'Jadwal',
  TEACHERS: 'Guru',
  STUDENTS: 'Murid',
};

const DAYS_LIST = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
const DEFAULT_HOURS = ['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00'];
const FALLBACK_COLORS = ['#4f46e5', '#0ea5a4', '#e11d74', '#f59e0b', '#7c3aed', '#16a34a', '#2563eb', '#dc2626'];
const PROP_KEY_SS_ID = 'JADWAL_SPREADSHEET_ID';
const MAX_DROPDOWN_ROWS = 500;

const HEADERS = {
  TEACHERS: ['ID Guru', 'Nama Guru', 'Warna', 'Bidang / Mapel', 'Kontak', 'Status'],
  STUDENTS: ['ID Murid', 'Nama Murid', 'Kelas / Level', 'Orang Tua / Wali', 'Kontak', 'Status'],
  SCHEDULE: ['ID Jadwal', 'Hari', 'Jam Mulai', 'Nama Murid', 'Materi', 'Nama Guru', 'Status', 'Catatan'],
};

const SAMPLE_TEACHERS = [
  ['G-001', 'Bu Rina', '#4f46e5', 'Matematika', '0812-1001-0001', 'Aktif'],
  ['G-002', 'Pak Andi', '#0ea5a4', 'Bahasa Inggris', '0812-1001-0002', 'Aktif'],
  ['G-003', 'Bu Sinta', '#e11d74', 'Kimia / Biologi / Bahasa Indonesia', '0812-1001-0003', 'Aktif'],
  ['G-004', 'Pak Budi', '#f59e0b', 'Fisika / Pemrograman', '0812-1001-0004', 'Aktif'],
];

const SAMPLE_STUDENTS = [
  ['M-001', 'Alya Putri', 'SMA Kelas 11', 'Ibu Dewi', '0813-2001-0001', 'Aktif'],
  ['M-002', 'Raka Pratama', 'SMA Kelas 10', 'Bapak Hendra', '0813-2001-0002', 'Aktif'],
  ['M-003', 'Dimas Saputra', 'SMA Kelas 12', 'Ibu Lestari', '0813-2001-0003', 'Aktif'],
  ['M-004', 'Nadia Safitri', 'SMP Kelas 9', 'Bapak Agus', '0813-2001-0004', 'Aktif'],
  ['M-005', 'Fikri Ramadhan', 'SMA Kelas 10', 'Ibu Maya', '0813-2001-0005', 'Aktif'],
  ['M-006', 'Salsa Amelia', 'SMP Kelas 8', 'Bapak Rudi', '0813-2001-0006', 'Aktif'],
  ['M-007', 'Bima Adi', 'SMK Kelas 11', 'Ibu Sari', '0813-2001-0007', 'Aktif'],
  ['M-008', 'Citra Lestari', 'SMA Kelas 11', 'Bapak Wahyu', '0813-2001-0008', 'Aktif'],
  ['M-009', 'Gilang Mahesa', 'SMA Kelas 12', 'Ibu Nina', '0813-2001-0009', 'Aktif'],
  ['M-010', 'Hana Wijaya', 'SMP Kelas 9', 'Bapak Anton', '0813-2001-0010', 'Aktif'],
  ['M-011', 'Farah Nabila', 'SMA Kelas 10', 'Ibu Rini', '0813-2001-0011', 'Aktif'],
];

const SAMPLE_SCHEDULE = [
  ['J-001', 'Senin', '09:00', 'Alya Putri', 'Matematika', 'Bu Rina', 'Aktif', ''],
  ['J-002', 'Senin', '09:00', 'Raka Pratama', 'Bahasa Inggris', 'Pak Andi', 'Aktif', ''],
  ['J-003', 'Senin', '10:00', 'Dimas Saputra', 'Fisika', 'Pak Budi', 'Aktif', ''],
  ['J-004', 'Senin', '13:00', 'Nadia Safitri', 'Kimia', 'Bu Sinta', 'Aktif', ''],
  ['J-005', 'Senin', '13:00', 'Fikri Ramadhan', 'Matematika', 'Bu Rina', 'Aktif', ''],
  ['J-006', 'Senin', '15:00', 'Salsa Amelia', 'Bahasa Indonesia', 'Bu Sinta', 'Aktif', ''],
  ['J-007', 'Selasa', '09:00', 'Bima Adi', 'Python Dasar', 'Pak Budi', 'Aktif', ''],
  ['J-008', 'Selasa', '10:00', 'Alya Putri', 'Bahasa Inggris', 'Pak Andi', 'Aktif', ''],
  ['J-009', 'Selasa', '10:00', 'Citra Lestari', 'Biologi', 'Bu Sinta', 'Aktif', ''],
  ['J-010', 'Selasa', '14:00', 'Raka Pratama', 'Matematika', 'Bu Rina', 'Aktif', ''],
  ['J-011', 'Selasa', '16:00', 'Gilang Mahesa', 'Fisika', 'Pak Budi', 'Aktif', ''],
  ['J-012', 'Rabu', '09:00', 'Nadia Safitri', 'Matematika', 'Bu Rina', 'Aktif', ''],
  ['J-013', 'Rabu', '09:00', 'Dimas Saputra', 'Bahasa Inggris', 'Pak Andi', 'Aktif', ''],
  ['J-014', 'Rabu', '09:00', 'Citra Lestari', 'Kimia', 'Bu Sinta', 'Aktif', ''],
  ['J-015', 'Rabu', '11:00', 'Hana Wijaya', 'Bahasa Indonesia', 'Bu Sinta', 'Aktif', ''],
  ['J-016', 'Rabu', '15:00', 'Bima Adi', 'Web Programming', 'Pak Budi', 'Aktif', ''],
  ['J-017', 'Rabu', '17:00', 'Farah Nabila', 'Matematika', 'Bu Rina', 'Aktif', ''],
  ['J-018', 'Kamis', '10:00', 'Gilang Mahesa', 'Bahasa Inggris', 'Pak Andi', 'Aktif', ''],
  ['J-019', 'Kamis', '10:00', 'Salsa Amelia', 'Matematika', 'Bu Rina', 'Aktif', ''],
  ['J-020', 'Kamis', '13:00', 'Hana Wijaya', 'Biologi', 'Bu Sinta', 'Aktif', ''],
  ['J-021', 'Kamis', '14:00', 'Fikri Ramadhan', 'Fisika', 'Pak Budi', 'Aktif', ''],
  ['J-022', 'Kamis', '16:00', 'Farah Nabila', 'Bahasa Inggris', 'Pak Andi', 'Aktif', ''],
  ['J-023', 'Jumat', '09:00', 'Alya Putri', 'Kimia', 'Bu Sinta', 'Aktif', ''],
  ['J-024', 'Jumat', '11:00', 'Raka Pratama', 'Python Dasar', 'Pak Budi', 'Aktif', ''],
  ['J-025', 'Jumat', '11:00', 'Citra Lestari', 'Matematika', 'Bu Rina', 'Aktif', ''],
  ['J-026', 'Jumat', '15:00', 'Dimas Saputra', 'Matematika', 'Bu Rina', 'Aktif', ''],
  ['J-027', 'Jumat', '15:00', 'Nadia Safitri', 'Bahasa Inggris', 'Pak Andi', 'Aktif', ''],
  ['J-028', 'Sabtu', '09:00', 'Fikri Ramadhan', 'Bahasa Inggris', 'Pak Andi', 'Aktif', ''],
  ['J-029', 'Sabtu', '10:00', 'Bima Adi', 'Matematika', 'Bu Rina', 'Aktif', ''],
  ['J-030', 'Sabtu', '10:00', 'Hana Wijaya', 'Fisika', 'Pak Budi', 'Aktif', ''],
  ['J-031', 'Sabtu', '13:00', 'Gilang Mahesa', 'Kimia', 'Bu Sinta', 'Aktif', ''],
];

/**
 * Menambahkan menu khusus saat Spreadsheet dibuka.
 */
function onOpen() {
  try {
    const ui = SpreadsheetApp.getUi();
    ui.createMenu('📚 Jadwal Mengajar')
      .addItem('Buat / Perbarui Template', 'setupTemplate')
      .addItem('Reset dengan Data Contoh', 'resetTemplateWithSampleData')
      .addSeparator()
      .addItem('Cek Ringkasan Data API', 'previewApiSummary')
      .addToUi();
  } catch (err) {
    Logger.log('onOpen dilewati (tidak ada UI aktif): ' + err.message);
  }
}

/**
 * Membuat atau memperbarui struktur template spreadsheet (Guru, Murid, Jadwal)
 * tanpa menghapus data yang sudah diisi pengguna.
 */
function setupTemplate() {
  return applyTemplate_(false);
}

/**
 * Mengisi ulang seluruh sheet dengan data contoh awal (menimpa data yang ada).
 */
function resetTemplateWithSampleData() {
  const ui = getUiSafe_();
  if (ui) {
    const resp = ui.alert(
      'Reset Data Contoh',
      'Semua data di sheet Jadwal, Guru, dan Murid akan diganti dengan data contoh awal. Lanjutkan?',
      ui.ButtonSet.YES_NO
    );
    if (resp !== ui.Button.YES) {
      return null;
    }
  }
  return applyTemplate_(true);
}

/**
 * Menampilkan ringkasan data yang akan dikirim oleh endpoint API.
 */
function previewApiSummary() {
  const ss = getSpreadsheet_();
  const payload = buildApiPayload_(ss, { action: 'all', includeInactive: false });
  const msg =
    'Spreadsheet: ' + payload.spreadsheetName + '\n' +
    'Total Guru: ' + payload.teachers.length + '\n' +
    'Total Murid: ' + payload.students.length + '\n' +
    'Total Jadwal Aktif: ' + payload.schedule.length + '\n\n' +
    'URL Spreadsheet:\n' + ss.getUrl();

  const ui = getUiSafe_();
  if (ui) {
    ui.alert('Ringkasan Data API', msg, ui.ButtonSet.OK);
  } else {
    Logger.log(msg);
  }
  return payload;
}

/**
 * Endpoint HTTP GET untuk Web App Apps Script.
 * Query params opsional:
 * - action: 'all' (default) | 'teachers' | 'students' | 'schedule'
 * - includeInactive: 'true' untuk menyertakan jadwal nonaktif/libur
 * - callback: nama fungsi untuk JSONP
 */
function doGet(e) {
  const params = (e && e.parameter) ? e.parameter : {};
  const action = String(params.action || 'all').toLowerCase().trim();
  const includeInactive = String(params.includeInactive || '').toLowerCase() === 'true';
  const callback = params.callback ? String(params.callback).trim() : '';

  try {
    const ss = getSpreadsheet_();
    const payload = buildApiPayload_(ss, { action: action, includeInactive: includeInactive });
    return createJsonResponse_(payload, callback);
  } catch (err) {
    return createJsonResponse_({
      ok: false,
      error: err && err.message ? err.message : String(err),
    }, callback);
  }
}

/* ============================================================================
 * INTERNAL: GENERATOR TEMPLATE & STYLING
 * ============================================================================ */

function applyTemplate_(forceReset) {
  const ss = getOrCreateSpreadsheet_();

  const teachersSheet = ensureSheet_(ss, SHEET_NAMES.TEACHERS);
  const studentsSheet = ensureSheet_(ss, SHEET_NAMES.STUDENTS);
  const scheduleSheet = ensureSheet_(ss, SHEET_NAMES.SCHEDULE);

  setupMasterSheet_(teachersSheet, HEADERS.TEACHERS, SAMPLE_TEACHERS, forceReset, {
    widths: [95, 180, 110, 240, 150, 110],
    statusCol: 6,
    colorCol: 3,
  });

  setupMasterSheet_(studentsSheet, HEADERS.STUDENTS, SAMPLE_STUDENTS, forceReset, {
    widths: [95, 190, 140, 170, 150, 110],
    statusCol: 6,
  });

  setupScheduleSheet_(scheduleSheet, teachersSheet, studentsSheet, forceReset);

  reorderAndCleanupSheets_(ss, [SHEET_NAMES.SCHEDULE, SHEET_NAMES.TEACHERS, SHEET_NAMES.STUDENTS]);

  const url = ss.getUrl();
  Logger.log('Template siap! URL Spreadsheet: ' + url);
  const ui = getUiSafe_();
  if (ui) {
    ui.alert(
      'Template Siap',
      'Sheet Jadwal, Guru, dan Murid berhasil disiapkan.\n\nLangkah berikutnya: Deploy > New deployment > Web app untuk mendapatkan URL API.',
      ui.ButtonSet.OK
    );
  }
  return url;
}

function setupMasterSheet_(sheet, headers, sampleRows, forceReset, opts) {
  const options = opts || {};
  if (forceReset) {
    sheet.clear();
  }

  const hasData = sheet.getLastRow() > 1;
  if (forceReset || sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  } else {
    // Pastikan header baris 1 selalu sesuai
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  }

  if ((forceReset || !hasData) && sampleRows.length > 0) {
    sheet.getRange(2, 1, sampleRows.length, headers.length).setValues(sampleRows);
  }

  // Format kolom teks untuk warna / kontak agar tidak diubah otomatis oleh Sheets
  if (options.colorCol) {
    sheet.getRange(2, options.colorCol, MAX_DROPDOWN_ROWS, 1).setNumberFormat('@');
  }
  sheet.getRange(2, 5, MAX_DROPDOWN_ROWS, 1).setNumberFormat('@');

  styleHeaderAndBanding_(sheet, headers.length, options.widths || []);

  if (options.statusCol) {
    const statusRule = SpreadsheetApp.newDataValidation()
      .requireValueInList(['Aktif', 'Nonaktif'], true)
      .setAllowInvalid(true)
      .build();
    sheet.getRange(2, options.statusCol, MAX_DROPDOWN_ROWS, 1).setDataValidation(statusRule);
  }

  if (options.colorCol) {
    applyColorSwatches_(sheet, options.colorCol);
  }
}

function setupScheduleSheet_(sheet, teachersSheet, studentsSheet, forceReset) {
  const headers = HEADERS.SCHEDULE;
  if (forceReset) {
    sheet.clear();
  }

  const hasData = sheet.getLastRow() > 1;
  sheet.getRange(1, 1, 1, headers.length).setValues([headers]);

  // Format kolom Jam Mulai sebagai teks biasa sebelum menulis nilai "09:00"
  sheet.getRange(2, 3, MAX_DROPDOWN_ROWS, 1).setNumberFormat('@');

  if ((forceReset || !hasData) && SAMPLE_SCHEDULE.length > 0) {
    sheet.getRange(2, 1, SAMPLE_SCHEDULE.length, headers.length).setValues(SAMPLE_SCHEDULE);
  }

  styleHeaderAndBanding_(sheet, headers.length, [95, 110, 105, 190, 190, 160, 110, 220]);

  // Data validation untuk Hari, Jam Mulai, Nama Murid, Nama Guru, Status
  const dayRule = SpreadsheetApp.newDataValidation()
    .requireValueInList(DAYS_LIST, true)
    .setAllowInvalid(false)
    .build();
  sheet.getRange(2, 2, MAX_DROPDOWN_ROWS, 1).setDataValidation(dayRule);

  const hourRule = SpreadsheetApp.newDataValidation()
    .requireValueInList(DEFAULT_HOURS, true)
    .setAllowInvalid(true)
    .build();
  sheet.getRange(2, 3, MAX_DROPDOWN_ROWS, 1).setDataValidation(hourRule);

  const studentRule = SpreadsheetApp.newDataValidation()
    .requireValueInRange(studentsSheet.getRange(2, 2, MAX_DROPDOWN_ROWS, 1), true)
    .setAllowInvalid(true)
    .build();
  sheet.getRange(2, 4, MAX_DROPDOWN_ROWS, 1).setDataValidation(studentRule);

  const teacherRule = SpreadsheetApp.newDataValidation()
    .requireValueInRange(teachersSheet.getRange(2, 2, MAX_DROPDOWN_ROWS, 1), true)
    .setAllowInvalid(true)
    .build();
  sheet.getRange(2, 6, MAX_DROPDOWN_ROWS, 1).setDataValidation(teacherRule);

  const statusRule = SpreadsheetApp.newDataValidation()
    .requireValueInList(['Aktif', 'Libur', 'Selesai'], true)
    .setAllowInvalid(true)
    .build();
  sheet.getRange(2, 7, MAX_DROPDOWN_ROWS, 1).setDataValidation(statusRule);
}

function styleHeaderAndBanding_(sheet, colCount, widths) {
  sheet.setFrozenRows(1);
  const headerRange = sheet.getRange(1, 1, 1, colCount);
  headerRange
    .setBackground('#4f46e5')
    .setFontColor('#ffffff')
    .setFontWeight('bold')
    .setVerticalAlignment('middle');
  sheet.setRowHeight(1, 34);

  if (typeof sheet.getBandings === 'function') {
    const existingBandings = sheet.getBandings();
    for (let i = 0; i < existingBandings.length; i++) {
      existingBandings[i].remove();
    }
    const bandRange = sheet.getRange(1, 1, Math.max(sheet.getLastRow(), 20), colCount);
    bandRange.applyRowBanding(SpreadsheetApp.BandingTheme.LIGHT_GREY, true, false);
  }

  for (let i = 0; i < widths.length; i++) {
    if (widths[i]) {
      sheet.setColumnWidth(i + 1, widths[i]);
    }
  }
}

function applyColorSwatches_(sheet, colorCol) {
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return;
  const range = sheet.getRange(2, colorCol, lastRow - 1, 1);
  const values = range.getValues();
  for (let i = 0; i < values.length; i++) {
    const raw = String(values[i][0] || '').trim();
    if (/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(raw)) {
      const cell = sheet.getRange(i + 2, colorCol);
      cell.setBackground(raw);
      cell.setFontColor(isDarkHex_(raw) ? '#ffffff' : '#1e2433');
    }
  }
}

function ensureSheet_(ss, name) {
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
  }
  return sheet;
}

function reorderAndCleanupSheets_(ss, orderedNames) {
  for (let i = 0; i < orderedNames.length; i++) {
    const sh = ss.getSheetByName(orderedNames[i]);
    if (sh) {
      ss.setActiveSheet(sh);
      ss.moveActiveSheet(i + 1);
    }
  }

  const allSheets = ss.getSheets();
  for (let i = 0; i < allSheets.length; i++) {
    const sh = allSheets[i];
    const name = sh.getName();
    const isDefaultSheet = name === 'Sheet1' || name === 'Lembar1' || name === 'Untitled sheet';
    if (isDefaultSheet && allSheets.length > orderedNames.length && sh.getLastRow() === 0) {
      ss.deleteSheet(sh);
    }
  }

  const first = ss.getSheetByName(orderedNames[0]);
  if (first) {
    ss.setActiveSheet(first);
  }
}

/* ============================================================================
 * INTERNAL: RESOLUSI SPREADSHEET & PARSING API
 * ============================================================================ */

function getSpreadsheet_() {
  if (SPREADSHEET_ID) {
    return SpreadsheetApp.openById(SPREADSHEET_ID);
  }
  const active = SpreadsheetApp.getActiveSpreadsheet();
  if (active) {
    return active;
  }
  const savedId = PropertiesService.getScriptProperties().getProperty(PROP_KEY_SS_ID);
  if (savedId) {
    return SpreadsheetApp.openById(savedId);
  }
  throw new Error(
    'Spreadsheet belum terhubung. Jalankan fungsi `setupTemplate` terlebih dahulu dari editor Apps Script, atau isi konstanta SPREADSHEET_ID.'
  );
}

function getOrCreateSpreadsheet_() {
  if (SPREADSHEET_ID) {
    return SpreadsheetApp.openById(SPREADSHEET_ID);
  }
  const active = SpreadsheetApp.getActiveSpreadsheet();
  if (active) {
    return active;
  }
  const props = PropertiesService.getScriptProperties();
  const savedId = props.getProperty(PROP_KEY_SS_ID);
  if (savedId) {
    try {
      return SpreadsheetApp.openById(savedId);
    } catch (err) {
      Logger.log('Spreadsheet tersimpan tidak dapat dibuka, membuat baru: ' + err.message);
    }
  }
  const created = SpreadsheetApp.create('Database Jadwal Mengajar');
  props.setProperty(PROP_KEY_SS_ID, created.getId());
  Logger.log('Spreadsheet baru dibuat: ' + created.getUrl());
  return created;
}

function buildApiPayload_(ss, opts) {
  const action = opts && opts.action ? opts.action : 'all';
  const includeInactive = Boolean(opts && opts.includeInactive);
  const tz = ss.getSpreadsheetTimeZone() || 'Asia/Jakarta';

  const teachers = (action === 'all' || action === 'teachers') ? readTeachers_(ss) : [];
  const students = (action === 'all' || action === 'students') ? readStudents_(ss) : [];
  const schedule = (action === 'all' || action === 'schedule') ? readSchedule_(ss, tz, includeInactive) : [];

  const result = {
    ok: true,
    updatedAt: new Date().toISOString(),
    spreadsheetName: ss.getName(),
  };

  if (action === 'all' || action === 'teachers') result.teachers = teachers;
  if (action === 'all' || action === 'students') result.students = students;
  if (action === 'all' || action === 'schedule') result.schedule = schedule;

  return result;
}

function readTeachers_(ss) {
  const sheet = ss.getSheetByName(SHEET_NAMES.TEACHERS);
  if (!sheet || sheet.getLastRow() < 2) return [];
  const rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, HEADERS.TEACHERS.length).getValues();
  const list = [];

  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    const name = cleanStr_(r[1]);
    if (!name) continue;
    list.push({
      id: cleanStr_(r[0]) || 'G-' + padNum_(i + 1, 3),
      name: name,
      color: normalizeColor_(r[2], list.length),
      subject: cleanStr_(r[3]),
      contact: cleanStr_(r[4]),
      status: cleanStr_(r[5]) || 'Aktif',
    });
  }
  return list;
}

function readStudents_(ss) {
  const sheet = ss.getSheetByName(SHEET_NAMES.STUDENTS);
  if (!sheet || sheet.getLastRow() < 2) return [];
  const rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, HEADERS.STUDENTS.length).getValues();
  const list = [];

  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    const name = cleanStr_(r[1]);
    if (!name) continue;
    list.push({
      id: cleanStr_(r[0]) || 'M-' + padNum_(i + 1, 3),
      name: name,
      level: cleanStr_(r[2]),
      parent: cleanStr_(r[3]),
      contact: cleanStr_(r[4]),
      status: cleanStr_(r[5]) || 'Aktif',
    });
  }
  return list;
}

function readSchedule_(ss, tz, includeInactive) {
  const sheet = ss.getSheetByName(SHEET_NAMES.SCHEDULE);
  if (!sheet || sheet.getLastRow() < 2) return [];
  const rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, HEADERS.SCHEDULE.length).getValues();
  const list = [];

  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    const dayIdx = parseDay_(r[1]);
    const hour = parseHour_(r[2], tz);
    const student = cleanStr_(r[3]);
    const subject = cleanStr_(r[4]);
    const teacher = cleanStr_(r[5]);
    const status = cleanStr_(r[6]) || 'Aktif';
    const notes = cleanStr_(r[7]);

    if (dayIdx < 0 || hour === null || !student || !teacher) continue;

    const statusLower = status.toLowerCase();
    const isInactive = statusLower === 'libur' || statusLower === 'batal' || statusLower === 'nonaktif';
    if (!includeInactive && isInactive) continue;

    list.push({
      id: cleanStr_(r[0]) || 'J-' + padNum_(i + 1, 3),
      day: dayIdx,
      dayName: DAYS_LIST[dayIdx],
      hour: hour,
      student: student,
      subject: subject || '-',
      teacher: teacher,
      status: status,
      notes: notes,
    });
  }
  return list;
}

function parseDay_(val) {
  if (typeof val === 'number' && !isNaN(val)) {
    const n = Math.floor(val);
    return n >= 0 && n <= 6 ? n : -1;
  }
  const s = cleanStr_(val).toLowerCase();
  if (!s) return -1;
  if (/^[0-6]$/.test(s)) return Number(s);

  const map = {
    senin: 0, mon: 0, monday: 0,
    selasa: 1, tue: 1, tuesday: 1,
    rabu: 2, wed: 2, wednesday: 2,
    kamis: 3, thu: 3, thursday: 3,
    jumat: 4, "jum'at": 4, fri: 4, friday: 4,
    sabtu: 5, sat: 5, saturday: 5,
    minggu: 6, ahad: 6, sun: 6, sunday: 6,
  };
  return Object.prototype.hasOwnProperty.call(map, s) ? map[s] : -1;
}

function parseHour_(val, tz) {
  if (val === '' || val === null || val === undefined) return null;

  if (Object.prototype.toString.call(val) === '[object Date]' && !isNaN(val.getTime())) {
    const hStr = Utilities.formatDate(val, tz || 'Asia/Jakarta', 'H');
    const h = Number(hStr);
    return h >= 0 && h <= 23 ? h : null;
  }

  if (typeof val === 'number' && !isNaN(val)) {
    // Pecahan hari Google Sheets (misal 0.375 untuk 09:00)
    if (val >= 0 && val < 1) {
      const h = Math.round(val * 24);
      return h >= 0 && h <= 23 ? h : null;
    }
    const h = Math.floor(val);
    return h >= 0 && h <= 23 ? h : null;
  }

  const s = cleanStr_(val);
  const match = s.match(/^(\d{1,2})(?:[:.](\d{2}))?/);
  if (!match) return null;
  const hour = Number(match[1]);
  return hour >= 0 && hour <= 23 ? hour : null;
}

function normalizeColor_(val, fallbackIndex) {
  const s = cleanStr_(val);
  if (/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(s)) {
    return s.toLowerCase();
  }
  return FALLBACK_COLORS[fallbackIndex % FALLBACK_COLORS.length];
}

function isDarkHex_(hex) {
  let clean = hex.replace('#', '');
  if (clean.length === 3) {
    clean = clean[0] + clean[0] + clean[1] + clean[1] + clean[2] + clean[2];
  }
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance < 0.55;
}

function cleanStr_(val) {
  if (val === null || val === undefined) return '';
  return String(val).trim();
}

function padNum_(num, size) {
  return String(num).padStart(size, '0');
}

function createJsonResponse_(obj, callback) {
  const json = JSON.stringify(obj);
  if (callback && /^[a-zA-Z_$][0-9a-zA-Z_$.]*$/.test(callback)) {
    return ContentService.createTextOutput(callback + '(' + json + ');')
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return ContentService.createTextOutput(json)
    .setMimeType(ContentService.MimeType.JSON);
}

function getUiSafe_() {
  try {
    return SpreadsheetApp.getUi();
  } catch (err) {
    return null;
  }
}
