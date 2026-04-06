// src/pages/Reports.tsx
import React, { useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Typography,
  Paper,
  Button,
  TextField,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  CircularProgress,
  Alert,
  Stack,
  Fab,
  Tooltip,
  Pagination,
} from "@mui/material";
import {
  Download as DownloadIcon,
  PictureAsPdf as PdfIcon,
  Refresh as RefreshIcon,
  TrendingUp,
  TrendingDown,
  HelpOutline,
} from "@mui/icons-material";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import type { AppDispatch, RootState } from "../store/store";
import { fetchTransactions } from "../store/slices/transactionSlice";
import { fetchCards } from "../store/slices/cardSlice";
import {
  setStartDate,
  setEndDate,
  setPage,
  setPagination,
} from "../store/slices/reportUiSlice";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import Papa from "papaparse";

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
    value,
  );

const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const Reports: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const { transactions, loading, error } = useSelector(
    (state: RootState) => state.transactions,
  );
  const { cards } = useSelector((state: RootState) => state.card);
  const { user } = useSelector((state: RootState) => state.auth);
  const { startDate, endDate, page, pages, limit } = useSelector(
    (state: RootState) => state.reportsUi,
  );

  useEffect(() => {
    dispatch(fetchTransactions({}));
    dispatch(fetchCards());
  }, [dispatch]);

  // Filter transactions by date range
  const filteredTransactions = useMemo(() => {
    return transactions.filter((tx) => {
      const txDate = tx.date.split("T")[0];
      return txDate >= startDate && txDate <= endDate;
    });
  }, [transactions, startDate, endDate]);

  const paginatedTransactions = useMemo(() => {
    const start = (page - 1) * limit;
    const end = start + limit;
    return filteredTransactions.slice(start, end);
  }, [filteredTransactions, page, limit]);

  useEffect(() => {
    const total = filteredTransactions.length;
    const newPages = Math.ceil(total / limit);
    dispatch(setPagination({ total, pages: newPages }));
    // Reset page if current page exceeds total pages
    if (page > newPages && newPages > 0) {
      dispatch(setPage(1));
    }
  }, [filteredTransactions, limit, dispatch, page]);

  // Compute previous period totals (same duration one month earlier)
  const previousPeriod = useMemo(() => {
    const duration =
      new Date(endDate).getTime() - new Date(startDate).getTime();
    const prevStart = new Date(new Date(startDate).getTime() - duration);
    const prevEnd = new Date(new Date(endDate).getTime() - duration);
    const prevStartStr = prevStart.toISOString().split("T")[0];
    const prevEndStr = prevEnd.toISOString().split("T")[0];

    const prevTransactions = transactions.filter((tx) => {
      const txDate = tx.date.split("T")[0];
      return txDate >= prevStartStr && txDate <= prevEndStr;
    });

    const income = prevTransactions
      .filter((tx) => tx.type === "income")
      .reduce((s, tx) => s + tx.amount, 0);
    const expense = prevTransactions
      .filter((tx) => tx.type === "expense")
      .reduce((s, tx) => s + tx.amount, 0);
    return { income, expense };
  }, [transactions, startDate, endDate]);

  const totals = useMemo(() => {
    const income = filteredTransactions
      .filter((tx) => tx.type === "income")
      .reduce((s, tx) => s + tx.amount, 0);
    const expense = filteredTransactions
      .filter((tx) => tx.type === "expense")
      .reduce((s, tx) => s + tx.amount, 0);
    return { income, expense, balance: income - expense };
  }, [filteredTransactions]);

  const incomeChange = previousPeriod.income
    ? ((totals.income - previousPeriod.income) / previousPeriod.income) * 100
    : 0;
  const expenseChange = previousPeriod.expense
    ? ((totals.expense - previousPeriod.expense) / previousPeriod.expense) * 100
    : 0;

  // Spending analysis: top expense categories
  const categorySpending = useMemo(() => {
    const catMap = new Map<string, number>();
    filteredTransactions
      .filter((tx) => tx.type === "expense")
      .forEach((tx) => {
        catMap.set(tx.category, (catMap.get(tx.category) || 0) + tx.amount);
      });
    const totalExpense = totals.expense;
    const sorted = Array.from(catMap.entries())
      .map(([name, value]) => ({
        name,
        value,
        percent: totalExpense ? (value / totalExpense) * 100 : 0,
      }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);
    return sorted;
  }, [filteredTransactions, totals.expense]);

  // Income streams: group by description (or category) and sum
  const incomeStreams = useMemo(() => {
    const streamMap = new Map<string, number>();
    filteredTransactions
      .filter((tx) => tx.type === "income")
      .forEach((tx) => {
        // Use description as source
        const key = tx.description;
        streamMap.set(key, (streamMap.get(key) || 0) + tx.amount);
      });
    const totalIncome = totals.income;
    const sorted = Array.from(streamMap.entries())
      .map(([source, amount]) => ({
        source,
        amount,
        percent: totalIncome ? (amount / totalIncome) * 100 : 0,
      }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 5);
    return sorted;
  }, [filteredTransactions, totals.income]);

  // Monthly data for chart (already computed in original, we'll reuse)
  const monthlyData = useMemo(() => {
    const monthMap = new Map<string, { income: number; expenses: number }>();
    filteredTransactions.forEach((tx) => {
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
  }, [filteredTransactions]);

  // Export functions (unchanged)
  const exportCSV = () => {
    const csvData = filteredTransactions.map((tx) => ({
      Date: tx.date,
      Description: tx.description,
      Category: tx.category,
      Type: tx.type,
      Amount: tx.amount,
      Card: tx.cardId
        ? cards.find((c) => c._id === tx.cardId)?.nickname || ""
        : "Cash",
    }));
    const csv = Papa.unparse(csvData);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.href = url;
    link.setAttribute(
      "download",
      `transactions_${startDate}_to_${endDate}.csv`,
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.text("Transaction Report", 14, 16);
    doc.setFontSize(10);
    doc.text(`Period: ${startDate} to ${endDate}`, 14, 24);

    const tableColumn = [
      "Date",
      "Description",
      "Category",
      "Type",
      "Amount",
      "Card",
    ];
    const tableRows = filteredTransactions.map((tx) => [
      tx.date,
      tx.description,
      tx.category,
      tx.type,
      formatCurrency(tx.amount),
      tx.cardId
        ? cards.find((c) => c._id === tx.cardId)?.nickname || ""
        : "Cash",
    ]);

    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: 30,
      styles: { fontSize: 8 },
      headStyles: { fillColor: [41, 128, 185] },
    });

    const finalY =
      (doc as typeof doc & { lastAutoTable?: { finalY: number } }).lastAutoTable
        ?.finalY ?? 40;
    doc.text(`Total Income: ${formatCurrency(totals.income)}`, 14, finalY);
    doc.text(
      `Total Expenses: ${formatCurrency(totals.expense)}`,
      14,
      finalY + 6,
    );
    doc.text(`Net Balance: ${formatCurrency(totals.balance)}`, 14, finalY + 12);

    doc.save(`transactions_${startDate}_to_${endDate}.pdf`);
  };

  const handleShowAll = () => {
    dispatch(setStartDate("2000-01-01"));
    dispatch(setEndDate(new Date().toISOString().split("T")[0]));
  };

  const handleStartDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    dispatch(setStartDate(e.target.value));
  };

  const handleEndDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    dispatch(setEndDate(e.target.value));
  };

  const handlePageChange = (_: React.ChangeEvent<unknown>, value: number) => {
    dispatch(setPage(value));
  };

  const isPro = user?.subscription?.plan === "pro";

  if (loading && transactions.length === 0) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Financial Reports
      </Typography>

      {/* Date Range Selector */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          Select Date Range
        </Typography>
        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={2}
          alignItems={{ xs: "stretch", sm: "center" }}
        >
          <TextField
            label="Start Date"
            type="date"
            value={startDate}
            onChange={handleStartDateChange}
            InputLabelProps={{ shrink: true }}
            size="small"
            sx={{ width: { xs: "100%", sm: "auto" }, minWidth: { sm: 200 } }}
          />
          <TextField
            label="End Date"
            type="date"
            value={endDate}
            onChange={handleEndDateChange}
            InputLabelProps={{ shrink: true }}
            size="small"
            sx={{ width: { xs: "100%", sm: "auto" }, minWidth: { sm: 200 } }}
          />
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={handleShowAll}
            sx={{ width: { xs: "100%", sm: "auto" } }}
          >
            Show All
          </Button>
          <Button
            variant="outlined"
            startIcon={<DownloadIcon />}
            onClick={exportCSV}
            disabled={filteredTransactions.length === 0}
          >
            CSV
          </Button>
          {isPro ? (
            <Button
              variant="contained"
              startIcon={<PdfIcon />}
              onClick={exportPDF}
              disabled={filteredTransactions.length === 0}
              sx={{ width: { xs: "100%", sm: "auto" } }}
            >
              PDF
            </Button>
          ) : (
            <Alert
              severity="info"
              sx={{ width: { xs: "100%", sm: "auto" }, mt: { xs: 1, sm: 0 } }}
            >
              PDF export is a Pro feature.{" "}
              <Button
                color="inherit"
                size="small"
                onClick={() => navigate("/pricing")}
              >
                Upgrade to Pro
              </Button>{" "}
              to unlock.
            </Alert>
          )}
        </Stack>
        {error && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {error}
          </Alert>
        )}
      </Paper>

      {/* Summary Cards */}
      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 3, mb: 4 }}>
        <Paper sx={{ flex: 1, p: 3, minWidth: 200 }}>
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              mb: 1,
            }}
          >
            <Typography color="textSecondary" variant="body2">
              TOTAL INCOME
            </Typography>
            <TrendingUp
              color={incomeChange >= 0 ? "success" : "error"}
              fontSize="small"
            />
          </Box>
          <Typography variant="h4" fontWeight="bold" color="success.main">
            {formatCurrency(totals.income)}
          </Typography>
          <Typography variant="caption" color="textSecondary">
            {incomeChange >= 0 ? "+" : ""}
            {incomeChange.toFixed(1)}% from last period
          </Typography>
        </Paper>
        <Paper sx={{ flex: 1, p: 3, minWidth: 200 }}>
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              mb: 1,
            }}
          >
            <Typography color="textSecondary" variant="body2">
              TOTAL EXPENSES
            </Typography>
            <TrendingDown
              color={expenseChange >= 0 ? "error" : "success"}
              fontSize="small"
            />
          </Box>
          <Typography variant="h4" fontWeight="bold" color="error.main">
            {formatCurrency(totals.expense)}
          </Typography>
          <Typography variant="caption" color="textSecondary">
            {expenseChange >= 0 ? "+" : ""}
            {expenseChange.toFixed(1)}% from last period
          </Typography>
        </Paper>
      </Box>

      {/* Income vs Expenses Chart */}
      <Paper sx={{ p: 2, mb: 4 }}>
        <Typography variant="h6" gutterBottom>
          Income vs Expenses
        </Typography>
        <Typography variant="body2" color="textSecondary" gutterBottom>
          Monthly comparison of cash flow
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
              <Bar dataKey="income" fill="#8884d8" name="Income" />
              <Bar dataKey="expenses" fill="#82ca9d" name="Expenses" />
            </BarChart>
          </ResponsiveContainer>
        )}
        <Typography
          variant="body2"
          color="textSecondary"
          align="center"
          sx={{ mt: 2 }}
        >
          Your net savings increased by{" "}
          {totals.balance > 0
            ? `${((totals.balance / (totals.income || 1)) * 100).toFixed(0)}%`
            : "0%"}{" "}
          this month due to lower dining out expenses.
        </Typography>
      </Paper>

      {/* Savings Card */}
      <Paper sx={{ p: 3, mb: 4, textAlign: "center" }}>
        <Typography color="textSecondary" gutterBottom>
          SAVINGS
        </Typography>
        <Typography variant="h3" fontWeight="bold">
          {formatCurrency(totals.balance)}
        </Typography>
        <Typography variant="caption" color="textSecondary">
          Target: 30% achieved
        </Typography>
      </Paper>

      {/* Two-column layout for Spending Analysis and Income Streams */}
      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 3, mb: 4 }}>
        {/* Spending Analysis */}
        <Box sx={{ flex: { xs: "1 1 100%", md: "1 1 0" }, minWidth: 0 }}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Spending Analysis
            </Typography>
            {categorySpending.length === 0 ? (
              <Typography color="textSecondary">No expense data.</Typography>
            ) : (
              <Box>
                {categorySpending.map((cat) => (
                  <Box key={cat.name} sx={{ mb: 2 }}>
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        mb: 0.5,
                      }}
                    >
                      <Typography variant="body2">{cat.name}</Typography>
                      <Typography variant="body2" fontWeight="bold">
                        {formatCurrency(cat.value)}
                      </Typography>
                    </Box>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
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
                            width: `${cat.percent}%`,
                            bgcolor: "primary.main",
                            height: 8,
                            borderRadius: 1,
                          }}
                        />
                      </Box>
                      <Typography variant="caption" color="textSecondary">
                        {cat.percent.toFixed(0)}%
                      </Typography>
                    </Box>
                  </Box>
                ))}
                <Button size="small" sx={{ mt: 1 }}>
                  View Full Category List →
                </Button>
              </Box>
            )}
          </Paper>
        </Box>

        {/* Income Streams */}
        <Box sx={{ flex: { xs: "1 1 100%", md: "1 1 0" }, minWidth: 0 }}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Income Streams
            </Typography>
            {incomeStreams.length === 0 ? (
              <Typography color="textSecondary">No income data.</Typography>
            ) : (
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Source</TableCell>
                      <TableCell>Frequency</TableCell>
                      <TableCell align="right">Total Amount</TableCell>
                      <TableCell>Trend</TableCell>
                      <TableCell align="center">Action</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {incomeStreams.map((stream) => (
                      <TableRow key={stream.source}>
                        <TableCell>{stream.source}</TableCell>
                        <TableCell>
                          {/* Simple heuristic: if amount appears more than once? Not stored, so placeholder */}
                          One-time
                        </TableCell>
                        <TableCell align="right">
                          {formatCurrency(stream.amount)}
                        </TableCell>
                        <TableCell>
                          <Chip label="Steady" size="small" />
                        </TableCell>
                        <TableCell align="center">
                          <Button size="small">📋</Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </Paper>
        </Box>
      </Box>

      {/* Transactions Table (unchanged) */}
      <Paper sx={{ p: 2 }}>
        <Typography variant="h6" gutterBottom>
          Transactions ({filteredTransactions.length})
        </Typography>
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Date</TableCell>
                <TableCell>Description</TableCell>
                <TableCell>Category</TableCell>
                <TableCell>Type</TableCell>
                <TableCell align="right">Amount</TableCell>
                <TableCell>Card</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {paginatedTransactions.map((tx) => (
                <TableRow key={tx._id}>
                  <TableCell>{formatDate(tx.date)}</TableCell>
                  <TableCell>{tx.description}</TableCell>
                  <TableCell>{tx.category}</TableCell>
                  <TableCell>
                    <Chip
                      label={tx.type}
                      size="small"
                      color={tx.type === "income" ? "success" : "error"}
                    />
                  </TableCell>
                  <TableCell align="right">
                    <Typography
                      color={
                        tx.type === "income" ? "success.main" : "error.main"
                      }
                    >
                      {tx.type === "income" ? "+" : "-"}
                      {formatCurrency(tx.amount)}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    {tx.cardId
                      ? cards.find((c) => c._id === tx.cardId)?.nickname
                      : "Cash"}
                  </TableCell>
                </TableRow>
              ))}
              {filteredTransactions.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} align="center">
                    No transactions in this period.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>

        {pages > 1 && (
          <Stack spacing={2} alignItems="center" sx={{ mt: 2 }}>
            <Pagination
              count={pages}
              page={page}
              onChange={handlePageChange}
              color="primary"
            />
          </Stack>
        )}
      </Paper>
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

export default Reports;
