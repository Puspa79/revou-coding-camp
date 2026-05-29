# Design Document

## Overview

Sakuku adalah single-page application (SPA) pencatat keuangan pribadi yang berjalan sepenuhnya di sisi klien. Aplikasi menggunakan pola MVC sederhana di mana state disimpan di memori dan dipersistensikan ke browser LocalStorage. Tidak ada server, tidak ada database eksternal, dan tidak ada build process — cukup buka `index.html` di browser.

**Alur data utama:**
```
User Action → Event Handler → Validasi Input → Update State → Simpan ke LocalStorage → Re-render UI
```

## Architecture

### Pola Arsitektur: Client-Side MVC

```
┌─────────────────────────────────────────────────────┐
│                    BROWSER                          │
│                                                     │
│  ┌──────────┐    ┌──────────────┐    ┌───────────┐  │
│  │  VIEW    │◄───│  CONTROLLER  │───►│   MODEL   │  │
│  │ (DOM)    │    │  (app.js)    │    │(LocalStor)│  │
│  └──────────┘    └──────────────┘    └───────────┘  │
│       │                 ▲                           │
│       │   User Event    │                           │
│       └─────────────────┘                           │
└─────────────────────────────────────────────────────┘
```

- **Model**: Array `transactions[]`, `categories[]`, dan nilai `spendingLimit` yang disinkronkan ke LocalStorage.
- **View**: Fungsi render (`renderTransactions`, `renderMonthlySummary`, `updateSummary`) yang memanipulasi DOM secara langsung.
- **Controller**: Event listeners dan fungsi bisnis di `app.js` yang menjembatani input pengguna dengan perubahan state.

### Technology Stack

| Layer | Teknologi | Keterangan |
|---|---|---|
| Struktur | HTML5 | Markup semantik, form elements |
| Styling | CSS3 + Tailwind CDN | CSS Variables untuk tema, Tailwind untuk layout |
| Logika | Vanilla JavaScript ES6+ | Arrow functions, template literals, destructuring |
| Storage | LocalStorage API | Persistensi data sisi klien |
| Format | Intl.NumberFormat | Format mata uang Rupiah Indonesia |

### State Management

Semua state disimpan sebagai variabel JavaScript di scope global `app.js`:

```javascript
let transactions  = JSON.parse(localStorage.getItem('sakuku_transactions')) || [];
let categories    = JSON.parse(localStorage.getItem('sakuku_categories'))   || [...defaults];
let spendingLimit = parseFloat(localStorage.getItem('sakuku_limit'))        || 0;
let viewYear      = today.getFullYear();   // untuk navigasi monthly summary
let viewMonth     = today.getMonth();      // 0-indexed
```

**Siklus update state:**
1. Event handler dipanggil oleh aksi pengguna
2. Input divalidasi — jika gagal, tampilkan toast dan hentikan
3. State array dimodifikasi (push / filter)
4. State baru di-serialize dan disimpan ke LocalStorage
5. Fungsi render dipanggil untuk memperbarui DOM

### LocalStorage Schema

```
sakuku_transactions  →  JSON string dari Transaction[]
sakuku_categories    →  JSON string dari string[]
sakuku_limit         →  string angka (misal: "1000000")
sakuku_theme         →  "light" | "dark"
```

### Layout Responsif

**Desktop (≥ 768px) — Grid 3 kolom:**
```
┌─────────────────────────────────────────────┐
│  Header: Judul + Tombol Toggle Tema         │
├─────────────────────────────────────────────┤
│  Kartu Ringkasan (3 kolom: in / out / saldo)│
├─────────────────────────────────────────────┤
│  Alert Batas Pengeluaran (kondisional)      │
├──────────────────┬──────────────────────────┤
│  Kolom Kiri (1)  │  Kolom Kanan (2)         │
│  - Form Transaksi│  - Ringkasan Bulanan     │
│  - Form Kategori │  - Daftar Transaksi      │
│  - Form Batas    │                          │
└──────────────────┴──────────────────────────┘
```

**Mobile (< 768px) — Stack vertikal penuh**

## Components and Interfaces

### Component 1: Header
- **Elemen**: Judul app, tagline, tombol toggle tema
- **Input**: Klik tombol toggle
- **Output**: Perubahan class `html.dark`, update ikon, simpan ke LocalStorage
- **Fungsi terkait**: `initTheme()`, `applyTheme(theme)`

### Component 2: Summary Cards
- **Elemen**: 3 kartu — Total Pemasukan, Total Pengeluaran, Sisa Saldo
- **Input**: Array `transactions`
- **Output**: Nilai Rupiah yang diformat, warna balance (indigo/merah)
- **Fungsi terkait**: `updateSummary()`

### Component 3: Limit Alert Banner
- **Elemen**: Banner merah dengan ikon ⚠️ dan teks detail
- **Input**: `spendingLimit`, total expense dari `transactions`
- **Output**: Banner ditampilkan/disembunyikan, teks jumlah kelebihan
- **Fungsi terkait**: `checkSpendingLimit()`

