const prices = { Bus: 8000, Coster: 7000, Hiace: 5000, Higer: 7000, Car: 4000 };
const key = "mira-adventure-web-data";
const loginUser = "admin";
const loginPassword = "mira123";
const loginSessionKey = "mira-adventure-login-session";
const tableLimit = 80;
const defaultBillPan = "621267176";
const defaultBillNote = "Payment is due within the first 5 days of each month.";
const defaultBillGeneratedBy = "Remas Dahal";
let renderTimer = null;

const sample = {
  companies: [
    { id: 1, particular: "Himalayan Tours", vehicles: ["BA 2 KHA 1234", "BA 3 KHA 5544"], billNumber: "B-001", date: today(), monthOfPayment: today().slice(0, 7), totalAmount: 15000, status: "Paid", dateOfPayment: today(), fileNumber: "F-01" },
    { id: 2, particular: "City Link Transport", vehicles: ["BA 4 KHA 4554", "BA 5 KHA 8877", "BA 6 KHA 2020"], billNumber: "B-002", date: today(), monthOfPayment: today().slice(0, 7), totalAmount: 16000, status: "Unpaid", dateOfPayment: "", fileNumber: "F-02" }
  ],
  monthly: [
    { id: 1, company: "Himalayan Tours", owner: "Aarav Shrestha", address: "Kathmandu", contact: "9800000001", items: [{ vehicleNumber: "BA 2 KHA 1234", vehicleType: "Hiace", rate: 5000 }, { vehicleNumber: "BA 3 KHA 5544", vehicleType: "Hiace", rate: 5000 }], due: today(), status: "Paid", notes: "Sample" },
    { id: 2, company: "City Link Transport", owner: "Sita Gurung", address: "Kathmandu", contact: "9800000002", items: [{ vehicleNumber: "BA 4 KHA 4554", vehicleType: "Bus", rate: 8000 }, { vehicleNumber: "BA 5 KHA 8877", vehicleType: "Bus", rate: 8000 }, { vehicleNumber: "BA 6 KHA 2020", vehicleType: "Bus", rate: 8000 }], due: today(), status: "Unpaid", notes: "Pending" }
  ],
  daily: [
    { id: 1, date: today(), vehicle: "BA 5 PA 2024", type: "Car", entry: "09:20", exit: "11:10", amount: 150, notes: "Morning" }
  ],
  expenses: [
    { id: 1, date: today(), particular: "Cleaning", debit: 500, credit: 0, review: "Morning cleaning" },
    { id: 2, date: today(), particular: "Daily collection deposit", debit: 0, credit: 150, review: "Sample credit" }
  ],
  billings: [
    {
      id: 1,
      invoice: "A2902",
      companyName: "Chitwan Safai Travel Pvt. Ltd.",
      address: "Baluwatar-4, Kathmandu-44600",
      contact: "+977 9851361231",
      pan: defaultBillPan,
      billDate: today(),
      paymentMonth: today().slice(0, 7),
      nepaliMonth: "Baisakh",
      items: [{ vehicleNumber: "BA 1 PA 1281", vehicleType: "Bus", qty: 1, rate: 8000 }],
      discount: 0,
      status: "Unpaid",
      approvedBy: "Yam Raj Sapkota",
      generatedBy: defaultBillGeneratedBy,
      note: defaultBillNote
    }
  ]
};

let data = load();
let editingBillingId = null;
let editingMonthlyId = null;

setupLogin();

document.getElementById("today").textContent = new Date().toLocaleDateString();

document.querySelectorAll(".nav").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".nav").forEach((item) => item.classList.remove("active"));
    document.querySelectorAll(".page").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    document.getElementById(button.dataset.page).classList.add("active");
    document.getElementById("pageTitle").textContent = button.textContent;
    scheduleRender();
  });
});

document.getElementById("monthlyForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = new FormData(event.target);
  const items = getMonthlyItemsFromForm();
  if (!items.length) {
    alert("Add at least one vehicle.");
    return;
  }
  const monthlyRecord = {
    id: editingMonthlyId || Date.now(),
    company: form.get("company"),
    owner: form.get("owner"),
    address: form.get("address"),
    contact: form.get("contact"),
    items,
    due: form.get("due"),
    status: form.get("status"),
    notes: form.get("notes")
  };
  const index = data.monthly.findIndex((row) => row.id === editingMonthlyId);
  if (index >= 0) data.monthly[index] = monthlyRecord;
  else data.monthly.push(monthlyRecord);
  clearMonthlyEdit();
  save();
});

document.getElementById("dailyForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = new FormData(event.target);
  data.daily.push({
    id: Date.now(),
    date: form.get("date"),
    vehicle: form.get("vehicle").toUpperCase(),
    type: form.get("type"),
    entry: form.get("entry"),
    exit: form.get("exit"),
    amount: Number(form.get("amount") || 0),
    notes: form.get("notes")
  });
  event.target.reset();
  setFormDefaults();
  save();
});

document.getElementById("companyForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = new FormData(event.target);
  data.companies.push({
    id: Date.now(),
    particular: form.get("particular"),
    vehicles: splitVehicles(form.get("vehicles")),
    billNumber: form.get("billNumber"),
    date: form.get("date"),
    monthOfPayment: form.get("monthOfPayment"),
    totalAmount: Number(form.get("totalAmount") || 0),
    status: form.get("status"),
    dateOfPayment: form.get("dateOfPayment"),
    fileNumber: form.get("fileNumber")
  });
  event.target.reset();
  setFormDefaults();
  save();
});

