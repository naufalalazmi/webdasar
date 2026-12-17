# Undangan Pernikahan Digital

Website statis mobile-first untuk GitHub Pages. Frontend berada di folder ini; backend RSVP berada di `apps-script/Code.gs`.

## File
- `index.html` — halaman undangan dan seluruh section.
- `styles.css` — desain responsif.
- `config.js` — seluruh detail mempelai, tanggal, lokasi, rekening, foto, musik, dan URL Apps Script.
- `script.js` — countdown, RSVP, guestbook, Google Maps, Calendar, dan musik.
- `apps-script/Code.gs` — backend Google Sheets.

## 1. Isi detail pernikahan
Edit `config.js`. Isi nama mempelai, orang tua, tanggal/waktu, venue, rekening, dan alamat hadiah. Untuk WIB gunakan nilai ISO dengan offset, contoh `2027-01-02T10:00:00+07:00`. Jangan isi jam perkiraan: gunakan waktu acara yang telah dipastikan.

## 2. Tambahkan media
Unggah foto teroptimasi ke `assets/hero.webp`, `assets/groom.webp`, `assets/bride.webp` dan musik yang Anda punya hak untuk gunakan ke `assets/background-music.mp3`. Path dapat diubah dari `config.js`. Rekomendasi ukuran gambar hero maksimal sekitar 1600px lebar dan foto profil 900px; kompres WebP untuk menekan ukuran. File media asli belum disediakan di project ini.

## 3. Siapkan Google Sheets
1. Buat Google Sheet baru dan salin ID dari URL `/spreadsheets/d/ID/edit`.
2. Extensions → Apps Script, tempel isi `apps-script/Code.gs`.
3. Project Settings → Script Properties, tambahkan `SPREADSHEET_ID` dengan ID spreadsheet.
4. Jalankan fungsi `setupSheet()` sekali dan berikan izin Google yang diminta.
5. Deploy → New deployment → Web app. Pilih **Execute as: Me** dan **Who has access: Anyone**. Otorisasi dan deploy.
6. Salin URL Web App yang berakhir `/exec` ke `appsScriptUrl` pada `config.js`.
7. Kirim satu RSVP uji, pastikan satu baris baru muncul di tab `RSVP`. Ucapan ditampilkan dengan polling sekitar 20 detik.

Kolom sheet: Timestamp, Nama, Kehadiran, Jumlah Tamu, Ucapan. Endpoint publik diperlukan supaya tamu tanpa akun Google dapat mengirimkan RSVP. Jangan kumpulkan data rahasia. Data ucapan dan nama akan terlihat di website publik. Perhatikan kuota Google Apps Script.

Catatan teknis: form POST berjalan dalam mode `no-cors`, sehingga browser tidak dapat membaca balasan backend. Pesan sukses berarti browser telah mengirim request; verifikasi pengiriman pertama di spreadsheet.

## 4. Aktifkan GitHub Pages
Repository asal project ini adalah `naufalalazmi/webdasar`, branch project `wedding-invitation`. Workflow deploy ada di `.github/workflows/wedding-invitation-pages.yml` dan mengunggah isi folder `wedding-invitation`.
- Buka Settings → Pages.
- Pada Build and deployment, pilih **GitHub Actions** sebagai Source.
- Pastikan workflow Pages memiliki izin untuk deploy.
- Push perubahan ke branch `wedding-invitation` atau jalankan workflow manual dari tab Actions.
- Setelah workflow sukses, URL proyek biasanya `https://naufalalazmi.github.io/webdasar/`.

Koneksi GitHub ini dapat menulis file repository, namun tidak mengubah setting Pages atau mengotorisasi Google Apps Script. Keduanya tetap perlu dilakukan di dashboard masing-masing.

## 5. Pemeliharaan
- Edit hanya `config.js` untuk detail acara dan URL integrasi.
- Ganti foto/audio dengan file media sendiri menggunakan nama/path yang sesuai.
- RSVP dapat diunduh dari Google Sheets melalui File → Download.
- Jangan ubah nama sheet/urutan kolom tanpa menyesuaikan backend.
- Jika URL deployment Apps Script berubah, perbarui `appsScriptUrl`.

## Checklist sebelum undangan dibagikan
- [ ] Semua nilai XXX diganti dengan data yang benar.
- [ ] Waktu dan tanggal sudah tepat beserta zona waktu.
- [ ] Alamat Maps sudah diuji.
- [ ] Google Calendar menampilkan waktu, lokasi, dan judul yang benar.
- [ ] Foto dan musik final sudah ditambahkan.
- [ ] URL Apps Script sudah diatur dan RSVP percobaan terlihat di Sheet.
- [ ] Izin publik Google Apps Script sudah sesuai.
- [ ] Nama dan ucapan tamu boleh ditampilkan secara publik.
- [ ] GitHub Pages workflow sukses dan URL live sudah diuji di ponsel.
