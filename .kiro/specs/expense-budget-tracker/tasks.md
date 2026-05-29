# Implementation Plan:

## Overview

Rencana implementasi untuk Sakuku — aplikasi pencatat keuangan pribadi berbasis web. Proyek ini dibangun dengan HTML, CSS, dan Vanilla JavaScript murni tanpa framework atau backend. Semua data disimpan di browser LocalStorage.

Implementasi dibagi menjadi 15 task yang mencakup setup proyek, fitur inti, 5 fitur opsional, keamanan, dan deployment.

## Tasks

- [ ] 1. Setup struktur proyek dengan file `index.html`, `css/style.css`, dan `js/app.js` sesuai aturan folder (hanya 1 file CSS dan 1 file JS).
  - Buat `index.html` dengan struktur HTML5 semantik dan meta viewport
  - Sertakan Tailwind CSS via CDN
  - Hubungkan `css/style.css` dan `js/app.js`
  - Pastikan halaman terbuka tanpa error di browser

- [ ] 2. Implementasi sistem tema Dark/Light Mode dengan CSS Variables dan persistensi LocalStorage.
  - Definisikan CSS variables untuk light mode (soft pink pastel): `--bg-main`, `--bg-card`, `--text-main`, `--text-muted`, `--border-color`
  - Definisikan CSS variables untuk dark mode (dark gray)
  - Buat tombol toggle dengan ikon 🌙/☀️
  - Simpan preferensi tema ke LocalStorage dengan key `sakuku_theme`
  - Muat tema tersimpan saat halaman dibuka

- [ ] 3. Bangun form tambah transaksi dan manajemen state dengan LocalStorage.
  - Buat form dengan input: deskripsi, nominal, tipe (income/expense), kategori
  - Implementasi validasi: field wajib diisi, nominal harus positif
  - Buat fungsi `addTransaction()` yang menyimpan ke array dan LocalStorage
  - Struktur objek transaksi: `{ id, desc, amount, type, category, date }`
  - Gunakan `Date.now()` untuk ID unik dan `new Date().toISOString()` untuk tanggal
  - LocalStorage key: `sakuku_transactions`

- [ ] 4. Tampilkan daftar transaksi dengan format Rupiah dan fungsi hapus.
  - Buat fungsi `renderTransactions()` yang merender semua transaksi ke DOM
  - Format nominal dengan `Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' })`
  - Warnai income (hijau) dan expense (merah)
  - Tampilkan deskripsi, nominal, kategori, tanggal, dan tombol hapus (✕)
  - Implementasi `deleteTransaction(id)` yang update state dan LocalStorage
  - Tampilkan pesan kosong jika belum ada transaksi

- [ ] 5. Implementasi kartu ringkasan saldo (total pemasukan, pengeluaran, sisa saldo).
  - Buat fungsi `updateSummary()` yang menghitung total dari array transaksi
  - Hitung income: filter `type === 'income'` lalu reduce
  - Hitung expense: filter `type === 'expense'` lalu reduce
  - Hitung balance: income - expense
  - Tampilkan di 3 kartu terpisah dengan format Rupiah
  - Ubah warna balance menjadi merah jika negatif
  - Panggil `updateSummary()` setiap kali transaksi berubah

- [ ] 6. Fitur opsional 1 — Tambah kategori kustom dengan pencegahan duplikat.
  - Buat form kategori dengan input teks dan tombol tambah
  - Implementasi pengecekan duplikat case-insensitive
  - Simpan kategori ke LocalStorage dengan key `sakuku_categories`
  - Update dropdown kategori di form transaksi secara langsung
  - Auto-select kategori baru setelah ditambahkan
  - Tampilkan feedback sukses/error via toast notification

- [ ] 7. Fitur opsional 3 — Urutkan transaksi berdasarkan berbagai kriteria.
  - Tambahkan dropdown sort dengan opsi: terbaru, terlama, nominal terbesar, nominal terkecil, kategori A-Z
  - Implementasi logika sorting menggunakan `Array.sort()` dengan comparator
  - Gunakan spread `[...transactions]` agar data asli tidak termutasi
  - Gunakan `localeCompare()` untuk sorting kategori
  - Re-render daftar transaksi setiap kali opsi sort berubah

- [ ] 8. Fitur opsional 4 — Batas pengeluaran dengan alert dan highlight transaksi.
  - Buat form batas pengeluaran dengan input nominal dan tombol Set
  - Simpan batas ke LocalStorage dengan key `sakuku_limit`
  - Tampilkan batas aktif di bawah form
  - Buat fungsi `checkSpendingLimit()` yang membandingkan total expense dengan batas
  - Tampilkan banner alert merah jika total expense melebihi batas
  - Tambahkan class `.over-limit` pada transaksi yang nominalnya melebihi batas
  - Panggil pengecekan setiap kali transaksi berubah