document.getElementById("expenseForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = new FormData(event.target);
  data.expenses.push({
    id: Date.now(),
    date: form.get("date"),
    particular: form.get("particular"),
    debit: Number(form.get("debit") || 0),
    credit: Number(form.get("credit") || 0),
    review: form.get("review")
  });
  event.target.reset();
  setFormDefaults();
  save();
});

document.getElementById("billingForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = new FormData(event.target);
  const items = getBillingItemsFromForm();
  if (!items.length) {
    alert("Add at least one vehicle.");
    return;
  }
  const bill = {
    id: editingBillingId || Date.now(),
    invoice: form.get("invoice"),
    companyName: form.get("companyName"),
    address: form.get("address"),
    contact: form.get("contact"),
    pan: form.get("pan"),
    billDate: form.get("billDate"),
    paymentMonth: form.get("paymentMonth"),
    nepaliMonth: form.get("nepaliMonth"),
    items,
    discount: Number(form.get("discount") || 0),
    status: form.get("status"),
    approvedBy: form.get("approvedBy"),
    generatedBy: form.get("generatedBy"),
    note: form.get("note")
  };
  const index = data.billings.findIndex((row) => row.id === editingBillingId);
  if (index >= 0) data.billings[index] = bill;
  else data.billings.push(bill);
  clearBillingEdit();
  save();
});

document.getElementById("cancelBillingEdit").addEventListener("click", clearBillingEdit);
document.getElementById("cancelMonthlyEdit").addEventListener("click", clearMonthlyEdit);
document.getElementById("addBillingVehicle").addEventListener("click", () => addBillingItem());
document.getElementById("addMonthlyVehicle").addEventListener("click", () => addMonthlyItem());

document.getElementById("companySearch").addEventListener("input", scheduleRender);
document.getElementById("monthlySearch").addEventListener("input", scheduleRender);
document.getElementById("dailySearch").addEventListener("input", scheduleRender);
document.getElementById("expenseSearch").addEventListener("input", scheduleRender);
document.getElementById("billingSearch").addEventListener("input", scheduleRender);

document.getElementById("resetBtn").addEventListener("click", () => {
  if (!confirm("Reset all sample data?")) return;
  data = structuredClone(sample);
  save();
});

document.getElementById("pdfBtn").addEventListener("click", printReport);
document.getElementById("backupBtn").addEventListener("click", backupData);
document.getElementById("restoreInput").addEventListener("change", restoreData);
document.getElementById("logoutBtn").addEventListener("click", logout);

function setupLogin() {
  const form = document.getElementById("loginForm");
  const error = document.getElementById("loginError");

  if (sessionStorage.getItem(loginSessionKey) === "yes") {
    unlockApp();
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const username = document.getElementById("loginUser").value.trim();
    const password = document.getElementById("loginPassword").value;

    if (username === loginUser && password === loginPassword) {
      sessionStorage.setItem(loginSessionKey, "yes");
      form.reset();
      error.textContent = "";
      unlockApp();
      return;
    }

    error.textContent = "Invalid username or password.";
  });
}

function unlockApp() {
  document.body.classList.remove("auth-locked");
}

function logout() {
  sessionStorage.removeItem(loginSessionKey);
  document.body.classList.add("auth-locked");
  document.getElementById("loginUser").focus();
}

function load() {
  const saved = localStorage.getItem(key);
  const loaded = saved ? JSON.parse(saved) : structuredClone(sample);
  loaded.companies ||= structuredClone(sample.companies);
  loaded.monthly ||= [];
  loaded.monthly.forEach((row) => {
    row.items = monthlyItems(row);
  });
  loaded.daily ||= [];
  loaded.expenses ||= structuredClone(sample.expenses);
  loaded.billings ||= structuredClone(sample.billings);
  loaded.billings.forEach((bill) => {
    bill.items = billingItems(bill);
    bill.nepaliMonth ||= "Baisakh";
    bill.pan ||= defaultBillPan;
    bill.generatedBy ||= defaultBillGeneratedBy;
    bill.note ||= defaultBillNote;
  });
  return loaded;
}

function save() {
  localStorage.setItem(key, JSON.stringify(data));
  scheduleRender();
}

function scheduleRender() {
  window.clearTimeout(renderTimer);
  renderTimer = window.setTimeout(render, 80);
}

function today() {
  return new Date().toISOString().slice(0, 10);
}

function money(value) {
  return `Rs. ${Number(value || 0).toLocaleString("en-IN")}`;
}

function setFormDefaults() {
  document.querySelector("#companyForm [name='date']").value = today();
  document.querySelector("#companyForm [name='monthOfPayment']").value = today().slice(0, 7);
  document.querySelector("#monthlyForm [name='due']").value = today();
  document.querySelector("#dailyForm [name='date']").value = today();
  document.querySelector("#dailyForm [name='entry']").value = new Date().toTimeString().slice(0, 5);
  document.querySelector("#expenseForm [name='date']").value = today();
  document.querySelector("#billingForm [name='billDate']").value = today();
  document.querySelector("#billingForm [name='paymentMonth']").value = today().slice(0, 7);
  document.querySelector("#billingForm [name='nepaliMonth']").value = "Baisakh";
  document.querySelector("#billingForm [name='discount']").value = 0;
  document.querySelector("#billingForm [name='pan']").value = defaultBillPan;
  document.querySelector("#billingForm [name='generatedBy']").value = defaultBillGeneratedBy;
  document.querySelector("#billingForm [name='note']").value = defaultBillNote;
  renderMonthlyItems([{ vehicleNumber: "", vehicleType: "Car", rate: prices.Car }]);
  renderBillingItems([{ vehicleNumber: "", vehicleType: "Car", qty: 1, rate: prices.Car }]);
}

