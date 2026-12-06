# Dashboard Jadwal Mengajar

Frontend dashboard statis ([dashboard-jadwal-mengajar.html](dashboard-jadwal-mengajar.html)) yang membaca data **Jadwal**, **Guru**, dan **Murid** dari **Google Sheets** melalui **Google Apps Script Web App**, siap diunggah ke **Vercel**.

---

## Struktur Proyek

- `apps-script/Code.gs` — Script Google Apps Script (generator template spreadsheet otomatis + Web App JSON API).
- `dashboard-jadwal-mengajar.html` — UI dashboard (Grid Mingguan, Daftar per Jam, Data Guru, Data Murid).
- `vercel.json` & `.vercelignore` — Konfigurasi agar halaman utama (`/`) di Vercel langsung membuka `dashboard-jadwal-mengajar.html`.

---

## Langkah 1: Pasang Apps Script & Buat Template Spreadsheet Otomatis

Ada dua cara (pilih salah satu):

### Cara A — Dari Google Sheets baru (disarankan)
1. Buat Google Sheet baru di [Google Sheets](https://sheets.google.com).
2. Buka menu **Extensions > Apps Script** (**Ekstensi > Apps Script**).
3. Hapus kode bawaan di `Code.gs`, lalu salin-tempel seluruh isi file `apps-script/Code.gs`.
4. Klik **Save** (`Ctrl+S`).
5. Di dropdown fungsi di bagian atas editor, pilih **`setupTemplate`** lalu klik **Run** (berikan izin akses saat diminta Google).
6. Selesai! Spreadsheet otomatis terisi 3 tab lengkap dengan header, format teks, dropdown validasi, warna guru, dan data contoh:
   - **`Jadwal`** (`ID Jadwal | Hari | Jam Mulai | Nama Murid | Materi | Nama Guru | Status | Catatan`)
   - **`Guru`** (`ID Guru | Nama Guru | Warna | Bidang / Mapel | Kontak | Status`)
   - **`Murid`** (`ID Murid | Nama Murid | Kelas / Level | Orang Tua / Wali | Kontak | Status`)

### Cara B — Langsung dari script.google.com (Standalone)
1. Buat project baru di [script.google.com](https://script.google.com), tempel isi `apps-script/Code.gs`, dan simpan.
2. Jalankan fungsi **`setupTemplate`**. Script otomatis membuat spreadsheet baru bernama **"Database Jadwal Mengajar"** dan menyimpan ID-nya.
3. Cek **Execution log** untuk melihat link Spreadsheet yang baru dibuat.

> **Catatan:** Menjalankan `setupTemplate` lagi di kemudian hari **aman** dan tidak menimpa data yang sudah Anda isi. Jika ingin mengembalikan semua sheet ke data contoh awal, gunakan menu di Spreadsheet: **`📚 Jadwal Mengajar > Reset dengan Data Contoh`**.

---

## Langkah 2: Deploy Apps Script sebagai Web App (API)

1. Di editor Apps Script, klik **Deploy > New deployment**.
2. Pada ikon gear (*Select type*), pilih **Web app**.
3. Atur:
   - **Execute as**: `Me`
   - **Who has access**: `Anyone` *(agar frontend di Vercel bisa mengambil JSON tanpa login Google)*
4. Klik **Deploy**, lalu salin **Web app URL** yang berakhiran `/exec`.

### Endpoint API yang tersedia
- `GET <WEB_APP_URL>` atau `?action=all` — Mengembalikan `teachers`, `students`, dan `schedule` aktif.
- `?action=teachers` — Hanya daftar guru.
- `?action=students` — Hanya daftar murid.
- `?action=schedule` — Hanya jadwal aktif (tambahkan `&includeInactive=true` untuk menyertakan baris berstatus `Libur` / `Batal` / `Nonaktif`).

---

## Langkah 3: Hubungkan UI & Unggah ke Vercel

1. **Uji cepat (opsional):** Buka `dashboard-jadwal-mengajar.html` di browser, klik tombol **⚙️ API**, tempel URL `/exec`, lalu klik **Simpan & Muat Data**.
2. **Untuk publikasi di Vercel:** Buka `dashboard-jadwal-mengajar.html`, cari bagian `CONFIG` di awal `<script>`, lalu isi `API_URL`:
   ```js
   const CONFIG = {
     API_URL: "https://script.google.com/macros/s/PASTE_ID_ANDA/exec",
     AUTO_REFRESH_MS: 5 * 60 * 1000
   };
   ```
3. **Deploy ke Vercel:**
   - **Via GitHub:** Push repo ini ke GitHub, buka [vercel.com](https://vercel.com), klik **Add New Project**, pilih repo, lalu klik **Deploy** (Framework Preset: *Other*).
   - **Via CLI:** Jalankan `npx vercel --prod` di folder proyek ini.

> Setiap kali mengubah isi `apps-script/Code.gs` di Google Apps Script, pilih **Deploy > Manage deployments > Edit (ikon pensil) > New version > Deploy** agar perubahan berlaku di URL `/exec` yang sama.
