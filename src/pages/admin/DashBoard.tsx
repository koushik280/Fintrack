import React, { useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Typography,
  Paper,
  CircularProgress,
  Alert,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Avatar,
  Button,
  Divider,
  useTheme,
} from "@mui/material";
import {
  TrendingUp,
  People,
  Receipt,
  AttachMoney,
  MoneyOff,
  ArrowForward,
  ArrowUpward,
  ArrowDownward,
} from "@mui/icons-material";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import type { AppDispatch, RootState } from "../../store/store";
import {
  fetchDashboardStats,
  fetchAdminMonthlyTrend,
  clearAdminError,
} from "../../store/adminSlice/adminSlice";
import type { Transaction } from "../../types/admin/adminInterface";

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
    value,
  );

const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const theme = useTheme();
  const { dashboardStats, monthlyTrend, loading, error } = useSelector(
    (state: RootState) => state.admin,
  );

  useEffect(() => {
    dispatch(fetchDashboardStats());
    dispatch(fetchAdminMonthlyTrend());
  }, [dispatch]);

  // Compute percentage changes for income and expenses using the last two months of monthlyTrend
  const { incomeChange, expenseChange } = useMemo(() => {
    if (monthlyTrend.length < 2) return { incomeChange: 0, expenseChange: 0 };
    const last = monthlyTrend[monthlyTrend.length - 1];
    const prev = monthlyTrend[monthlyTrend.length - 2];
    const incomeChange = prev.income
      ? ((last.income - prev.income) / prev.income) * 100
      : 0;
    const expenseChange = prev.expenses
      ? ((last.expenses - prev.expenses) / prev.expenses) * 100
      : 0;
    return { incomeChange, expenseChange };
  }, [monthlyTrend]);

  // For Total Users and Total Transactions we don't have historical data, so we'll use a placeholder (0%)
  // but we can still show a neutral trend icon.

  if (loading && !dashboardStats && monthlyTrend.length === 0) {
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

  if (!dashboardStats) return null;

  // Data for cash vs card chart
  // const modeData = [
  //   { name: "Cash", count: dashboardStats.cashCount },
  //   { name: "Card", count: dashboardStats.cardCount },
  // ];

  return (
    <Box>
      <Typography variant="h4" gutterBottom sx={{ mb: 4, fontWeight: 600 }}>
        Admin Dashboard
      </Typography>

      {/* Stats Cards */}
      <Box
        sx={{
          display: "flex",
          flexWrap: "wrap",
          gap: 3,
          mb: 4,
        }}
      >
        {/* Total Users Card */}
        <Box
          sx={{
            flex: {
              xs: "1 1 100%",
              sm: "1 1 calc(50% - 12px)",
              md: "1 1 calc(25% - 18px)",
            },
          }}
        >
          <Paper
            sx={{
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
                Total Users
              </Typography>
              <Typography variant="h4" fontWeight="bold">
                {dashboardStats.totalUsers.toLocaleString()}
              </Typography>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 0.5,
                  mt: 0.5,
                }}
              >
                {/* We don't have historical data, so show neutral */}
                <TrendingUp sx={{ fontSize: 16, color: "grey.500" }} />
                <Typography variant="caption" color="textSecondary">
                  N/A since last month
                </Typography>
              </Box>
            </Box>
            <Avatar
              sx={{
                bgcolor: theme.palette.primary.light,
                width: 48,
                height: 48,
              }}
            >
              <People />
            </Avatar>
          </Paper>
        </Box>

        {/* Total Transactions Card */}
        <Box
          sx={{
            flex: {
              xs: "1 1 100%",
              sm: "1 1 calc(50% - 12px)",
              md: "1 1 calc(25% - 18px)",
            },
          }}
        >
          <Paper
            sx={{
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
                Total Transactions
              </Typography>
              <Typography variant="h4" fontWeight="bold">
                {dashboardStats.totalTransactions.toLocaleString()}
              </Typography>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 0.5,
                  mt: 0.5,
                }}
              >
                <TrendingUp sx={{ fontSize: 16, color: "grey.500" }} />
                <Typography variant="caption" color="textSecondary">
                  N/A since last month
                </Typography>
              </Box>
            </Box>
            <Avatar
              sx={{
                bgcolor: theme.palette.secondary.light,
                width: 48,
                height: 48,
              }}
            >
              <Receipt />
            </Avatar>
          </Paper>
        </Box>

        {/* Total Income Card */}
        <Box
          sx={{
            flex: {
              xs: "1 1 100%",
              sm: "1 1 calc(50% - 12px)",
              md: "1 1 calc(25% - 18px)",
            },
          }}
        >
          <Paper
            sx={{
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
                Total Income
              </Typography>
              <Typography variant="h4" fontWeight="bold" color="success.main">
                {formatCurrency(dashboardStats.totalIncome)}
              </Typography>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 0.5,
                  mt: 0.5,
                }}
              >
                {incomeChange >= 0 ? (
                  <ArrowUpward sx={{ fontSize: 16, color: "success.main" }} />
                ) : (
                  <ArrowDownward sx={{ fontSize: 16, color: "error.main" }} />
                )}
                <Typography
                  variant="caption"
                  color={incomeChange >= 0 ? "success.main" : "error.main"}
                >
                  {Math.abs(incomeChange).toFixed(1)}% since last month
                </Typography>
              </Box>
            </Box>
            <Avatar
              sx={{
                bgcolor: theme.palette.success.light,
                width: 48,
                height: 48,
              }}
            >
              <AttachMoney />
            </Avatar>
          </Paper>
        </Box>

        {/* Total Expenses Card */}
        <Box
          sx={{
            flex: {
              xs: "1 1 100%",
              sm: "1 1 calc(50% - 12px)",
              md: "1 1 calc(25% - 18px)",
            },
          }}
        >
          <Paper
            sx={{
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
                Total Expenses
              </Typography>
              <Typography variant="h4" fontWeight="bold" color="error.main">
                {formatCurrency(dashboardStats.totalExpense)}
              </Typography>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 0.5,
                  mt: 0.5,
                }}
              >
                {expenseChange >= 0 ? (
                  <ArrowUpward sx={{ fontSize: 16, color: "error.main" }} />
                ) : (
                  <ArrowDownward sx={{ fontSize: 16, color: "success.main" }} />
                )}
                <Typography
                  variant="caption"
                  color={expenseChange >= 0 ? "error.main" : "success.main"}
                >
                  {Math.abs(expenseChange).toFixed(1)}% since last month
                </Typography>
              </Box>
            </Box>
            <Avatar
              sx={{ bgcolor: theme.palette.error.light, width: 48, height: 48 }}
            >
              <MoneyOff />
            </Avatar>
          </Paper>
        </Box>
      </Box>

      {/* Monthly Trend Chart (Area chart) */}
      {monthlyTrend.length > 0 && (
        <Paper sx={{ p: 2, mb: 4 }}>
          <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
            Sales value
          </Typography>
          <ResponsiveContainer width="100%" height={350}>
            <AreaChart data={monthlyTrend}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis tickFormatter={(value) => `$${value / 1000}k`} />
              <Tooltip formatter={(value) => formatCurrency(value as number)} />
              <Legend />
              <Area
                type="monotone"
                dataKey="income"
                stackId="1"
                stroke="#0F4C5F"
                fill="#0F4C5F"
                fillOpacity={0.3}
              />
              <Area
                type="monotone"
                dataKey="expenses"
                stackId="1"
                stroke="#FF6B4A"
                fill="#FF6B4A"
                fillOpacity={0.3}
              />
            </AreaChart>
          </ResponsiveContainer>
        </Paper>
      )}

      {/* Two-column layout for Recent Transactions and Payment Mode */}
      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 3, mb: 4 }}>
        {/* Recent Transactions Table (styled like Page visits) */}
        <Box sx={{ flex: { xs: "1 1 100%", md: "1 1 0" }, minWidth: 0 }}>
          <Paper sx={{ p: 2 }}>
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                mb: 2,
              }}
            >
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                Recent Transactions
              </Typography>
              <Button
                variant="text"
                endIcon={<ArrowForward />}
                onClick={() => navigate("/admin/transactions")}
                size="small"
              >
                SEE ALL
              </Button>
            </Box>
            {dashboardStats.recentTransactions.length === 0 ? (
              <Typography color="textSecondary" align="center" sx={{ py: 5 }}>
                No recent transactions.
              </Typography>
            ) : (
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>User</TableCell>
                      <TableCell>Description</TableCell>
                      <TableCell align="right">Amount</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {dashboardStats.recentTransactions.map(
                      (tx: Transaction) => (
                        <TableRow key={tx._id}>
                          <TableCell>{tx.user?.name || "Unknown"}</TableCell>
                          <TableCell>{tx.description}</TableCell>
                          <TableCell align="right">
                            <Typography
                              component="span"
                              color={
                                tx.type === "income"
                                  ? "success.main"
                                  : "error.main"
                              }
                            >
                              {tx.type === "income" ? "+" : "-"}
                              {formatCurrency(tx.amount)}
                            </Typography>
                          </TableCell>
                        </TableRow>
                      ),
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </Paper>
        </Box>

        {/* Payment Mode Chart (styled as a social traffic card) */}
        <Box sx={{ flex: { xs: "1 1 100%", md: "1 1 0" }, minWidth: 0 }}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
              Payment Methods
            </Typography>
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                mb: 1,
              }}
            >
              <Typography variant="body2" color="textSecondary">
                Cash
              </Typography>
              <Typography variant="body2" fontWeight="bold">
                {dashboardStats.cashCount}
              </Typography>
            </Box>
            <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 2 }}>
              <Box
                sx={{
                  flex: 1,
                  bgcolor: "grey.200",
                  borderRadius: 1,
                  overflow: "hidden",
                }}
              >
                <Box
                  sx={{
                    width: `${(dashboardStats.cashCount / (dashboardStats.cashCount + dashboardStats.cardCount || 1)) * 100}%`,
                    bgcolor: theme.palette.primary.main,
                    height: 8,
                  }}
                />
              </Box>
              <Typography variant="caption" color="textSecondary">
                {(
                  (dashboardStats.cashCount /
                    (dashboardStats.cashCount + dashboardStats.cardCount ||
                      1)) *
                  100
                ).toFixed(0)}
                %
              </Typography>
            </Box>

            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                mb: 1,
              }}
            >
              <Typography variant="body2" color="textSecondary">
                Card
              </Typography>
              <Typography variant="body2" fontWeight="bold">
                {dashboardStats.cardCount}
              </Typography>
            </Box>
            <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 2 }}>
              <Box
                sx={{
                  flex: 1,
                  bgcolor: "grey.200",
                  borderRadius: 1,
                  overflow: "hidden",
                }}
              >
                <Box
                  sx={{
                    width: `${(dashboardStats.cardCount / (dashboardStats.cashCount + dashboardStats.cardCount || 1)) * 100}%`,
                    bgcolor: theme.palette.secondary.main,
                    height: 8,
                  }}
                />
              </Box>
              <Typography variant="caption" color="textSecondary">
                {(
                  (dashboardStats.cardCount /
                    (dashboardStats.cashCount + dashboardStats.cardCount ||
                      1)) *
                  100
                ).toFixed(0)}
                %
              </Typography>
            </Box>
            <Divider sx={{ my: 2 }} />
            <Box sx={{ textAlign: "center" }}>
              <Button
                variant="outlined"
                size="small"
                onClick={() => navigate("/admin/transactions?mode=card")}
              >
                View Card Transactions
              </Button>
            </Box>
          </Paper>
        </Box>
      </Box>
    </Box>
  );
};

export default AdminDashboard;