function render() {
  const todayText = today();
  const activePage = document.querySelector(".page.active")?.id || "dashboard";
  const todayDaily = data.daily.filter((row) => row.date === todayText);
  const todayExpenses = data.expenses.filter((row) => row.date === todayText);
  const todayIncome = todayDaily.reduce((sum, row) => sum + Number(row.amount || 0), 0);
  const todayDebit = todayExpenses.reduce((sum, row) => sum + Number(row.debit || 0), 0);
  const todayCredit = todayExpenses.reduce((sum, row) => sum + Number(row.credit || 0), 0);
  const unpaidMonthly = data.monthly.filter((row) => row.status === "Unpaid");
  const unpaidBills = data.billings.filter((row) => row.status === "Unpaid");
  document.getElementById("totalMonthly").textContent = data.monthly.reduce((sum, row) => sum + monthlyItems(row).length, 0);
  document.getElementById("dailyVehicles").textContent = todayDaily.length;
  document.getElementById("monthlyRevenue").textContent = money(data.monthly.filter((row) => row.status === "Paid").reduce((sum, row) => sum + monthlyTotal(row), 0));
  document.getElementById("pendingPayments").textContent = money(unpaidMonthly.reduce((sum, row) => sum + monthlyTotal(row), 0) + unpaidBills.reduce((sum, row) => sum + billTotal(row), 0));

  if (activePage === "dashboard") {
    document.getElementById("todaySummary").innerHTML = [
      insight("Daily income", money(todayIncome)),
      insight("Expense debit", money(todayDebit)),
      insight("Expense credit", money(todayCredit)),
      insight("Net today", money(todayIncome + todayCredit - todayDebit))
    ].join("");
    document.getElementById("attentionSummary").innerHTML = [
      attention(`${unpaidMonthly.length} unpaid monthly compan${unpaidMonthly.length === 1 ? "y" : "ies"}`, money(unpaidMonthly.reduce((sum, row) => sum + monthlyTotal(row), 0))),
      attention(`${unpaidBills.length} unpaid bill${unpaidBills.length === 1 ? "" : "s"}`, money(unpaidBills.reduce((sum, row) => sum + billTotal(row), 0))),
      attention(`${data.companies.length} company month record${data.companies.length === 1 ? "" : "s"}`, `${data.companies.reduce((sum, row) => sum + splitVehicles(vehicleText(row)).length, 0)} vehicles`)
    ].join("");
    document.getElementById("recentDaily").innerHTML = table(
      ["Date", "Vehicle", "Type", "Amount"],
      data.daily.slice(-5).reverse().map((row) => [row.date, row.vehicle, row.type, money(row.amount)])
    );
    document.getElementById("recentBills").innerHTML = table(
      ["Invoice", "Name", "Total", "Status"],
      data.billings.slice(-5).reverse().map((row) => [
        `<strong class="invoice-number">${row.invoice}</strong>`,
        row.companyName,
        money(billTotal(row)),
        billingStatusControl(row)
      ])
    );
    return;
  }

  if (activePage === "companies") {
    const companySearch = document.getElementById("companySearch").value.toLowerCase();
    const companyRows = data.companies.filter((row) => `${row.particular || row.name || ""} ${vehicleText(row)} ${row.billNumber || ""} ${row.fileNumber || ""} ${row.monthOfPayment || row.month || ""}`.toLowerCase().includes(companySearch));
    document.getElementById("companyTable").innerHTML = table(
      ["SN", "Company / Particular", "Vehicles", "Bill Number", "Date", "Month", "Total Amount", "Status", "Date of Payment", "File Number", ""],
      companyRows.map((row) => [
        data.companies.indexOf(row) + 1,
        row.particular || row.name || "-",
        vehicleBadges(row),
        row.billNumber || "-",
        row.date || "-",
        row.monthOfPayment || row.month || "-",
        money(row.totalAmount ?? row.amount),
        companyStatus(row),
        row.dateOfPayment || "-",
        row.fileNumber || "-",
        `<button class="delete" onclick="deleteCompany(${row.id})">Delete</button>`
      ])
    );
    return;
  }

  if (activePage === "monthly") {
    const monthlySearch = document.getElementById("monthlySearch").value.toLowerCase();
    const monthlyRows = data.monthly.filter((row) => `${row.company} ${monthlyVehicleText(row)} ${row.owner || ""} ${row.address || ""} ${row.contact || ""}`.toLowerCase().includes(monthlySearch));
    document.getElementById("monthlyTable").innerHTML = table(
      ["Company", "Vehicles", "Total", "Due", "Status", ""],
      monthlyRows.map((row) => [
        `<strong>${row.company}</strong><br><span class="muted-cell">${row.owner || "-"}${row.address ? ` / ${row.address}` : ""}${row.contact ? ` / ${row.contact}` : ""}</span>`,
        monthlyVehicleBadges(row),
        money(monthlyTotal(row)),
        row.due,
        status(row),
        `<div class="row-actions"><button class="edit" onclick="editMonthly(${row.id})">Edit</button><button class="print" onclick="createBillFromMonthly(${row.id})">Create Bill</button><button class="delete" onclick="deleteMonthly(${row.id})">Delete</button></div>`
      ])
    );
    return;
  }

  if (activePage === "daily") {
    const dailySearch = document.getElementById("dailySearch").value.toLowerCase();
    const dailyRows = data.daily.filter((row) => row.vehicle.toLowerCase().includes(dailySearch));
    document.getElementById("dailyTable").innerHTML = table(
      ["Date", "Vehicle", "Type", "Entry", "Exit", "Amount", ""],
      dailyRows.map((row) => [row.date, row.vehicle, row.type, row.entry, row.exit || "-", money(row.amount), `<button class="delete" onclick="deleteDaily(${row.id})">Delete</button>`])
    );
    const expenseSearch = document.getElementById("expenseSearch").value.toLowerCase();
    const expenseRows = data.expenses.filter((row) => `${row.particular} ${row.date}`.toLowerCase().includes(expenseSearch));
    const totalDebit = data.expenses.reduce((sum, row) => sum + Number(row.debit || 0), 0);
    const totalCredit = data.expenses.reduce((sum, row) => sum + Number(row.credit || 0), 0);
    document.getElementById("totalDebit").textContent = money(totalDebit);
    document.getElementById("totalCredit").textContent = money(totalCredit);
    document.getElementById("expenseBalance").textContent = money(totalCredit - totalDebit);
    document.getElementById("expenseTable").innerHTML = table(
      ["SN", "Date", "Particular", "Debit", "Credit", "Review", ""],
      expenseRows.map((row, index) => [index + 1, row.date, row.particular, money(row.debit), money(row.credit), row.review || "-", `<button class="delete" onclick="deleteExpense(${row.id})">Delete</button>`])
    );
    return;
  }

  if (activePage === "billing") {
    const billingSearch = document.getElementById("billingSearch").value.toLowerCase();
    const billingRows = orderedBillings().filter((row) => `${row.invoice} ${row.companyName} ${billingVehicleText(row)}`.toLowerCase().includes(billingSearch));
    document.getElementById("billingTable").innerHTML = table(
      ["Invoice", "Name", "Vehicle", "Month", "Total", "Status", ""],
      billingRows.map((row) => [
        `<strong class="invoice-number">${row.invoice}</strong>`,
        row.companyName,
        billingVehicleText(row),
        row.paymentMonth,
        money(billTotal(row)),
        companyStatus(row),
        `<div class="row-actions"><button class="edit" onclick="editBilling(${row.id})">Edit</button><button class="print" onclick="viewBill(${row.id})">View Bill</button><button class="duplicate" onclick="duplicateBilling(${row.id})">Duplicate</button><button class="delete" onclick="deleteBilling(${row.id})">Delete</button></div>`
      ])
    );
  }
}

