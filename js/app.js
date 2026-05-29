/* ============================================
   SAKUKU - Personal Finance Tracker
   Vanilla JS | LocalStorage | No Frameworks
   ============================================ */

// ============================================
// 1. STATE
// ============================================

let transactions = JSON.parse(localStorage.getItem('sakuku_transactions')) || [];
let categories   = JSON.parse(localStorage.getItem('sakuku_categories'))   || ['Gaji', 'Makanan', 'Transportasi', 'Belanja', 'Hiburan', 'Kesehatan'];
let spendingLimit = parseFloat(localStorage.getItem('sakuku_limit')) || 0;

// Kategori default — tidak bisa dihapus
const DEFAULT_CATEGORIES = ['Gaji', 'Makanan', 'Transportasi', 'Belanja', 'Hiburan', 'Kesehatan'];

// Month navigator state (0-indexed month)
const today = new Date();
let viewYear  = today.getFullYear();
let viewMonth = today.getMonth();

// ============================================
// 2. DOM REFERENCES
// ============================================

const transactionForm   = document.getElementById('transactionForm');
const descInput         = document.getElementById('descInput');
const amountInput       = document.getElementById('amountInput');
const typeInput         = document.getElementById('typeInput');
const categoryInput     = document.getElementById('categoryInput');

const categoryForm      = document.getElementById('categoryForm');
const newCategoryInput  = document.getElementById('newCategoryInput');
const categoryChips     = document.getElementById('categoryChips');

const sortInput         = document.getElementById('sortInput');
const transactionList   = document.getElementById('transactionList');

const totalIncomeEl     = document.getElementById('totalIncome');
const totalExpenseEl    = document.getElementById('totalExpense');
const totalBalanceEl    = document.getElementById('totalBalance');

// Donut chart & progress bar elements
const chartIncome       = document.getElementById('chartIncome');
const chartExpense      = document.getElementById('chartExpense');
const chartBalancePct   = document.getElementById('chartBalancePct');
const incomeBar         = document.getElementById('incomeBar');
const incomePctEl       = document.getElementById('incomePct');
const expenseBar        = document.getElementById('expenseBar');
const expensePctEl      = document.getElementById('expensePct');

const themeToggle       = document.getElementById('themeToggle');
const themeIcon         = document.getElementById('themeIcon');

const limitInput        = document.getElementById('limitInput');
const setLimitBtn       = document.getElementById('setLimitBtn');
const currentLimitText  = document.getElementById('currentLimitText');
const limitAlert        = document.getElementById('limitAlert');
const limitAlertText    = document.getElementById('limitAlertText');

const prevMonthBtn      = document.getElementById('prevMonth');
const nextMonthBtn      = document.getElementById('nextMonth');
const currentMonthLabel = document.getElementById('currentMonthLabel');
const monthlySummary    = document.getElementById('monthlySummary');

// ============================================
// 3. UTILITIES
// ============================================

/**
 * Format angka ke format Rupiah Indonesia.
 * Contoh: 150000 → "Rp 150.000"
 */
function formatRupiah(number) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0
    }).format(number);
}

/**
 * Nama bulan dalam Bahasa Indonesia.
 */
const MONTH_NAMES = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
];

// ============================================
// 4. THEME (DARK / LIGHT MODE)
// ============================================

function initTheme() {
    const saved = localStorage.getItem('sakuku_theme') || 'light';
    applyTheme(saved);
}

function applyTheme(theme) {
    if (theme === 'dark') {
        document.documentElement.classList.add('dark');
        themeIcon.textContent = '☀️';
    } else {
        document.documentElement.classList.remove('dark');
        themeIcon.textContent = '🌙';
    }
    localStorage.setItem('sakuku_theme', theme);
}

themeToggle.addEventListener('click', () => {
    const isDark = document.documentElement.classList.contains('dark');
    applyTheme(isDark ? 'light' : 'dark');
});

// ============================================
// 5. CATEGORY DROPDOWN & CHIPS
// ============================================

function updateCategoryDropdown() {
    const current = categoryInput.value;
    categoryInput.innerHTML = '';
    categories.forEach(cat => {
        const option = document.createElement('option');
        option.value = cat;
        option.textContent = cat;
        categoryInput.appendChild(option);
    });
    if (categories.includes(current)) {
        categoryInput.value = current;
    }
}

