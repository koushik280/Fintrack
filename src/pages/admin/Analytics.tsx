import React, { useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Box,
  Typography,
  Paper,
  CircularProgress,
  Alert,
  Avatar,
  useTheme,
} from "@mui/material";
import { TrendingUp, TrendingDown } from "@mui/icons-material";
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import type { AppDispatch, RootState } from "../../store/store";
import {
  fetchAdminMonthlyTrend,
  fetchCategorySpending,
  clearAdminError,
} from "../../store/adminSlice/adminSlice";

const COLORS = [
  "#0088FE",
  "#00C49F",
  "#FFBB28",
  "#FF8042",
  "#FF6384",
  "#36A2EB",
  "#FF9A7A",
  "#C73E1C",
];

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
    value,
  );

const AdminAnalytics: React.FC = () => {
  const theme = useTheme();
  const dispatch = useDispatch<AppDispatch>();
  const { monthlyTrend, categorySpending, loading, error } = useSelector(
    (state: RootState) => state.admin,
  );

  useEffect(() => {
    dispatch(fetchAdminMonthlyTrend());
    dispatch(fetchCategorySpending());
  }, [dispatch]);

  // Compute totals from monthlyTrend
  const totals = useMemo(() => {
    if (!monthlyTrend.length) return { totalIncome: 0, totalExpense: 0 };
    const totalIncome = monthlyTrend.reduce((sum, m) => sum + m.income, 0);
    const totalExpense = monthlyTrend.reduce((sum, m) => sum + m.expenses, 0);
    return { totalIncome, totalExpense };
  }, [monthlyTrend]);

  if (loading && monthlyTrend.length === 0 && categorySpending.length === 0) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Alert severity="error" onClose={() => dispatch(clearAdminError())}>
        {error}
      </Alert>
    );
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom sx={{ fontWeight: 600 }}>
        Analytics
      </Typography>
      <Typography variant="body2" color="textSecondary" sx={{ mb: 3 }}>
        Monitor financial trends across all users.
      </Typography>

      {/* Summary Cards */}
      {totals.totalIncome > 0 || totals.totalExpense > 0 ? (
        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 3, mb: 4 }}>
          <Paper
            sx={{
              flex: 1,
              p: 2,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              transition: "transform 0.2s, box-shadow 0.2s",
              "&:hover": { transform: "translateY(-4px)", boxShadow: 6 },
            }}
          >
            <Box>
              <Typography variant="body2" color="textSecondary" gutterBottom>
                Total Income (All Users)
              </Typography>
              <Typography variant="h5" fontWeight="bold" color="success.main">
                {formatCurrency(totals.totalIncome)}
              </Typography>
            </Box>
            <Avatar
              sx={{
                bgcolor: theme.palette.success.light,
                width: 48,
                height: 48,
              }}
            >
              <TrendingUp />
            </Avatar>
          </Paper>
          <Paper
            sx={{
              flex: 1,
              p: 2,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              transition: "transform 0.2s, box-shadow 0.2s",
              "&:hover": { transform: "translateY(-4px)", boxShadow: 6 },
            }}
          >
            <Box>
              <Typography variant="body2" color="textSecondary" gutterBottom>
                Total Expenses (All Users)
              </Typography>
              <Typography variant="h5" fontWeight="bold" color="error.main">
                {formatCurrency(totals.totalExpense)}
              </Typography>
            </Box>
            <Avatar
              sx={{ bgcolor: theme.palette.error.light, width: 48, height: 48 }}
            >
              <TrendingDown />
            </Avatar>
          </Paper>
        </Box>
      ) : null}

      {/* Monthly Income vs Expenses Chart */}
      {monthlyTrend.length > 0 && (
        <Paper sx={{ p: 2, mb: 3 }}>
          <Typography variant="h6" gutterBottom>
            Monthly Income vs Expenses
          </Typography>
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={monthlyTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E0E0E0" />
              <XAxis dataKey="month" />
              <YAxis tickFormatter={(value) => `$${value / 1000}k`} />
              <Tooltip
                formatter={(value) => formatCurrency(value as number)}
                contentStyle={{
                  backgroundColor: "white",
                  borderRadius: 8,
                  boxShadow: theme.shadows[2],
                }}
              />
              <Legend />
              <Bar dataKey="income" fill="url(#incomeGradient)" name="Income" />
              <Bar
                dataKey="expenses"
                fill="url(#expenseGradient)"
                name="Expenses"
              />
              <defs>
                <linearGradient id="incomeGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="0%"
                    stopColor={theme.palette.primary.main}
                    stopOpacity={0.8}
                  />
                  <stop
                    offset="100%"
                    stopColor={theme.palette.primary.dark}
                    stopOpacity={0.4}
                  />
                </linearGradient>
                <linearGradient
                  id="expenseGradient"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="0%"
                    stopColor={theme.palette.secondary.main}
                    stopOpacity={0.8}
                  />
                  <stop
                    offset="100%"
                    stopColor={theme.palette.secondary.dark}
                    stopOpacity={0.4}
                  />
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        </Paper>
      )}

      {/* Category Spending Pie Chart */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          Spending by Category
        </Typography>
        {categorySpending.length === 0 ? (
          <Typography color="textSecondary" align="center" sx={{ py: 5 }}>
            No expense data available.
          </Typography>
        ) : (
          <ResponsiveContainer width="100%" height={400}>
            <PieChart>
              <Pie
                data={categorySpending}
                cx="50%"
                cy="50%"
                labelLine={true}
                label={(entry) =>
                  `${entry.name}: ${formatCurrency(entry.value)}`
                }
                outerRadius={150}
                fill="#8884d8"
                dataKey="value"
              >
                {categorySpending.map((_, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip
                formatter={(value) => formatCurrency(value as number)}
                contentStyle={{
                  backgroundColor: "white",
                  borderRadius: 8,
                  boxShadow: theme.shadows[2],
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        )}
      </Paper>
    </Box>
  );
};

export default AdminAnalytics;
