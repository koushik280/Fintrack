import React, { useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../../store/store";
import {
  fetchCategoryAnalytics,
  clearAdminCategoryError,
} from "../../store/adminSlice/adminCategorySlice";
import {
  Box,
  Typography,
  Paper,
  CircularProgress,
  Alert,
  Avatar,
  useTheme,
} from "@mui/material";
import { AttachMoney, Category } from "@mui/icons-material";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
    value,
  );

const COLORS = [
  "#0088FE",
  "#00C49F",
  "#FFBB28",
  "#FF8042",
  "#FF6384",
  "#36A2EB",
];

const CategoryAnalytics: React.FC = () => {
  const theme = useTheme();
  const dispatch = useDispatch<AppDispatch>();
  const { analytics, loading, error } = useSelector(
    (state: RootState) => state.adminCategory,
  );

  useEffect(() => {
    dispatch(fetchCategoryAnalytics());
  }, [dispatch]);

  // Prepare data for charts
  const mostUsedData = analytics.mostUsed.map((item) => ({
    name: item._id,
    count: item.count,
  }));

  const spendingData = analytics.spending.map((item) => ({
    name: item._id,
    value: item.total,
  }));

  // Total spending across all categories
  const totalSpending = useMemo(() => {
    return spendingData.reduce((sum, item) => sum + item.value, 0);
  }, [spendingData]);

  if (loading && !analytics.mostUsed.length) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom sx={{ fontWeight: 600 }}>
        Category Analytics
      </Typography>
      <Typography variant="body2" color="textSecondary" sx={{ mb: 3 }}>
        Analyze category usage and spending patterns across all users.
      </Typography>

      {error && (
        <Alert
          severity="error"
          sx={{ mb: 2 }}
          onClose={() => dispatch(clearAdminCategoryError())}
        >
          {error}
        </Alert>
      )}

      {/* Summary Cards */}
      {totalSpending > 0 && (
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
                Total Spending
              </Typography>
              <Typography variant="h5" fontWeight="bold" color="error.main">
                {formatCurrency(totalSpending)}
              </Typography>
            </Box>
            <Avatar
              sx={{ bgcolor: theme.palette.error.light, width: 48, height: 48 }}
            >
              <AttachMoney />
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
                Unique Categories
              </Typography>
              <Typography variant="h5" fontWeight="bold">
                {analytics.spending.length}
              </Typography>
            </Box>
            <Avatar
              sx={{
                bgcolor: theme.palette.primary.light,
                width: 48,
                height: 48,
              }}
            >
              <Category />
            </Avatar>
          </Paper>
        </Box>
      )}

      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 3 }}>
        {/* Most Used Categories (Bar Chart) */}
        <Box sx={{ flex: "1 1 100%" }}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Most Used Categories (by transaction count)
            </Typography>
            {mostUsedData.length === 0 ? (
              <Typography color="textSecondary" align="center" sx={{ py: 5 }}>
                No transaction data available.
              </Typography>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={mostUsedData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E0E0E0" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "white",
                      borderRadius: 8,
                      boxShadow: theme.shadows[2],
                    }}
                  />
                  <Legend />
                  <Bar
                    dataKey="count"
                    fill="url(#countGradient)"
                    name="Transaction Count"
                  />
                  <defs>
                    <linearGradient
                      id="countGradient"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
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
                  </defs>
                </BarChart>
              </ResponsiveContainer>
            )}
          </Paper>
        </Box>

        {/* Spending by Category (Pie Chart) */}
        <Box sx={{ flex: "1 1 100%" }}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Spending by Category (total amount)
            </Typography>
            {spendingData.length === 0 ? (
              <Typography color="textSecondary" align="center" sx={{ py: 5 }}>
                No expense data available.
              </Typography>
            ) : (
              <ResponsiveContainer width="100%" height={400}>
                <PieChart>
                  <Pie
                    data={spendingData}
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
                    {spendingData.map((_, index) => (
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
      </Box>
    </Box>
  );
};

export default CategoryAnalytics;