function insight(label, value) {
  return `<article><span>${label}</span><strong>${value}</strong></article>`;
}

function attention(label, value) {
  return `<div class="attention-item"><span>${label}</span><strong>${value}</strong></div>`;
}

function orderedBillings() {
  return [...data.billings].sort((a, b) => (b.sortId || b.id || 0) - (a.sortId || a.id || 0));
}

function status(row) {
  const overdue = row.status === "Unpaid" && row.due <= today();
  const className = overdue ? "overdue" : row.status.toLowerCase();
  return `<span class="${className}">${overdue ? "Overdue" : row.status}</span>`;
}

function monthlyItems(row) {
  if (Array.isArray(row.items) && row.items.length) return row.items;
  if (row.vehicle) {
    return [{ vehicleNumber: row.vehicle, vehicleType: row.type || "Car", rate: Number(row.price || prices[row.type] || 0) }];
  }
  return [];
}

function monthlyTotal(row) {
  return monthlyItems(row).reduce((sum, item) => sum + Number(item.rate || 0), 0);
}

function monthlyVehicleText(row) {
  return monthlyItems(row).map((item) => item.vehicleNumber).filter(Boolean).join(", ");
}

function monthlyVehicleBadges(row) {
  const items = monthlyItems(row);
  if (!items.length) return "-";
  return `<div class="vehicle-list"><strong>${items.length} vehicle${items.length === 1 ? "" : "s"}</strong>${items.map((item) => `<span class="vehicle-pill">${item.vehicleNumber} / ${item.vehicleType} / ${money(item.rate)}</span>`).join("")}</div>`;
}

function companyStatus(row) {
  const className = row.status === "Paid" ? "paid" : "unpaid";
  return `<span class="${className}">${row.status}</span>`;
}

function billingStatusControl(row) {
  return `
    <select class="status-select ${row.status === "Paid" ? "paid-select" : "unpaid-select"}" onchange="updateBillingStatus(${row.id}, this.value)">
      <option ${row.status === "Paid" ? "selected" : ""}>Paid</option>
      <option ${row.status === "Unpaid" ? "selected" : ""}>Unpaid</option>
    </select>
  `;
}

function splitVehicles(value) {
  return String(value || "")
    .split(/\n|,/)
    .map((item) => item.trim().toUpperCase())
    .filter(Boolean);
}

