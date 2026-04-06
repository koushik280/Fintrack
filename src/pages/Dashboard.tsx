import React, { useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Box,
  Paper,
  Typography,
  CircularProgress,
  Alert,
  Button,
  Avatar,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Fab,
  Tooltip,
} from "@mui/material";
import {
  TrendingUp,
  TrendingDown,
  AccountBalanceWallet,
  Savings,
  ArrowUpward,
  HelpOutline,
} from "@mui/icons-material";
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
} from "recharts";
import { useNavigate } from "react-router-dom";
import type { AppDispatch, RootState } from "../store/store";
import {
  fetchSummary,
  fetchNetworth,
  clearAnalyticsError,
} from "../store/slices/analyticsSlice";
import { fetchTransactions } from "../store/slices/transactionSlice";
import { clearLoginSuccessMessage } from "../store/slices/uiSlice";

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
    value,
  );
type CardColor = "primary" | "success" | "error" | "info";
const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const {
    summary,
    netWorth,
    loading: analyticsLoading,
    error,
  } = useSelector((state: RootState) => state.anlytics);
  const { transactions, loading: txLoading } = useSelector(
    (state: RootState) => state.transactions,
  );
  const { user } = useSelector((state: RootState) => state.auth);
  const { loginSuccessMessage } = useSelector((state: RootState) => state.ui);

  // Clear login success message after 5 seconds
  useEffect(() => {
    if (loginSuccessMessage) {
      const timer = setTimeout(
        () => dispatch(clearLoginSuccessMessage()),
        5000,
      );
      return () => clearTimeout(timer);
    }
  }, [loginSuccessMessage, dispatch]);

  // Fetch data on mount
  useEffect(() => {
    dispatch(fetchSummary());
    dispatch(fetchNetworth());
    dispatch(fetchTransactions({}));
  }, [dispatch]);

  // Compute monthly data from transactions
  const monthlyData = useMemo(() => {
    const monthMap = new Map<string, { income: number; expenses: number }>();
    transactions.forEach((tx) => {
      const month = tx.date.slice(0, 7);
      if (!monthMap.has(month)) monthMap.set(month, { income: 0, expenses: 0 });
      const entry = monthMap.get(month)!;
      if (tx.type === "income") entry.income += tx.amount;
      else entry.expenses += tx.amount;
    });
    return Array.from(monthMap.entries())
      .map(([month, values]) => ({ month, ...values }))
      .sort((a, b) => a.month.localeCompare(b.month))
      .slice(-6);
  }, [transactions]);

  // Compute category data from expenses
  const categoryData = useMemo(() => {
    const catMap = new Map<string, number>();
    transactions.forEach((tx) => {
      if (tx.type === "expense") {
        catMap.set(tx.category, (catMap.get(tx.category) || 0) + tx.amount);
      }
    });
    return Array.from(catMap.entries()).map(([name, value]) => ({
      name,
      value,
    }));
  }, [transactions]);

  // Compute net worth change percentage (last vs first)
  const netWorthChange = useMemo(() => {
    if (netWorth.length < 2) return 0;
    const first = netWorth[0].netWorth;
    const last = netWorth[netWorth.length - 1].netWorth;
    return ((last - first) / first) * 100;
  }, [netWorth]);

  // Recent transactions (latest 4)
  const recentTransactions = useMemo(() => {
    return [...transactions]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 4);
  }, [transactions]);

  // Loading state
  const loading = analyticsLoading || txLoading;
  if (
    loading &&
    transactions.length === 0 &&
    !summary &&
    netWorth.length === 0
  ) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  // Total Savings (can be summary.balance)
  const totalSavings = summary?.balance || 0;

  return (
    <Box>
      {/* Welcome Message & Login Success Alert */}
      {loginSuccessMessage && (
        <Alert
          severity="success"
          sx={{ mb: 2 }}
          onClose={() => dispatch(clearLoginSuccessMessage())}
        >
          {loginSuccessMessage}
        </Alert>
      )}
      {error && (
        <Alert
          severity="error"
          sx={{ mb: 2 }}
          onClose={() => dispatch(clearAnalyticsError())}
        >
          {error}
        </Alert>
      )}

      {/* Greeting Section with Upgrade Button */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 4,
        }}
      >
        <Box>
          <Typography variant="h4" gutterBottom>
            Good morning, {user?.name || "User"}.
          </Typography>
          <Typography variant="body1" color="textSecondary">
            Your net worth {netWorthChange >= 0 ? "increased" : "decreased"} by{" "}
            <strong>{Math.abs(netWorthChange).toFixed(1)}%</strong> since last
            month.{" "}
            {netWorthChange >= 0
              ? "Keep up the disciplined saving!"
              : "Consider reviewing your budget to get back on track."}
          </Typography>
        </Box>
        <Button
          variant="contained"
          color="secondary"
          onClick={() => navigate("/pricing")}
          sx={{ ml: 2 }}
        >
          Upgrade to Pro
        </Button>
      </Box>

      {/* Summary Cards */}
      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 3, mb: 4 }}>
        {[
          {
            title: "Total Balance",
            value: summary?.balance || 0,
            icon: <AccountBalanceWallet />,
            color: "primary",
          },
          {
            title: "Monthly Income",
            value: summary?.income || 0,
            icon: <TrendingUp />,
            color: "success",
          },
          {
            title: "Monthly Expenses",
            value: summary?.expenses || 0,
            icon: <TrendingDown />,
            color: "error",
          },
          {
            title: "Total Savings",
            value: totalSavings,
            icon: <Savings />,
            color: "info",
          },
        ].map((card, idx) => (
          <Box
            key={idx}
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
              }}
            >
              <Box>
                <Typography color="textSecondary" variant="body2" gutterBottom>
                  {card.title}
                </Typography>
                <Typography variant="h5">
                  {formatCurrency(card.value)}
                </Typography>
              </Box>
              <Avatar
                sx={{
                  bgcolor: (theme) =>
                    theme.palette[card.color as CardColor].light,
                  color: "white",
                }}
              >
                {card.icon}
              </Avatar>
            </Paper>
          </Box>
        ))}
      </Box>

      {/* Spending Trends & Category Split */}
      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 3, mb: 4 }}>
        {/* Monthly Bar Chart */}
        <Box sx={{ flex: { xs: "1 1 100%", md: "1 1 calc(50% - 12px)" } }}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Spending Trends
            </Typography>
            <Typography variant="body2" color="textSecondary" gutterBottom>
              Last 6 months comparison
            </Typography>
            {monthlyData.length === 0 ? (
              <Typography color="textSecondary" align="center" sx={{ py: 5 }}>
                No transaction data.
              </Typography>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <RechartsTooltip
                    formatter={(value) => formatCurrency(value as number)}
                  />
                  <Legend />
                  <Bar dataKey="income" fill="url(#incomeGradient)" />
                  <Bar dataKey="expenses" fill="url(#expensesGradient)" />
                  <defs>
                    <linearGradient
                      id="incomeGradient"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop offset="0%" stopColor="#6C9EBF" stopOpacity={0.8} />
                      <stop
                        offset="100%"
                        stopColor="#4F7A9B"
                        stopOpacity={0.4}
                      />
                    </linearGradient>
                    <linearGradient
                      id="expensesGradient"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop offset="0%" stopColor="#FF6B4A" stopOpacity={0.8} />
                      <stop
                        offset="100%"
                        stopColor="#C73E1C"
                        stopOpacity={0.4}
                      />
                    </linearGradient>
                  </defs>
                </BarChart>
              </ResponsiveContainer>
            )}
          </Paper>
        </Box>

        {/* Category Pie Chart */}
        <Box sx={{ flex: { xs: "1 1 100%", md: "1 1 calc(50% - 12px)" } }}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Category Split
            </Typography>
            {categoryData.length === 0 ? (
              <Typography color="textSecondary" align="center" sx={{ py: 5 }}>
                No expense data.
              </Typography>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={(entry) =>
                      `${entry.name}: ${((entry.value / categoryData.reduce((a, b) => a + b.value, 0)) * 100).toFixed(0)}%`
                    }
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {categoryData.map((_, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={
                          [
                            "#6C9EBF",
                            "#FF6B4A",
                            "#F4A261",
                            "#8F8E8E",
                            "#B39DDB",
                          ][index % 5]
                        }
                      />
                    ))}
                  </Pie>
                  <RechartsTooltip
                    formatter={(value) => formatCurrency(value as number)}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </Paper>
        </Box>
      </Box>

      {/* Net Worth Line Chart */}
      <Paper sx={{ p: 2, mb: 4 }}>
        <Typography variant="h6" gutterBottom>
          Net Worth Over Time
        </Typography>
        {netWorth.length === 0 ? (
          <Typography color="textSecondary" align="center" sx={{ py: 5 }}>
            No data available.
          </Typography>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={netWorth}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <RechartsTooltip
                formatter={(value) => formatCurrency(value as number)}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="netWorth"
                stroke="#6C9EBF"
                strokeWidth={2}
                dot={{ r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </Paper>

      {/* Recent Transactions */}
      <Paper sx={{ p: 2, mb: 4 }}>
        <Typography variant="h6" gutterBottom>
          Recent Transactions
        </Typography>
        <Typography variant="body2" color="textSecondary" gutterBottom>
          Reviewing your latest activity
        </Typography>
        <List>
          {recentTransactions.map((tx) => (
            <ListItem key={tx._id} divider>
              <ListItemAvatar>
                <Avatar
                  sx={{
                    bgcolor:
                      tx.type === "income" ? "success.light" : "error.light",
                  }}
                >
                  {tx.type === "income" ? <ArrowUpward /> : <TrendingDown />}
                </Avatar>
              </ListItemAvatar>
              <ListItemText
                primary={tx.description}
                secondary={
                  <>
                    {tx.category} • {new Date(tx.date).toLocaleDateString()}
                    {tx.cardId
                      ? ` • Card ending ...${tx.cardId.slice(-4)}`
                      : ""}
                  </>
                }
              />
              <Typography
                variant="body2"
                color={tx.type === "income" ? "success.main" : "error.main"}
                fontWeight="bold"
              >
                {tx.type === "income" ? "+" : "-"}
                {formatCurrency(tx.amount)}
              </Typography>
            </ListItem>
          ))}
          {recentTransactions.length === 0 && (
            <ListItem>
              <ListItemText primary="No transactions yet." />
            </ListItem>
          )}
        </List>
      </Paper>

      {/* Help Button - Floating Action Button at bottom right */}
      <Tooltip title="Help Center">
        <Fab
          color="primary"
          aria-label="help"
          sx={{ position: "fixed", bottom: 16, right: 16 }}
          onClick={() => window.open("mailto:support@fintrack.com")}
        >
          <HelpOutline />
        </Fab>
      </Tooltip>
    </Box>
  );
};

export default Dashboard;