### Component 4: Transaction Form
- **Elemen**: Input deskripsi, input nominal, select tipe, select kategori, tombol simpan
- **Input**: Data yang diisi pengguna
- **Output**: Objek transaksi baru ditambahkan ke state, form di-reset
- **Fungsi terkait**: Event listener `transactionForm.submit`

### Component 5: Category Form
- **Elemen**: Input teks nama kategori, tombol tambah (+)
- **Input**: Nama kategori baru
- **Output**: Kategori ditambahkan ke array, dropdown diperbarui
- **Fungsi terkait**: Event listener `categoryForm.submit`, `updateCategoryDropdown()`

### Component 6: Spending Limit Form
- **Elemen**: Input nominal batas, tombol Set, teks batas aktif
- **Input**: Nilai batas pengeluaran
- **Output**: `spendingLimit` diperbarui, alert diperiksa ulang
- **Fungsi terkait**: Event listener `setLimitBtn.click`, `updateLimitDisplay()`

### Component 7: Monthly Summary
- **Elemen**: Label bulan, tombol ‹ ›, baris ringkasan, breakdown kategori
- **Input**: `viewYear`, `viewMonth`, array `transactions`
- **Output**: Ringkasan income/expense/balance bulanan + persentase per kategori
- **Fungsi terkait**: `renderMonthlySummary()`, listener `prevMonth`, `nextMonth`

### Component 8: Transaction List
- **Elemen**: Dropdown sort, list item transaksi, tombol hapus per item
- **Input**: Array `transactions`, nilai `sortInput`
- **Output**: List transaksi yang diurutkan, highlight item over-limit
- **Fungsi terkait**: `renderTransactions()`, `deleteTransaction(id)`

### Component 9: Toast Notification
- **Elemen**: Div floating fixed bottom-right, auto-dismiss
- **Input**: `message: string`, `type: 'success' | 'warning' | 'info' | 'error'`
- **Output**: Notifikasi muncul 2.5 detik lalu fade out
- **Fungsi terkait**: `showToast(message, type)`

### Interface Antar Komponen

```
transactionForm.submit
    → addTransaction()
        → transactions.push(newTx)
        → localStorage.setItem(...)
        → updateSummary()        ← memperbarui kartu ringkasan
        → renderTransactions()   ← memperbarui daftar
        → renderMonthlySummary() ← memperbarui ringkasan bulan
        → showToast(...)         ← notifikasi sukses

deleteTransaction(id)
    → transactions.filter(...)
    → localStorage.setItem(...)
    → updateSummary()
    → renderTransactions()
    → renderMonthlySummary()
    → showToast(...)
```

## Data Models

### Transaction

```javascript
/**
 * @typedef {Object} Transaction
 * @property {number}  id        - Unique ID (timestamp dari Date.now())
 * @property {string}  desc      - Deskripsi transaksi (sudah di-escape)
 * @property {number}  amount    - Nominal positif
 * @property {string}  type      - "income" | "expense"
 * @property {string}  category  - Nama kategori
 * @property {string}  date      - ISO 8601 string (new Date().toISOString())
 */
const transaction = {
  id:       1748476800000,
  desc:     "Gaji Bulanan",
  amount:   5000000,
  type:     "income",
  category: "Gaji",
  date:     "2026-05-29T00:00:00.000Z"
};
```

### Category

```javascript
/**
 * @type {string[]}
 * Daftar nama kategori. Default: ['Gaji', 'Makanan', 'Transportasi',
 *                                  'Belanja', 'Hiburan', 'Kesehatan']
 */
const categories = ["Gaji", "Makanan", "Transportasi"];
```

### App Settings

```javascript
/**
 * @type {number} spendingLimit
 * Batas maksimal total pengeluaran. 0 berarti tidak ada batas.
 */
const spendingLimit = 2000000;

/**
 * @type {'light' | 'dark'} theme
 */
const theme = "light";
```

### Monthly Summary (computed, tidak disimpan)

```javascript
/**
 * Dihitung saat render, tidak disimpan ke LocalStorage.
 * @typedef {Object} MonthlySummary
 * @property {number} income   - Total pemasukan bulan ini
 * @property {number} expense  - Total pengeluaran bulan ini
 * @property {number} balance  - income - expense
 * @property {Object} byCategory - { [categoryName]: totalAmount }
 */
const monthlySummary = {
  income:     3000000,
  expense:    1500000,
  balance:    1500000,
  byCategory: { "Makanan": 800000, "Transportasi": 700000 }
};
```

### Algoritma Utama

**Hitung ringkasan:**
```javascript
const income  = transactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
const expense = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
const balance = income - expense;
```

**Filter per bulan:**
```javascript
const monthTx = transactions.filter(t => {
  const d = new Date(t.date);
  return d.getFullYear() === viewYear && d.getMonth() === viewMonth;
});
```

**Sorting:**
```javascript
const sorted = [...transactions]; // spread agar tidak mutasi asli
if (sortBy === 'amountDesc') sorted.sort((a, b) => b.amount - a.amount);
if (sortBy === 'category')   sorted.sort((a, b) => a.category.localeCompare(b.category));
```

**Escape HTML (XSS prevention):**
```javascript
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
```

## Correctness Properties

