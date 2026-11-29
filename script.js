
// =====================================
// EXPENSE TRACKER - JAVASCRIPT
// =====================================


// 1. GET HTML ELEMENTS

const budgetForm = document.getElementById("budget-form");
const budgetInput = document.getElementById("budget-input");

const expenseForm = document.getElementById("expense-form");
const expenseName = document.getElementById("expense-name");
const expenseAmount = document.getElementById("expense-amount");
const expenseCategory = document.getElementById("expense-category");

const totalBudgetElement = document.getElementById("total-budget");
const totalExpensesElement = document.getElementById("total-expenses");
const remainingBudgetElement = document.getElementById("remaining-budget");

const expenseList = document.getElementById("expense-list");
const expenseCount = document.getElementById("expense-count");

const progressBar = document.getElementById("progress-bar");
const budgetPercentage = document.getElementById("budget-percentage");
const spentLabel = document.getElementById("spent-label");
const budgetLabel = document.getElementById("budget-label");


// 2. APPLICATION DATA

let budget = Number(localStorage.getItem("expenseBudget")) || 0;

let expenses = [];

try {
    expenses = JSON.parse(localStorage.getItem("expenses")) || [];

    if (!Array.isArray(expenses)) {
        expenses = [];
    }
} catch (error) {
    expenses = [];
}


// 3. FORMAT CURRENCY

function formatCurrency(amount) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2
    }).format(amount);
}


// 4. SAVE DATA TO LOCAL STORAGE

function saveData() {
    localStorage.setItem("expenseBudget", budget);
    localStorage.setItem("expenses", JSON.stringify(expenses));
}


// 5. SET MONTHLY BUDGET

budgetForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const enteredBudget = Number(budgetInput.value);

    if (!Number.isFinite(enteredBudget) || enteredBudget <= 0) {
        alert("Please enter a valid budget greater than zero.");
        return;
    }

    budget = enteredBudget;

    saveData();

    updateDashboard();

    budgetInput.value = "";

});


// 6. ADD NEW EXPENSE

expenseForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const name = expenseName.value.trim();
    const amount = Number(expenseAmount.value);
    const category = expenseCategory.value;

    if (
        !name ||
        !category ||
        !Number.isFinite(amount) ||
        amount <= 0
    ) {
        alert("Please enter valid expense details.");
        return;
    }

    // Create a new expense object

    const expense = {
        id: Date.now() + Math.random(),
        name: name,
        amount: amount,
        category: category,
        date: new Date().toLocaleDateString("en-IN")
    };

    // Add expense to array

    expenses.unshift(expense);

    // Save and update

    saveData();

    updateDashboard();

    // Reset form

    expenseForm.reset();

});


// 7. CALCULATE TOTAL EXPENSES

function calculateTotalExpenses() {

    return expenses.reduce(function(total, expense) {

        return total + expense.amount;

    }, 0);

}


// 8. UPDATE DASHBOARD

function updateDashboard() {

    const totalExpenses = calculateTotalExpenses();

    const remainingBudget = budget - totalExpenses;

    // Update summary cards

    totalBudgetElement.textContent = formatCurrency(budget);

    totalExpensesElement.textContent = formatCurrency(totalExpenses);

    remainingBudgetElement.textContent = formatCurrency(remainingBudget);

    // Show remaining budget color

    remainingBudgetElement.style.color =
        remainingBudget < 0 ? "#df5555" : "#28a96a";

    // Update progress bar

    let percentage = 0;

    if (budget > 0) {
        percentage = (totalExpenses / budget) * 100;
    }

    const displayedPercentage = Math.min(percentage, 100);

    progressBar.style.width = displayedPercentage + "%";

    progressBar.classList.toggle("over-budget", percentage > 100);

    budgetPercentage.textContent = percentage.toFixed(1) + "%";

    spentLabel.textContent = formatCurrency(totalExpenses);

    budgetLabel.textContent = formatCurrency(budget);

    // Update expense count

    expenseCount.textContent =
        expenses.length + (expenses.length === 1 ? " item" : " items");

    // Update expense list

    displayExpenses();

}


// 9. DISPLAY EXPENSES

function displayExpenses() {

    expenseList.replaceChildren();

    // Show empty state if there are no expenses

    if (expenses.length === 0) {

        const emptyState = document.createElement("div");
        emptyState.className = "empty-state";

        const icon = document.createElement("span");
        icon.textContent = "₹";

        const heading = document.createElement("h3");
        heading.textContent = "No expenses yet";

        const message = document.createElement("p");
        message.textContent = "Your expenses will appear here.";

        emptyState.append(icon, heading, message);

        expenseList.appendChild(emptyState);

        return;
    }

    // Category icons

    const categoryIcons = {
        Food: "F",
        Shopping: "S",
        Travel: "T",
        Education: "E",
        Bills: "B",
        Entertainment: "E",
        Other: "O"
    };

    // Display each expense

    expenses.forEach(function(expense) {

        const expenseItem = document.createElement("div");
        expenseItem.className = "expense-item";

        // Expense information

        const info = document.createElement("div");
        info.className = "expense-info";

        const icon = document.createElement("div");
        icon.className = "expense-icon";
        icon.textContent = categoryIcons[expense.category] || "O";

        const details = document.createElement("div");
        details.className = "expense-details";

        const name = document.createElement("h3");
        name.textContent = expense.name;

        const category = document.createElement("p");
        category.textContent =
            expense.category + " • " + expense.date;

        details.append(name, category);

        info.append(icon, details);

        // Expense amount and delete button

        const actions = document.createElement("div");
        actions.className = "expense-actions";

        const amount = document.createElement("span");
        amount.className = "expense-amount";
        amount.textContent = formatCurrency(expense.amount);

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-button";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", function() {

            deleteExpense(expense.id);

        });

        actions.append(amount, deleteButton);

        expenseItem.append(info, actions);

        expenseList.appendChild(expenseItem);

    });

}


// 10. DELETE EXPENSE

function deleteExpense(id) {

    expenses = expenses.filter(function(expense) {

        return expense.id !== id;

    });

    saveData();

    updateDashboard();

}


// 11. LOAD SAVED DATA WHEN WEBSITE OPENS

budgetInput.value = "";

updateDashboard();
