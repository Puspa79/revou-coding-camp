# Requirements Document

## Introduction

Sakuku adalah aplikasi pencatat keuangan pribadi berbasis web yang ringan dan mudah digunakan. Aplikasi ini memungkinkan pengguna mencatat pemasukan dan pengeluaran, mengkategorikan transaksi, menetapkan batas pengeluaran, dan melihat ringkasan bulanan.

Dibangun sebagai standalone web application tanpa backend, menggunakan HTML, CSS, dan Vanilla JavaScript murni dengan penyimpanan data di browser LocalStorage.

Proyek ini memenuhi persyaratan CodingCamp challenge dengan mengimplementasikan semua 5 fitur opsional yang tersedia.

## Requirements

### Functional Requirements

#### FR-1: Transaction Management

1. Users MUST be able to add new transactions with description, amount, type (income/expense), and category.
2. Users MUST be able to delete existing transactions.
3. The system MUST display all transactions in a scrollable list.
4. Each transaction MUST show description, amount, category, date, and a delete button.
5. The system MUST auto-capture the current date and time when a transaction is created.
6. The system MUST validate that amount is a positive number before saving.

#### FR-2: Financial Summary

1. The system MUST display total income across all transactions.
2. The system MUST display total expenses across all transactions.
3. The system MUST display current balance (income minus expenses).
4. The balance MUST turn red when it is negative.
5. All amounts MUST be formatted in Indonesian Rupiah (Rp).

#### FR-3: Category Management

1. The system MUST provide default categories: Gaji, Makanan, Transportasi, Belanja, Hiburan, Kesehatan.
2. Users MUST be able to add custom categories.
3. The system MUST prevent duplicate categories (case-insensitive).
4. New categories MUST be immediately available in the transaction form dropdown.
5. The system MUST auto-select a newly created category in the dropdown.

#### FR-4: Transaction Sorting

1. Users MUST be able to sort transactions by latest (newest first).
2. Users MUST be able to sort transactions by oldest (oldest first).
3. Users MUST be able to sort transactions by amount descending (highest first).
4. Users MUST be able to sort transactions by amount ascending (lowest first).
5. Users MUST be able to sort transactions by category alphabetically (A-Z).

#### FR-5: Spending Limit and Alerts

1. Users MUST be able to set a spending limit (maximum expense threshold).
2. The system MUST display the current spending limit setting.
3. The system MUST show an alert banner when total expenses exceed the limit.
4. The alert MUST display the amount over the limit.
5. Individual transactions that exceed the limit on their own MUST be visually highlighted.
6. Users MUST be able to update or remove the spending limit.
7. The spending limit MUST persist across browser sessions.

#### FR-6: Monthly Summary View

1. The system MUST display the current month and year.
2. Users MUST be able to navigate to previous and next months.
3. The system MUST show monthly income total for the selected month.
4. The system MUST show monthly expense total for the selected month.
5. The system MUST show monthly balance for the selected month.
6. The system MUST display expense breakdown by category for the selected month.
7. Each category MUST show its percentage relative to total monthly expenses.
8. The system MUST handle months with no transactions gracefully.

#### FR-7: Theme Toggle

1. The system MUST support light mode with a soft pink pastel color scheme.
2. The system MUST support dark mode with a dark gray color scheme.
3. A toggle button MUST switch between light and dark mode.
4. The theme preference MUST persist across browser sessions.
5. Theme transitions MUST be smooth (CSS transition).

#### FR-8: Data Persistence

1. All transactions MUST be stored in browser LocalStorage.
2. Categories MUST be stored in LocalStorage.
3. The spending limit MUST be stored in LocalStorage.
4. The theme preference MUST be stored in LocalStorage.
5. All data MUST persist across browser sessions.

### Technical Constraints

#### TC-1: Technology Stack

1. The project MUST use HTML5 for structure.
2. The project MUST use CSS3 for styling.
3. The project MUST use Vanilla JavaScript (ES6+) only — no frameworks (React, Vue, Angular, etc.).
4. Tailwind CSS via CDN is allowed for utility classes.
5. No backend server is required or allowed.
6. No build tools or bundlers are required.

#### TC-2: Data Storage

1. The project MUST use the browser LocalStorage API exclusively.
2. All data MUST be stored client-side only.
3. No server-side persistence is allowed.

#### TC-3: File Structure

1. There MUST be only 1 CSS file inside the `css/` folder.
2. There MUST be only 1 JavaScript file inside the `js/` folder.
3. Code MUST be clean and readable.
4. No test files are required.

#### TC-4: Browser Compatibility

1. The application MUST work in modern browsers: Chrome, Firefox, Edge, and Safari.
2. The application MUST be deployable as a static site (GitHub Pages).

### Non-Functional Requirements

#### NFR-1: Simplicity

1. The interface MUST be clean and minimal.
2. The application MUST require no installation or complex setup.
3. Users MUST be able to start using the app by opening `index.html` directly.

#### NFR-2: Performance

1. The application MUST load in under 1 second.
2. UI interactions MUST respond in under 100ms.
3. There MUST be no noticeable lag when adding or deleting transactions.

#### NFR-3: Visual Design

1. The application MUST have a user-friendly aesthetic.
2. The layout MUST have a clear visual hierarchy.
3. Typography MUST be readable.
4. The layout MUST be responsive and mobile-friendly.

#### NFR-4: Security

1. All user input MUST be escaped before rendering to the DOM to prevent XSS.
2. Numeric inputs MUST be validated before processing.
3. Negative or zero amounts MUST be rejected.

### Optional Challenges

All 5 optional challenges from the CodingCamp requirements are implemented:

1. ✅ Allow users to add custom categories
2. ✅ Add a monthly summary view
3. ✅ Sort transactions by amount or category
4. ✅ Highlight spending over a set limit
5. ✅ Dark/light mode toggle

## Glossary

- **Transaction**: A single financial record representing either income or an expense.
- **Income**: Money received (e.g., salary, freelance payment).
- **Expense**: Money spent (e.g., food, transportation).
- **Balance**: The difference between total income and total expenses.
- **Spending Limit**: A user-defined maximum threshold for total expenses.
- **Category**: A label used to group transactions by type (e.g., Makanan, Transportasi).
- **LocalStorage**: A browser API that stores key-value data persistently on the client side.
- **Monthly Summary**: An aggregated view of transactions filtered to a specific month and year.
- **Toast Notification**: A temporary, non-blocking UI message shown after user actions.