function vehicleText(row) {
  if (Array.isArray(row.vehicles)) return row.vehicles.join(", ");
  return row.vehicles || row.vehicle || "";
}

function vehicleBadges(row) {
  const vehicles = splitVehicles(vehicleText(row));
  if (!vehicles.length) return "-";
  return `<div class="vehicle-list"><strong>${vehicles.length} vehicle${vehicles.length === 1 ? "" : "s"}</strong>${vehicles.map((vehicle) => `<span class="vehicle-pill">${vehicle}</span>`).join("")}</div>`;
}

function table(headers, rows) {
  if (!rows.length) return "<p>No records found.</p>";
  const visibleRows = rows.slice(0, tableLimit);
  const more = rows.length > tableLimit ? `<p class="table-note">Showing ${tableLimit} of ${rows.length} records. Use search to narrow the list.</p>` : "";
  return `
    ${more}
    <table>
      <thead><tr>${headers.map((header) => `<th>${header}</th>`).join("")}</tr></thead>
      <tbody>${visibleRows.map((row) => `<tr>${row.map((cell) => `<td>${cell}</td>`).join("")}</tr>`).join("")}</tbody>
    </table>
  `;
}

function deleteMonthly(id) {
  if (!confirm("Delete this monthly company?")) return;
  data.monthly = data.monthly.filter((row) => row.id !== id);
  if (editingMonthlyId === id) clearMonthlyEdit();
  save();
}

function editMonthly(id) {
  const monthly = data.monthly.find((row) => row.id === id);
  if (!monthly) return;
  editingMonthlyId = id;
  const form = document.getElementById("monthlyForm");
  form.elements.company.value = monthly.company || "";
  form.elements.owner.value = monthly.owner || "";
  form.elements.address.value = monthly.address || "";
  form.elements.contact.value = monthly.contact || "";
  form.elements.due.value = monthly.due || today();
  form.elements.status.value = monthly.status || "Unpaid";
  form.elements.notes.value = monthly.notes || "";
  renderMonthlyItems(monthlyItems(monthly));
  document.getElementById("monthlyFormTitle").textContent = "Edit Monthly Company";
  document.querySelector('[data-page="monthly"]').click();
}

function clearMonthlyEdit() {
  editingMonthlyId = null;
  document.getElementById("monthlyForm").reset();
  document.getElementById("monthlyFormTitle").textContent = "Add Monthly Company";
  document.querySelector("#monthlyForm [name='due']").value = today();
  renderMonthlyItems([{ vehicleNumber: "", vehicleType: "Car", rate: prices.Car }]);
}

function createBillFromMonthly(id) {
  const monthly = data.monthly.find((row) => row.id === id);
  if (!monthly) return;
  editingBillingId = null;
  const form = document.getElementById("billingForm");
  form.reset();
  form.elements.invoice.value = nextInvoiceNumber();
  form.elements.companyName.value = monthly.company || "";
  form.elements.address.value = monthly.address || "";
  form.elements.contact.value = monthly.contact || "";
  form.elements.pan.value = defaultBillPan;
  form.elements.billDate.value = monthly.due || today();
  form.elements.paymentMonth.value = (monthly.due || today()).slice(0, 7);
  form.elements.nepaliMonth.value = "Baisakh";
  form.elements.discount.value = 0;
  form.elements.status.value = monthly.status || "Unpaid";
  form.elements.generatedBy.value = defaultBillGeneratedBy;
  form.elements.note.value = monthly.notes || defaultBillNote;
  renderBillingItems(monthlyItems(monthly).map((item) => ({
    vehicleNumber: item.vehicleNumber,
    vehicleType: item.vehicleType || "Car",
    qty: 1,
    rate: Number(item.rate || prices[item.vehicleType] || 0)
  })));
  document.getElementById("billingFormTitle").textContent = "Create Bill";
  document.querySelector('[data-page="billing"]').click();
}

function nextInvoiceNumber() {
  const next = data.billings.length + 1;
  return `B-${String(next).padStart(3, "0")}`;
}

function deleteCompany(id) {
  if (!confirm("Delete this company record?")) return;
  data.companies = data.companies.filter((row) => row.id !== id);
  save();
}

function deleteDaily(id) {
  if (!confirm("Delete this daily entry?")) return;
  data.daily = data.daily.filter((row) => row.id !== id);
  save();
}

function deleteExpense(id) {
  if (!confirm("Delete this expenditure record?")) return;
  data.expenses = data.expenses.filter((row) => row.id !== id);
  save();
}

function editBilling(id) {
  const bill = data.billings.find((row) => row.id === id);
  if (!bill) return;
  editingBillingId = id;
  const form = document.getElementById("billingForm");
  Object.entries(bill).forEach(([key, value]) => {
    if (key === "items") return;
    if (form.elements[key]) form.elements[key].value = value ?? "";
  });
  renderBillingItems(billingItems(bill));
  document.getElementById("billingFormTitle").textContent = "Edit Bill";
  document.querySelector('[data-page="billing"]').click();
}

function duplicateBilling(id) {
  const billIndex = data.billings.findIndex((row) => row.id === id);
  const bill = data.billings[billIndex];
  if (!bill) return;
  const copy = structuredClone(bill);
  copy.id = Date.now();
  copy.sortId = bill.sortId || bill.id;
  copy.billDate = today();
  copy.status = "Unpaid";
  copy.pan = copy.pan || defaultBillPan;
  copy.generatedBy = copy.generatedBy || defaultBillGeneratedBy;
  copy.note = copy.note || defaultBillNote;
  data.billings.splice(billIndex + 1, 0, copy);
  save();
}