function renderCategoryChips() {
    categoryChips.innerHTML = '';
    categories.forEach(cat => {
        const isDefault = DEFAULT_CATEGORIES.includes(cat);
        const chip = document.createElement('span');
        chip.className = 'category-chip' + (isDefault ? ' category-chip--default' : ' category-chip--custom');

        if (isDefault) {
            chip.innerHTML = `<span>${escapeHtml(cat)}</span>`;
        } else {
            chip.innerHTML = `
                <span>${escapeHtml(cat)}</span>
                <button onclick="deleteCategory('${escapeHtml(cat)}')"
                    class="chip-delete" title="Hapus kategori">✕</button>
            `;
        }
        categoryChips.appendChild(chip);
    });
}

categoryForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const newCat = newCategoryInput.value.trim();

    if (!newCat) return;

    if (categories.map(c => c.toLowerCase()).includes(newCat.toLowerCase())) {
        showToast(`Kategori "${newCat}" sudah ada.`, 'warning');
        return;
    }

    categories.push(newCat);
    localStorage.setItem('sakuku_categories', JSON.stringify(categories));
    updateCategoryDropdown();
    renderCategoryChips();
    categoryInput.value = newCat;
    categoryForm.reset();
    showToast(`Kategori "${newCat}" berhasil ditambahkan!`, 'success');
});

window.deleteCategory = function(cat) {
    if (DEFAULT_CATEGORIES.includes(cat)) {
        showToast('Kategori default tidak bisa dihapus.', 'warning');
        return;
    }

    // Cek apakah kategori masih dipakai transaksi
    const inUse = transactions.some(t => t.category === cat);
    if (inUse) {
        showToast(`Kategori "${cat}" masih dipakai transaksi dan tidak bisa dihapus.`, 'warning');
        return;
    }

    categories = categories.filter(c => c !== cat);
    localStorage.setItem('sakuku_categories', JSON.stringify(categories));
    updateCategoryDropdown();
    renderCategoryChips();
    showToast(`Kategori "${cat}" dihapus.`, 'info');
};

// ============================================
// 6. SPENDING LIMIT
// ============================================

function updateLimitDisplay() {
    if (spendingLimit > 0) {
        currentLimitText.textContent = `Batas aktif: ${formatRupiah(spendingLimit)}`;
        limitInput.value = spendingLimit;
    } else {
        currentLimitText.textContent = 'Belum ada batas yang diatur.';
        limitInput.value = '';
    }
}

function checkSpendingLimit() {
    if (spendingLimit <= 0) {
        limitAlert.classList.add('hidden');
        return;
    }

    const totalExpense = transactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);

    if (totalExpense > spendingLimit) {
        limitAlert.classList.remove('hidden');
        limitAlertText.textContent =
            `Total pengeluaran ${formatRupiah(totalExpense)} melebihi batas ${formatRupiah(spendingLimit)} sebesar ${formatRupiah(totalExpense - spendingLimit)}.`;
    } else {
        limitAlert.classList.add('hidden');
    }
}

setLimitBtn.addEventListener('click', () => {
    const val = parseFloat(limitInput.value);
    if (isNaN(val) || val < 0) {
        showToast('Masukkan nominal batas yang valid.', 'warning');
        return;
    }
    spendingLimit = val;
    localStorage.setItem('sakuku_limit', spendingLimit);
    updateLimitDisplay();
    checkSpendingLimit();
    showToast(val === 0 ? 'Batas pengeluaran dihapus.' : `Batas diatur ke ${formatRupiah(val)}.`, 'success');
});

// ============================================
// 7. SUMMARY CARDS (ALL-TIME)
// ============================================

