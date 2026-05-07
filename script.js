// ─────────────────────────────────────
// EXPENSE TRACKER — script.js
// Plain vanilla JavaScript, no libraries
// ─────────────────────────────────────


// ── 1. LOAD SAVED DATA ──────────────────────────────
// localStorage keeps data even after page refresh.
// We parse it (or start with an empty array if nothing saved).

let transactions = JSON.parse(localStorage.getItem('transactions')) || [];


// ── 2. SAVE TO localStorage ──────────────────────────
function saveToStorage() {
  localStorage.setItem('transactions', JSON.stringify(transactions));
}


// ── 3. CALCULATE TOTALS ──────────────────────────────
function getBalance() {
  return transactions.reduce((total, t) => {
    return t.type === 'income' ? total + t.amount : total - t.amount;
  }, 0);
}

function getTotalIncome() {
  return transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);
}

function getTotalExpense() {
  return transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);
}


// ── 4. FORMAT CURRENCY ───────────────────────────────
function formatOMR(amount) {
  return 'OMR ' + amount.toFixed(2);
}


// ── 5. UPDATE SUMMARY CARDS ──────────────────────────
function updateSummary() {
  const balance = getBalance();

  // Update text
  document.getElementById('balance').textContent      = formatOMR(balance);
  document.getElementById('total-income').textContent  = formatOMR(getTotalIncome());
  document.getElementById('total-expense').textContent = formatOMR(getTotalExpense());

  // Turn balance red if negative
  const balanceEl = document.getElementById('balance');
  if (balance < 0) {
    balanceEl.style.color = 'var(--expense)';
  } else {
    balanceEl.style.color = 'var(--text)';
  }
}


// ── 6. RENDER THE TRANSACTION LIST ───────────────────
function renderList() {
  const list     = document.getElementById('transaction-list');
  const emptyMsg = document.getElementById('empty-msg');

  // Clear the current list
  list.innerHTML = '';

  if (transactions.length === 0) {
    emptyMsg.style.display = 'block';
    return;
  }

  emptyMsg.style.display = 'none';

  // Loop through transactions and build HTML for each
  transactions.forEach(function(t) {
    const li = document.createElement('li');
    li.classList.add('transaction-item', t.type);

    // Show + for income, - for expense
    const sign = t.type === 'income' ? '+' : '-';

    li.innerHTML = `
      <span class="transaction-desc">${t.description}</span>
      <span class="transaction-amount">${sign} ${formatOMR(t.amount)}</span>
      <button class="btn-delete" onclick="deleteTransaction(${t.id})">✕</button>
    `;

    list.appendChild(li);
  });
}


// ── 7. DELETE A TRANSACTION ──────────────────────────
function deleteTransaction(id) {
  // Filter out the transaction with this id
  transactions = transactions.filter(t => t.id !== id);
  saveToStorage();
  updateSummary();
  renderList();
}


// ── 8. HANDLE FORM SUBMIT ────────────────────────────
document.getElementById('transaction-form').addEventListener('submit', function(e) {
  e.preventDefault(); // stop page from refreshing

  // Get values from the form
  const description = document.getElementById('description').value.trim();
  const amount      = parseFloat(document.getElementById('amount').value);
  const type        = document.getElementById('type').value;

  // Clear previous errors
  document.getElementById('desc-error').classList.remove('visible');
  document.getElementById('amount-error').classList.remove('visible');

  // Validate — show errors if something is missing
  let hasError = false;

  if (description === '') {
    document.getElementById('desc-error').classList.add('visible');
    hasError = true;
  }

  if (isNaN(amount) || amount <= 0) {
    document.getElementById('amount-error').classList.add('visible');
    hasError = true;
  }

  if (hasError) return;

  // Build the transaction object
  const newTransaction = {
    id:          Date.now(), // unique id using current timestamp
    description: description,
    amount:      amount,
    type:        type
  };

  // Add to array, save, and re-render
  transactions.push(newTransaction);
  saveToStorage();
  updateSummary();
  renderList();

  // Clear the form fields
  this.reset();
});


// ── 9. INITIALISE ON PAGE LOAD ───────────────────────
updateSummary();
renderList();
