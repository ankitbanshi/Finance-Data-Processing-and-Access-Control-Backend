const { ROLES } = require("../config/constants");
const {
  getSummary,
  getCategoryTotals,
  getRecentTransactions,
  getMonthlyTrend,
} = require("../models/transaction.model");

function scopeUserId(user) {
  return user.role === ROLES.VIEWER ? user.id : null;
}

function getDashboardSummary(user) {
  const totals = getSummary(scopeUserId(user));
  const totalIncome = Number(totals.total_income || 0);
  const totalExpenses = Number(totals.total_expenses || 0);

  return {
    total_income: totalIncome,
    total_expenses: totalExpenses,
    net_balance: totalIncome - totalExpenses,
    transaction_count: totals.transaction_count,
    period: "all-time",
  };
}

function getDashboardCategories(user) {
  return getCategoryTotals(scopeUserId(user)).map((row) => ({
    category: row.category,
    total: Number(row.total),
  }));
}

function getDashboardRecent(user) {
  return getRecentTransactions(scopeUserId(user), 10);
}

function getDashboardTrends(user) {
  return getMonthlyTrend(scopeUserId(user), 6).map((row) => ({
    month: row.month,
    income: Number(row.income || 0),
    expenses: Number(row.expenses || 0),
    net: Number(row.income || 0) - Number(row.expenses || 0),
  }));
}

function getDashboardInsights(user) {
  const categories = getDashboardCategories(user);
  const trends = getDashboardTrends(user);

  const highestSpendingCategory = categories[0] || { category: null, total: 0 };

  const currentMonth = trends[trends.length - 1] || { income: 0, expenses: 0 };
  const previousMonth = trends[trends.length - 2] || { income: 0, expenses: 0 };

  const savingsRate = currentMonth.income
    ? Math.max(0, Math.round(((currentMonth.income - currentMonth.expenses) / currentMonth.income) * 100))
    : 0;

  return {
    highest_spending_category: highestSpendingCategory,
    monthly_comparison: {
      current_month: { income: currentMonth.income, expenses: currentMonth.expenses },
      previous_month: { income: previousMonth.income, expenses: previousMonth.expenses },
    },
    savings_rate: savingsRate,
    most_frequent_category: highestSpendingCategory.category,
  };
}

module.exports = {
  getDashboardSummary,
  getDashboardCategories,
  getDashboardRecent,
  getDashboardTrends,
  getDashboardInsights,
};