function clearBillingEdit() {
  editingBillingId = null;
  document.getElementById("billingForm").reset();
  document.getElementById("billingFormTitle").textContent = "Create Bill";
  setFormDefaults();
}

function deleteBilling(id) {
  if (!confirm("Delete this bill?")) return;
  data.billings = data.billings.filter((row) => row.id !== id);
  save();
}

function updateBillingStatus(id, status) {
  const bill = data.billings.find((row) => row.id === id);
  if (!bill) return;
  bill.status = status;
  save();
}

function billTotal(bill) {
  const subtotal = billingItems(bill).reduce((sum, item) => sum + Number(item.qty || 1) * Number(item.rate || 0), 0);
  return Math.max(0, subtotal - Number(bill.discount || 0));
}

function billingItems(bill) {
  if (Array.isArray(bill.items) && bill.items.length) return bill.items;
  if (bill.vehicleNumber) {
    return [{ vehicleNumber: bill.vehicleNumber, vehicleType: bill.vehicleType || "Car", qty: Number(bill.qty || 1), rate: Number(bill.rate || prices[bill.vehicleType] || 0) }];
  }
  return [];
}

function billingVehicleText(bill) {
  return billingItems(bill).map((item) => item.vehicleNumber).filter(Boolean).join(", ");
}

function renderBillingItems(items) {
  const container = document.getElementById("billingItems");
  container.innerHTML = "";
  items.forEach((item) => addBillingItem(item));
}

function renderMonthlyItems(items) {
  const container = document.getElementById("monthlyItems");
  container.innerHTML = "";
  items.forEach((item) => addMonthlyItem(item));
}

function addMonthlyItem(item = { vehicleNumber: "", vehicleType: "Car", rate: prices.Car }) {
  const container = document.getElementById("monthlyItems");
  const row = document.createElement("div");
  row.className = "monthly-item";
  row.innerHTML = `
    <input class="monthly-vehicle" placeholder="Vehicle number" value="${escapeAttr(item.vehicleNumber || "")}" required />
    <select class="monthly-type">
      ${Object.keys(prices).map((type) => `<option ${type === (item.vehicleType || "Car") ? "selected" : ""}>${type}</option>`).join("")}
    </select>
    <input class="monthly-rate" type="number" min="0" value="${Number(item.rate || prices[item.vehicleType] || prices.Car)}" />
    <button class="delete" type="button">Remove</button>
  `;
  row.querySelector(".monthly-type").addEventListener("change", (event) => {
    row.querySelector(".monthly-rate").value = prices[event.target.value] || 0;
  });
  row.querySelector(".delete").addEventListener("click", () => {
    if (container.children.length > 1) row.remove();
  });
  container.appendChild(row);
}

function addBillingItem(item = { vehicleNumber: "", vehicleType: "Car", qty: 1, rate: prices.Car }) {
  const container = document.getElementById("billingItems");
  const row = document.createElement("div");
  row.className = "billing-item";
  row.innerHTML = `
    <input class="item-vehicle" placeholder="Vehicle number" value="${escapeAttr(item.vehicleNumber || "")}" required />
    <select class="item-type">
      ${Object.keys(prices).map((type) => `<option ${type === (item.vehicleType || "Car") ? "selected" : ""}>${type}</option>`).join("")}
    </select>
    <input class="item-qty" type="number" min="1" value="${Number(item.qty || 1)}" />
    <input class="item-rate" type="number" min="0" value="${Number(item.rate || prices[item.vehicleType] || prices.Car)}" />
    <button class="delete" type="button">Remove</button>
  `;
  row.querySelector(".item-type").addEventListener("change", (event) => {
    row.querySelector(".item-rate").value = prices[event.target.value] || 0;
  });
  row.querySelector(".delete").addEventListener("click", () => {
    if (container.children.length > 1) row.remove();
  });
  container.appendChild(row);
}

function getBillingItemsFromForm() {
  return Array.from(document.querySelectorAll(".billing-item"))
    .map((row) => ({
      vehicleNumber: row.querySelector(".item-vehicle").value.trim().toUpperCase(),
      vehicleType: row.querySelector(".item-type").value,
      qty: Number(row.querySelector(".item-qty").value || 1),
      rate: Number(row.querySelector(".item-rate").value || 0)
    }))
    .filter((item) => item.vehicleNumber);
}

function getMonthlyItemsFromForm() {
  return Array.from(document.querySelectorAll(".monthly-item"))
    .map((row) => ({
      vehicleNumber: row.querySelector(".monthly-vehicle").value.trim().toUpperCase(),
      vehicleType: row.querySelector(".monthly-type").value,
      rate: Number(row.querySelector(".monthly-rate").value || 0)
    }))
    .filter((item) => item.vehicleNumber);
}

function escapeAttr(value) {
  return String(value).replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");
}