- [ ] 9. Fitur opsional 2 — Ringkasan bulanan dengan navigasi bulan dan breakdown kategori.
  - Buat state `viewYear` dan `viewMonth` untuk bulan yang sedang ditampilkan
  - Tambahkan tombol navigasi ‹ dan › untuk pindah bulan
  - Filter transaksi berdasarkan tahun dan bulan yang dipilih
  - Hitung income, expense, dan balance bulanan
  - Kelompokkan pengeluaran per kategori dan hitung persentasenya
  - Tangani navigasi tahun (rollover dari Desember ke Januari dan sebaliknya)
  - Tampilkan pesan jika tidak ada transaksi di bulan tersebut

- [ ] 10. Fitur opsional 5 — Toggle Dark/Light Mode (sudah diimplementasi di task 2, verifikasi integrasi penuh).
  - Pastikan semua komponen baru (alert, monthly summary, toast) menggunakan CSS variables
  - Verifikasi transisi tema berjalan mulus di semua elemen
  - Pastikan preferensi tema dimuat dengan benar saat halaman dibuka

- [ ] 11. Implementasi sistem toast notification untuk menggantikan `alert()`.
  - Buat fungsi `showToast(message, type)` dengan tipe: success, warning, info, error
  - Buat elemen DOM secara dinamis dengan posisi fixed bottom-right
  - Warnai berdasarkan tipe: hijau, oranye, indigo, merah
  - Auto-dismiss setelah 2.5 detik dengan animasi fade out
  - Hapus toast sebelumnya sebelum menampilkan yang baru

- [ ] 12. Implementasi keamanan input dan validasi untuk mencegah XSS.
  - Buat fungsi `escapeHtml(str)` yang meng-escape karakter: `&`, `<`, `>`, `"`, `'`
  - Terapkan `escapeHtml()` pada semua input pengguna sebelum dirender ke DOM
  - Validasi nominal: harus angka positif, tolak jika NaN atau ≤ 0
  - Trim whitespace dari input teks
  - Tambahkan atribut `min="1"` dan `required` pada input form

- [ ] 13. Polish UI/UX: responsif, animasi, scrollbar kustom, dan hover states.
  - Pastikan layout responsif di mobile (< 640px), tablet, dan desktop
  - Tambahkan animasi `fadeIn` untuk item transaksi baru
  - Style custom scrollbar untuk daftar transaksi
  - Tambahkan hover states pada tombol dan elemen interaktif
  - Pastikan focus indicator terlihat untuk navigasi keyboard
  - Verifikasi kontras warna cukup di kedua mode tema

- [ ] 14. Tulis dokumentasi README yang lengkap.
  - Tulis judul, deskripsi, dan daftar fitur utama
  - Dokumentasikan semua 5 fitur opsional yang diimplementasi
  - Cantumkan teknologi yang digunakan
  - Jelaskan cara menjalankan aplikasi
  - Tampilkan struktur folder proyek
  - Cantumkan nama pembuat dan informasi CodingCamp

- [ ] 15. Testing menyeluruh dan deployment ke GitHub Pages.
  - Test semua fitur: tambah/hapus transaksi, kategori, sorting, batas, ringkasan bulanan, tema
  - Test edge cases: saldo negatif, bulan tanpa transaksi, kategori duplikat, nominal nol
  - Verifikasi persistensi data setelah refresh halaman
  - Test di berbagai browser (Chrome, Firefox, Edge)
  - Push kode ke GitHub menggunakan GitHub Desktop
  - Aktifkan GitHub Pages di repository settings
  - Verifikasi semua fitur berjalan di URL GitHub Pages

## Task Dependency Graph

```json
{
  "waves": [
    {
      "wave": 1,
      "tasks": [1],
      "description": "Project setup — fondasi sebelum semua task lain"
    },
    {
      "wave": 2,
      "tasks": [2, 11, 12],
      "description": "Sistem tema, toast notification, dan validasi keamanan — infrastruktur dasar"
    },
    {
      "wave": 3,
      "tasks": [3],
      "description": "State management dan form transaksi — inti aplikasi"
    },
    {
      "wave": 4,
      "tasks": [4, 5],
      "description": "Render daftar transaksi dan kartu ringkasan saldo"
    },
    {
      "wave": 5,
      "tasks": [6, 7, 8, 9, 10],
      "description": "Semua 5 fitur opsional — dapat diimplementasi secara paralel"
    },
    {
      "wave": 6,
      "tasks": [13],
      "description": "Polish UI/UX dan responsivitas"
    },
    {
      "wave": 7,
      "tasks": [14, 15],
      "description": "Dokumentasi README dan deployment ke GitHub Pages"
    }
  ]
}
```

## Notes

- Semua LocalStorage keys menggunakan prefix `sakuku_` untuk menghindari konflik dengan aplikasi lain.
- Tidak ada test framework yang diperlukan sesuai constraint NFR-1.
- Tailwind CSS digunakan via CDN untuk utility classes layout, sedangkan CSS Variables digunakan untuk sistem tema.
- Task 6–10 adalah implementasi 5 fitur opsional CodingCamp — semua diimplementasi meskipun hanya 3 yang diwajibkan.
- Urutan task 6–9 bisa diparalelkan karena tidak saling bergantung satu sama lain.