function updateSummary() {
    const income = transactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0);

    const expense = transactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);

    const balance = income - expense;

    totalIncomeEl.textContent  = formatRupiah(income);
    totalExpenseEl.textContent = formatRupiah(expense);
    totalBalanceEl.textContent = formatRupiah(balance);

    // Color balance: red if negative
    totalBalanceEl.className = balance < 0
        ? 'text-xl font-bold text-red-500'
        : 'text-xl font-bold text-indigo-600 dark:text-indigo-400';

    // ---- DONUT CHART ----
    // SVG donut: circumference of r=15.9 ≈ 99.9 ≈ 100 units
    const total = income + expense;

    if (total === 0) {
        chartIncome.setAttribute('stroke-dasharray', '0 100');
        chartExpense.setAttribute('stroke-dasharray', '0 100');
        chartIncome.setAttribute('stroke-dashoffset', '0');
        chartExpense.setAttribute('stroke-dashoffset', '0');
        chartBalancePct.textContent = '0%';
        chartBalancePct.style.color = 'var(--text-muted)';
        incomeBar.style.width  = '0%';
        expenseBar.style.width = '0%';
        incomePctEl.textContent  = '0% dari total arus';
        expensePctEl.textContent = '0% dari total arus';
    } else {
        const incomePct  = (income  / total) * 100;
        const expensePct = (expense / total) * 100;

        chartIncome.setAttribute('stroke-dasharray', `${incomePct.toFixed(1)} ${(100 - incomePct).toFixed(1)}`);
        chartIncome.setAttribute('stroke-dashoffset', '0');

        chartExpense.setAttribute('stroke-dasharray', `${expensePct.toFixed(1)} ${(100 - expensePct).toFixed(1)}`);
        chartExpense.setAttribute('stroke-dashoffset', `${-incomePct.toFixed(1)}`);

        const balancePct = income > 0 ? Math.round((balance / income) * 100) : 0;
        chartBalancePct.textContent = `${balancePct}%`;
        chartBalancePct.style.color = balance < 0 ? '#ef4444' : 'var(--text-main)';

        incomeBar.style.width  = `${incomePct.toFixed(1)}%`;
        expenseBar.style.width = `${expensePct.toFixed(1)}%`;
        incomePctEl.textContent  = `${incomePct.toFixed(0)}% dari total arus`;
        expensePctEl.textContent = `${expensePct.toFixed(0)}% dari total arus`;
    }

    checkSpendingLimit();
}

// ============================================
// 8. MONTHLY SUMMARY VIEW
// ============================================

function renderMonthlySummary() {
    currentMonthLabel.textContent = `${MONTH_NAMES[viewMonth]} ${viewYear}`;

    const monthTx = transactions.filter(t => {
        const d = new Date(t.date);
        return d.getFullYear() === viewYear && d.getMonth() === viewMonth;
    });

    const income  = monthTx.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
    const expense = monthTx.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
    const balance = income - expense;

    // Category breakdown for expenses
    const byCategory = {};
    monthTx.filter(t => t.type === 'expense').forEach(t => {
        byCategory[t.category] = (byCategory[t.category] || 0) + t.amount;
    });

    let html = '';

    if (monthTx.length === 0) {
        html = `<p class="text-sm text-center py-3" style="color: var(--text-muted)">Tidak ada transaksi di bulan ini.</p>`;
    } else {
        html += `
            <div class="monthly-row">
                <span class="label">Pemasukan</span>
                <span class="value text-green-500">${formatRupiah(income)}</span>
            </div>
            <div class="monthly-row">
                <span class="label">Pengeluaran</span>
                <span class="value text-red-500">${formatRupiah(expense)}</span>
            </div>
            <div class="monthly-row">
                <span class="label">Saldo Bulan Ini</span>
                <span class="value ${balance < 0 ? 'text-red-500' : 'text-indigo-500'}">${formatRupiah(balance)}</span>
            </div>
        `;

        const catEntries = Object.entries(byCategory).sort((a, b) => b[1] - a[1]);
        if (catEntries.length > 0) {
            html += `<p class="text-xs font-bold uppercase mt-3 mb-1" style="color: var(--text-muted)">Pengeluaran per Kategori</p>`;
            catEntries.forEach(([cat, total]) => {
                const pct = expense > 0 ? Math.round((total / expense) * 100) : 0;
                html += `
                    <div class="monthly-row">
                        <span class="label">${cat}</span>
                        <span class="value" style="color: var(--text-main)">${formatRupiah(total)} <span style="color:var(--text-muted);font-weight:400">(${pct}%)</span></span>
                    </div>
                `;
            });
        }
    }

    monthlySummary.innerHTML = html;
}

prevMonthBtn.addEventListener('click', () => {
    viewMonth--;
    if (viewMonth < 0) { viewMonth = 11; viewYear--; }
    renderMonthlySummary();
});

nextMonthBtn.addEventListener('click', () => {
    viewMonth++;
    if (viewMonth > 11) { viewMonth = 0; viewYear++; }
    renderMonthlySummary();
});

// ============================================
// 9. TRANSACTION LIST
// ============================================

