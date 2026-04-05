const { successResponse } = require("../utils/response");
const {
  getDashboardSummary,
  getDashboardCategories,
  getDashboardRecent,
  getDashboardTrends,
  getDashboardInsights,
} = require("../services/dashboard.service");

function summary(req, res) {
  return successResponse(res, getDashboardSummary(req.user));
}

function categories(req, res) {
  return successResponse(res, getDashboardCategories(req.user));
}

function recent(req, res) {
  return successResponse(res, getDashboardRecent(req.user));
}

function trends(req, res) {
  return successResponse(res, getDashboardTrends(req.user));
}

function insights(req, res) {
  return successResponse(res, getDashboardInsights(req.user));
}

module.exports = {
  summary,
  categories,
  recent,
  trends,
  insights,
};