function amountInWords(value) {
  const ones = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
  const tens = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
  const belowHundred = (number) => number < 20 ? ones[number] : `${tens[Math.floor(number / 10)]} ${ones[number % 10]}`.trim();
  const belowThousand = (number) => {
    if (number < 100) return belowHundred(number);
    return `${ones[Math.floor(number / 100)]} Hundred ${belowHundred(number % 100)}`.trim();
  };
  let number = Math.round(Number(value || 0));
  if (!number) return "Zero";
  const parts = [];
  if (number >= 100000) {
    parts.push(`${belowThousand(Math.floor(number / 100000))} Lakh`);
    number %= 100000;
  }
  if (number >= 1000) {
    parts.push(`${belowThousand(Math.floor(number / 1000))} Thousand`);
    number %= 1000;
  }
  if (number) parts.push(belowThousand(number));
  return parts.join(" ");
}

function billMarkup(bill, copyName) {
  const items = billingItems(bill);
  const subtotal = items.reduce((sum, item) => sum + Number(item.qty || 1) * Number(item.rate || 0), 0);
  const total = billTotal(bill);
  const monthLabel = formatBillMonth(bill.paymentMonth);
  const nepaliMonthLabel = bill.nepaliMonth || "Baisakh";
  return `
    <section class="bill ${copyName === "Customer Copy" ? "customer-copy" : ""}">
      <div class="bill-top">
        <div>
          <h1>Mira Adventure Billing</h1>
          <strong>Mira Adventure Pvt. Ltd.</strong>
          <span>Email: info.miraadventure@gmail.com</span>
        </div>
        <div class="bill-copy">${copyName}</div>
      </div>
      <div class="bill-meta">
        <div><b>Invoice to</b><br>${bill.companyName}<br>${bill.address || ""}<br>${bill.contact || ""}<br><span class="nepali-month"><b>Nepali Month:</b> ${nepaliMonthLabel}</span></div>
        <div><b>Invoice:</b> ${bill.invoice}<br><b>PAN:</b> ${bill.pan || "-"}<br><b>Date:</b> ${bill.billDate}<br><b>Month:</b> ${monthLabel}</div>
      </div>
      <table>
        <thead><tr><th>Sn.</th><th>Particular</th><th>QTY.</th><th>Rate</th><th>Total</th></tr></thead>
        <tbody>${items.map((item, index) => `<tr><td>${index + 1}.</td><td>${item.vehicleNumber} ${item.vehicleType} ${monthLabel}</td><td>${item.qty || 1}</td><td>${money(item.rate)}</td><td>${money(Number(item.qty || 1) * Number(item.rate || 0))}</td></tr>`).join("")}</tbody>
      </table>
      <div class="bill-total">
        <span>Discount</span><b>${money(bill.discount)}</b>
        <span>Total</span><b>${money(total)}</b>
        <span>Grand Total</span><b>${money(total)}</b>
      </div>
      <p class="in-words"><b>In Words:</b> ${amountInWords(total)} only/-</p>
      <p class="generated">Bill Generated By: ${bill.generatedBy || "-"}</p>
      <p class="note"># ${bill.note || "Payment is due within the first 5 days of each month."}<br>Thank you.</p>
      <div class="signature-row">
        <span></span>
        <span></span>
      </div>
    </section>
  `;
}

function formatBillMonth(value) {
  if (!value) return '-';
  const [year, month] = String(value).split('-');
  if (!year || !month) return value;
  const date = new Date(Number(year), Number(month) - 1, 1);
  return date.toLocaleString('en-US', { month: 'long' });
}

function printBill(id) {
  viewBill(id, true);
}

function viewBill(id, autoPrint = false) {
  const bill = data.billings.find((row) => row.id === id);
  if (!bill) return;
  const html = `
    <!doctype html>
    <html>
      <head>
        <title>Bill ${bill.invoice}</title>
        <style>
          @page { size: A4 portrait; margin: 6mm; }
          * { box-sizing: border-box; }
          body { margin: 0; color: #111827; font-family: Arial, sans-serif; }
          .sheet { width: 100%; height: 285mm; display: grid; grid-template-rows: 140mm 140mm; gap: 2mm; }
          .copy-wrap { min-height: 140mm; }
          .cut { border-top: 1px dashed #6b7280; margin: 0 0 2mm; }
          .bill { height: 138mm; overflow: hidden; border: 1px solid #111827; padding: 5mm 6mm 4mm; display: flex; flex-direction: column; }
          .bill-top { display: flex; justify-content: space-between; gap: 16px; border-bottom: 2px solid #111827; padding-bottom: 4px; }
          h1 { margin: 0 0 2px; font-size: 21px; line-height: 1.05; }
          strong { font-size: 13px; }
          span { display: block; }
          .bill-top span { font-size: 12px; margin-top: 1px; }
          .bill-copy { font-weight: 800; border: 1px solid #111827; padding: 5px 9px; height: fit-content; font-size: 12px; }
          .bill-meta { display: flex; justify-content: space-between; gap: 16px; margin: 6px 0 5px; font-size: 12px; line-height: 1.32; }
          .nepali-month { margin-top: 2px; font-size: 12px; font-weight: 700; }
          table { width: 100%; border-collapse: collapse; font-size: 12px; }
          th, td { border: 1px solid #111827; padding: 3px 5px; text-align: left; line-height: 1.2; }
          .bill-total { width: 225px; margin-left: auto; display: grid; grid-template-columns: 1fr 1fr; border: 1px solid #111827; border-top: 0; font-size: 12px; }
          .bill-total span, .bill-total b { padding: 3px 5px; border-top: 1px solid #111827; line-height: 1.15; }
          p { font-size: 12px; margin: 2px 0; line-height: 1.18; }
          .in-words { margin: 2px 0 0; }
          .generated { font-size: 11px; color: #374151; margin: 2px 0 0; }
          .note { color: #374151; margin: 2px 0 0; }
          .signature-row { display: grid; grid-template-columns: 1fr 1fr; gap: 28mm; margin-top: auto; padding-top: 9mm; }
          .signature-row span { border-top: 1px solid #111827; min-height: 1px; }
          .customer-copy { font-size: 14px; }
          .customer-copy table, .customer-copy .bill-meta, .customer-copy p, .customer-copy .bill-total { font-size: 14px; }
          .customer-copy h1 { font-size: 23px; }
        </style>
      </head>
      <body>
        <main class="sheet">
          ${billMarkup(bill, "Customer Copy")}
          <div class="copy-wrap">
            <div class="cut"></div>
            ${billMarkup(bill, "Office Copy")}
          </div>
        </main>
        ${autoPrint ? "<script>window.print();</script>" : ""}
      </body>
    </html>
  `;
  const win = window.open("", "parking-bill", "width=900,height=1000");
  win.document.write(html);
  win.document.close();
}