function renderTransactions() {
    transactionList.innerHTML = '';

    let sorted = [...transactions];
    const sortBy = sortInput.value;

    if (sortBy === 'latest')      sorted.reverse();
    else if (sortBy === 'oldest') { /* already oldest-first */ }
    else if (sortBy === 'amountDesc') sorted.sort((a, b) => b.amount - a.amount);
    else if (sortBy === 'amountAsc')  sorted.sort((a, b) => a.amount - b.amount);
    else if (sortBy === 'category')   sorted.sort((a, b) => a.category.localeCompare(b.category));

    if (sorted.length === 0) {
        transactionList.innerHTML = `
            <li class="py-6 text-center text-sm" style="color: var(--text-muted)">
                Belum ada transaksi. Yuk tambahkan yang pertama! 🎉
            </li>`;
        return;
    }

    sorted.forEach(t => {
        const li = document.createElement('li');
        const isIncome = t.type === 'income';
        const sign     = isIncome ? '+' : '−';
        const colorCls = isIncome ? 'text-green-500' : 'text-red-500';

        // Highlight if this expense exceeds the spending limit on its own
        const isOverLimit = !isIncome && spendingLimit > 0 && t.amount > spendingLimit;
        if (isOverLimit) li.classList.add('over-limit');

        // Format date
        const dateObj = new Date(t.date);
        const dateStr = dateObj.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });

        li.innerHTML = `
            <div class="flex justify-between items-center">
                <div class="flex-1 min-w-0 mr-3">
                    <p class="font-medium text-sm truncate" style="color: var(--text-main)">${escapeHtml(t.desc)}</p>
                    <div class="flex items-center gap-2 mt-0.5">
                        <span class="category-badge">${escapeHtml(t.category)}</span>
                        <span class="text-[10px]" style="color: var(--text-muted)">${dateStr}</span>
                        ${isOverLimit ? '<span class="text-[10px] text-red-500 font-semibold">⚠ Melebihi batas</span>' : ''}
                    </div>
                </div>
                <div class="flex items-center gap-2 shrink-0">
                    <span class="font-semibold text-sm ${colorCls}">${sign} ${formatRupiah(t.amount)}</span>
                    <button onclick="deleteTransaction(${t.id})" class="text-gray-400 hover:text-red-500 transition p-1 rounded" title="Hapus transaksi">✕</button>
                </div>
            </div>
        `;
        transactionList.appendChild(li);
    });
}

// ============================================
// 10. ADD TRANSACTION
// ============================================

transactionForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const amount = parseFloat(amountInput.value);
    if (isNaN(amount) || amount <= 0) {
        showToast('Nominal harus lebih dari 0.', 'warning');
        return;
    }

    const newTx = {
        id:       Date.now(),
        desc:     descInput.value.trim(),
        amount:   amount,
        type:     typeInput.value,
        category: categoryInput.value,
        date:     new Date().toISOString()
    };

    transactions.push(newTx);
    localStorage.setItem('sakuku_transactions', JSON.stringify(transactions));

    transactionForm.reset();
    updateCategoryDropdown(); // restore dropdown after reset

    updateSummary();
    renderTransactions();
    renderMonthlySummary();

    showToast('Transaksi berhasil disimpan!', 'success');
});

// ============================================
// 11. DELETE TRANSACTION
// ============================================

window.deleteTransaction = function(id) {
    transactions = transactions.filter(t => t.id !== id);
    localStorage.setItem('sakuku_transactions', JSON.stringify(transactions));
    updateSummary();
    renderTransactions();
    renderMonthlySummary();
    showToast('Transaksi dihapus.', 'info');
};

// ============================================
// 12. SORT LISTENER
// ============================================

sortInput.addEventListener('change', renderTransactions);

// ============================================
// 13. TOAST NOTIFICATION
// ============================================

function showToast(message, type = 'info') {
    // Remove existing toast
    const existing = document.getElementById('sakuku-toast');
    if (existing) existing.remove();

    const colors = {
        success: 'bg-green-500',
        warning: 'bg-orange-400',
        info:    'bg-indigo-500',
        error:   'bg-red-500'
    };

    const toast = document.createElement('div');
    toast.id = 'sakuku-toast';
    toast.className = `fixed bottom-6 right-6 z-50 px-4 py-3 rounded-xl text-white text-sm font-medium shadow-lg transition-all duration-300 ${colors[type] || colors.info}`;
    toast.textContent = message;
    document.body.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(8px)';
        setTimeout(() => toast.remove(), 300);
    }, 2500);
}

// ============================================
// 14. SECURITY HELPER
// ============================================

function escapeHtml(str) {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

// ============================================
// 15. INIT
// ============================================

initTheme();
updateCategoryDropdown();
renderCategoryChips();
updateLimitDisplay();
updateSummary();
renderTransactions();
renderMonthlySummary();