### Property 1: Integritas Data Transaksi
**Validates: Requirements 1.6**
Nominal transaksi selalu positif. Divalidasi dengan `parseFloat(amount) > 0` sebelum disimpan. Input dengan nilai 0, negatif, atau bukan angka ditolak dan menampilkan toast error.

### Property 2: Konsistensi State dan Storage
**Validates: Requirements 8.1, 8.2, 8.3**
State in-memory (`transactions[]`, `categories[]`, `spendingLimit`) selalu disinkronkan ke LocalStorage segera setelah setiap perubahan. Tidak ada jeda antara update state dan penulisan ke storage.

### Property 3: Keamanan XSS
**Validates: Requirements 4.1**
Semua string yang berasal dari input pengguna (deskripsi, nama kategori) di-escape menggunakan `escapeHtml()` sebelum dimasukkan ke `innerHTML`. Karakter `&`, `<`, `>`, `"`, `'` dikonversi ke HTML entities.

### Property 4: Pencegahan Duplikasi Kategori
**Validates: Requirements 3.3**
Pengecekan duplikat dilakukan secara case-insensitive (`toLowerCase()`) sebelum menambah kategori baru. Kategori yang sudah ada tidak akan ditambahkan dua kali.

### Property 5: Navigasi Bulan yang Benar
**Validates: Requirements 6.2**
Rollover tahun ditangani dengan benar — navigasi maju dari Desember (bulan 11) menghasilkan Januari (bulan 0) tahun berikutnya, dan navigasi mundur dari Januari menghasilkan Desember tahun sebelumnya.

### Property 6: Indikator Saldo Negatif
**Validates: Requirements 2.4**
Saldo yang bernilai negatif (total expense > total income) selalu ditampilkan dengan warna merah, memberikan sinyal visual yang jelas kepada pengguna.

### Property 7: Pemeriksaan Batas Pengeluaran
**Validates: Requirements 5.3, 5.4, 5.5**
Batas pengeluaran diperiksa ulang setiap kali transaksi ditambah atau dihapus, memastikan status alert selalu akurat dan sinkron dengan data terkini.

## Error Handling

### Input Validation Errors
- **Nominal kosong atau bukan angka**: Ditolak dengan toast warning `"Nominal harus lebih dari 0."` — transaksi tidak disimpan.
- **Nominal nol atau negatif**: Ditolak dengan validasi `amount <= 0` — form tidak di-reset.
- **Deskripsi kosong**: Ditangani oleh atribut HTML `required` — browser menampilkan pesan validasi native.
- **Kategori duplikat**: Ditolak dengan pengecekan case-insensitive — toast warning ditampilkan.
- **Batas pengeluaran tidak valid**: Input `NaN` atau negatif ditolak dengan toast warning.

### Edge Cases
- **Tidak ada transaksi**: Daftar transaksi menampilkan pesan kosong `"Belum ada transaksi."` — tidak ada error.
- **Bulan tanpa transaksi**: Monthly summary menampilkan pesan `"Tidak ada transaksi di bulan ini."` — tidak ada error.
- **LocalStorage penuh**: Jarang terjadi di browser modern, namun jika terjadi operasi `setItem` akan gagal diam-diam — data tetap ada di memori selama sesi berlangsung.
- **Data LocalStorage korup**: Jika `JSON.parse` gagal, operator `||` memastikan fallback ke array kosong atau nilai default.

### Security Errors
- **XSS via input**: Dicegah dengan `escapeHtml()` pada semua output ke `innerHTML`.
- **Injeksi melalui URL**: Tidak relevan — aplikasi tidak membaca parameter URL.

## Testing Strategy

Karena proyek ini tidak menggunakan test framework (sesuai constraint NFR-1), pengujian dilakukan secara manual:

### Skenario Pengujian Manual

| Skenario | Langkah | Hasil yang Diharapkan |
|---|---|---|
| Tambah transaksi income | Isi form, pilih Pemasukan, klik Simpan | Item muncul di list, total pemasukan bertambah |
| Tambah transaksi expense | Isi form, pilih Pengeluaran, klik Simpan | Item muncul di list, total pengeluaran bertambah |
| Hapus transaksi | Klik tombol ✕ pada item | Item hilang, ringkasan diperbarui |
| Nominal nol/negatif | Input 0 atau -100, submit | Toast error, transaksi tidak tersimpan |
| Tambah kategori baru | Isi nama kategori, klik + | Kategori muncul di dropdown, auto-selected |
| Kategori duplikat | Tambah kategori yang sudah ada | Toast warning, kategori tidak ditambahkan |
| Set batas pengeluaran | Input nominal, klik Set | Batas tersimpan, teks batas aktif diperbarui |
| Lampaui batas | Total expense > batas | Banner alert merah muncul |
| Navigasi bulan | Klik ‹ dan › | Label bulan berubah, data difilter per bulan |
| Toggle tema | Klik tombol 🌙/☀️ | Tema berubah, ikon berganti, tersimpan di LocalStorage |
| Refresh halaman | Tambah data, refresh | Semua data masih ada (LocalStorage persisten) |
| Saldo negatif | Expense > income | Angka saldo berwarna merah |