function backupData() {
  const fileName = `mira-adventure-backup-${today()}.json`;
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(link.href);
  alert("Backup downloaded.");
}

function restoreData(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const restored = JSON.parse(reader.result);
      if (!restored.monthly || !restored.daily) throw new Error("Invalid backup file");
      data = restored;
      save();
      alert("Backup restored.");
    } catch (error) {
      alert("This backup file is not valid.");
    }
    event.target.value = "";
  };
  reader.readAsText(file);
}

function printReport() {
  const totalDebit = data.expenses.reduce((sum, row) => sum + Number(row.debit || 0), 0);
  const totalCredit = data.expenses.reduce((sum, row) => sum + Number(row.credit || 0), 0);
  const html = `
    <!doctype html>
    <html>
      <head>
        <title>Mira Adventure Report</title>
        <style>
          body { font-family: Arial, sans-serif; color: #111827; padding: 28px; }
          h1 { margin: 0 0 4px; font-size: 22px; }
          p { margin: 0 0 20px; color: #667085; }
          h2 { margin-top: 26px; font-size: 17px; }
          table { width: 100%; border-collapse: collapse; font-size: 12px; margin-top: 10px; }
          th, td { border: 1px solid #d1d5db; padding: 8px; text-align: left; }
          th { background: #f3f4f6; }
          .summary { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-top: 18px; }
          .box { border: 1px solid #d1d5db; padding: 12px; }
          .box strong { display: block; font-size: 18px; margin-top: 6px; }
          .sign { margin-top: 50px; width: 220px; border-top: 1px solid #111827; text-align: center; padding-top: 8px; }
        </style>
      </head>
      <body>
        <h1>Mira Adventure Management Report</h1>
        <p>Date: ${new Date().toLocaleDateString()}</p>
        <div class="summary">
          <div class="box">Monthly Vehicles<strong>${data.monthly.reduce((sum, row) => sum + monthlyItems(row).length, 0)}</strong></div>
          <div class="box">Companies<strong>${data.companies.length}</strong></div>
          <div class="box">Daily Entries<strong>${data.daily.length}</strong></div>
          <div class="box">Monthly Revenue<strong>${money(data.monthly.filter((row) => row.status === "Paid").reduce((sum, row) => sum + monthlyTotal(row), 0))}</strong></div>
          <div class="box">Pending<strong>${money(data.monthly.filter((row) => row.status === "Unpaid").reduce((sum, row) => sum + monthlyTotal(row), 0))}</strong></div>
          <div class="box">Debit<strong>${money(totalDebit)}</strong></div>
          <div class="box">Credit<strong>${money(totalCredit)}</strong></div>
        </div>
        <h2>Company Month Records</h2>
        ${table(["SN", "Company / Particular", "Vehicles", "Bill Number", "Date", "Month of Payment", "Total Amount", "Status", "Date of Payment", "File Number"], data.companies.map((row, index) => [index + 1, row.particular || row.name || "-", vehicleText(row) || "-", row.billNumber || "-", row.date || "-", row.monthOfPayment || row.month || "-", money(row.totalAmount ?? row.amount), row.status, row.dateOfPayment || "-", row.fileNumber || "-"]))}
        <h2>Monthly Parking Records</h2>
        ${table(["Company", "Owner", "Address", "Vehicles", "Total", "Due", "Status"], data.monthly.map((row) => [row.company, row.owner, row.address || "-", monthlyVehicleText(row), money(monthlyTotal(row)), row.due, row.status]))}
        <h2>Daily Parking Records</h2>
        ${table(["Date", "Vehicle", "Type", "Entry", "Exit", "Amount"], data.daily.map((row) => [row.date, row.vehicle, row.type, row.entry, row.exit || "-", money(row.amount)]))}
        <h2>Daily Expenditure Records</h2>
        ${table(["SN", "Date", "Particular", "Debit", "Credit", "Review"], data.expenses.map((row, index) => [index + 1, row.date, row.particular, money(row.debit), money(row.credit), row.review || "-"]))}
        <div class="sign">Signature</div>
        <script>window.print();</script>
      </body>
    </html>
  `;
  const win = window.open("", "parking-report", "width=900,height=700");
  win.document.write(html);
  win.document.close();
}

setFormDefaults();
render();









