import React, { useEffect, useMemo } from "react";
import type { AppDispatch, RootState } from "../store/store";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import type { Budget } from "../types/interfaces/inteface";
import {
  clearBudgetError,
  createBudget,
  deleteBudget,
  fetchBudgets,
  updateBudget,
  openBudgetDialog,
  closeBudgetDialog,
} from "../store/slices/budgetSlice";
import { fetchTransactions } from "../store/slices/transactionSlice";
import { fetchUserCategories } from "../store/slices/userCategorySlice";
import { budgetSchema, type BudgetFormData } from "../validation/budgateSchema";
import { yupResolver } from "@hookform/resolvers/yup";
import { Controller, useForm } from "react-hook-form";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Fab,
  IconButton,
  LinearProgress,
  MenuItem,
  Paper,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import { Add, Delete, Edit, HelpOutline } from "@mui/icons-material";

// Helper to format month display (unchanged)
const formatMonth = (monthStr: string) => {
  const [year, month] = monthStr.split("-");
  const date = new Date(parseInt(year), parseInt(month) - 1);
  return date.toLocaleDateString("en-US", { year: "numeric", month: "long" });
};

const Budgets: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const { budgets, loading, error, ui } = useSelector(
    (state: RootState) => state.budgets,
  );
  const { transactions } = useSelector(
    (state: RootState) => state.transactions,
  );
  const { user } = useSelector((state: RootState) => state.auth);
  const { openDialog: isDialogOpen, editingBudget } = ui;
  const { categories: allCategories } = useSelector(
    (state: RootState) => state.userCategories,
  );

  useEffect(() => {
    dispatch(fetchBudgets());
    dispatch(fetchTransactions({}));
    dispatch(fetchUserCategories());
  }, [dispatch]);

  // Subscription logic
  const isPro = user?.subscription?.plan === "pro";
  const maxFreeBudgets = 3;
  const canCreateBudget = isPro || budgets.length < maxFreeBudgets;

  // Form setup (unchanged)
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<BudgetFormData>({
    resolver: yupResolver(budgetSchema),
    defaultValues: {
      category: "",
      month: new Date().toISOString().slice(0, 7),
      amount: 0,
    },
  });

  useEffect(() => {
    if (editingBudget) {
      reset({
        category: editingBudget.category,
        month: editingBudget.month,
        amount: editingBudget.amount,
      });
    } else {
      reset({
        category: "",
        month: new Date().toISOString().slice(0, 7),
        amount: 0,
      });
    }
  }, [editingBudget, reset]);

  const handleOpenDialog = (budget?: Budget) => {
    dispatch(openBudgetDialog(budget));
  };

  const handleCloseDialog = () => {
    dispatch(closeBudgetDialog());
    dispatch(clearBudgetError());
    reset({
      category: "",
      month: new Date().toISOString().slice(0, 7),
      amount: 0,
    });
  };

  const onSubmit = async (data: BudgetFormData) => {
    if (editingBudget) {
      await dispatch(updateBudget({ id: editingBudget._id, data }));
    } else {
      await dispatch(createBudget(data));
    }

    reset({
      category: "",
      month: new Date().toISOString().slice(0, 7),
      amount: 0,
    });
    handleCloseDialog();
  };

  const handleDelete = async (id: string) => {
    if (window.confirm("Delete this budget?")) {
      await dispatch(deleteBudget(id));
    }
  };

  // Compute spent amounts for budgets
  const budgetsWithSpent = useMemo(() => {
    return budgets.map((budget) => {
      const spent = transactions
        .filter(
          (tx) =>
            tx.type === "expense" &&
            tx.category === budget.category &&
            tx.date.startsWith(budget.month),
        )
        .reduce((sum, tx) => sum + tx.amount, 0);
      return { ...budget, spent };
    });
  }, [budgets, transactions]);

  // Compute totals
  const totalBudget = budgetsWithSpent.reduce((sum, b) => sum + b.amount, 0);
  const totalSpent = budgetsWithSpent.reduce((sum, b) => sum + b.spent, 0);
  const estimatedSurplus = totalBudget - totalSpent;

  // Compute insight: rent & utilities change (simplified)
  const getInsight = () => {
    const thisMonth = new Date().toISOString().slice(0, 7);
    const lastMonth = new Date(
      new Date().getFullYear(),
      new Date().getMonth() - 1,
      1,
    )
      .toISOString()
      .slice(0, 7);
    const rentUtilitiesBudgets = budgetsWithSpent.filter(
      (b) => b.category === "Rent" || b.category === "Utilities",
    );
    const thisMonthSpent = rentUtilitiesBudgets
      .filter((b) => b.month === thisMonth)
      .reduce((sum, b) => sum + b.spent, 0);
    const lastMonthSpent = rentUtilitiesBudgets
      .filter((b) => b.month === lastMonth)
      .reduce((sum, b) => sum + b.spent, 0);
    if (lastMonthSpent > 0) {
      const percentChange =
        ((thisMonthSpent - lastMonthSpent) / lastMonthSpent) * 100;
      return `You've spent ${Math.abs(percentChange).toFixed(0)}% ${percentChange < 0 ? "less" : "more"} on Rent & Utilities compared to last month. ${percentChange < 0 ? "Keep it up!" : "Consider reviewing these expenses."}`;
    }
    return "Smart Insight: Track your Rent & Utilities to see trends.";
  };

  const getProgress = (spent: number, amount: number) => {
    if (amount === 0) return 0;
    return Math.min((spent / amount) * 100, 100);
  };

  if (loading && budgets.length === 0) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="subtitle1" color="textSecondary" gutterBottom>
          Financial Overview
        </Typography>
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Typography variant="h4">Monthly Budgets</Typography>
          <Button
            variant="contained"
            startIcon={<Add />}
            disabled={!canCreateBudget}
            onClick={() => handleOpenDialog()}
          >
            Create Budget
          </Button>
        </Box>
      </Box>

      {/* Error alert */}
      {error && (
        <Alert
          severity="error"
          sx={{ mb: 2 }}
          onClose={() => dispatch(clearBudgetError())}
        >
          {error}
        </Alert>
      )}

      {/* Upgrade alert */}
      {!isPro && budgets.length >= maxFreeBudgets && (
        <Alert severity="info" sx={{ mb: 2 }}>
          You've reached the limit of {maxFreeBudgets} budgets on the Free plan.{" "}
          <Button
            color="inherit"
            size="small"
            onClick={() => navigate("/pricing")}
          >
            Upgrade to Pro
          </Button>{" "}
          for unlimited budgets.
        </Alert>
      )}

      {/* Smart Insight */}
      <Paper sx={{ p: 2, mb: 3, bgcolor: "grey.50" }}>
        <Typography variant="subtitle2" color="textSecondary" gutterBottom>
          Smart Insight
        </Typography>
        <Typography variant="body2">{getInsight()}</Typography>
      </Paper>

      {/* Budget Cards Grid */}
      <Box
        sx={{
          display: "flex",
          flexWrap: "wrap",
          gap: 3,
          mb: 4,
        }}
      >
        {budgetsWithSpent.length === 0 ? (
          <Box sx={{ width: "100%", textAlign: "center", p: 3 }}>
            <Typography color="text.secondary">
              No budgets created yet. Click 'Create Budget' to start.
            </Typography>
          </Box>
        ) : (
          budgetsWithSpent.map((budget) => {
            const progress = getProgress(budget.spent, budget.amount);
            const isOverBudget = budget.spent > budget.amount;
            const remaining = budget.amount - budget.spent;
            return (
              <Box
                key={budget._id}
                sx={{
                  flex: {
                    xs: "1 1 100%",
                    sm: "1 1 calc(50% - 16px)",
                    md: "1 1 calc(33.333% - 16px)",
                  },
                  maxWidth: {
                    xs: "100%",
                    sm: "calc(50% - 16px)",
                    md: "calc(33.333% - 16px)",
                  },
                }}
              >
                <Paper sx={{ p: 2, position: "relative" }}>
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      mb: 1,
                    }}
                  >
                    <Typography variant="h6">{budget.category}</Typography>
                    <Box>
                      <IconButton
                        size="small"
                        onClick={() => handleOpenDialog(budget)}
                      >
                        <Edit fontSize="small" />
                      </IconButton>
                      <IconButton
                        size="small"
                        onClick={() => handleDelete(budget._id)}
                      >
                        <Delete fontSize="small" />
                      </IconButton>
                    </Box>
                  </Box>
                  <Typography
                    variant="body2"
                    color="textSecondary"
                    gutterBottom
                  >
                    {formatMonth(budget.month)}
                  </Typography>
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      mb: 0.5,
                    }}
                  >
                    <Typography variant="body2">
                      Spent: ${budget.spent.toFixed(2)}
                    </Typography>
                    <Typography variant="body2" fontWeight="bold">
                      ${remaining.toFixed(2)} remaining
                    </Typography>
                  </Box>
                  <LinearProgress
                    variant="determinate"
                    value={progress}
                    color={isOverBudget ? "error" : "primary"}
                    sx={{ height: 8, borderRadius: 4, mb: 1 }}
                  />
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <Typography variant="caption" color="textSecondary">
                      {progress.toFixed(0)}% of limit
                    </Typography>
                    {isOverBudget && (
                      <Chip label="Over Budget" size="small" color="error" />
                    )}
                  </Box>
                </Paper>
              </Box>
            );
          })
        )}
      </Box>

      {/* Summary Cards */}
      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 3 }}>
        <Paper sx={{ flex: 1, p: 3, textAlign: "center" }}>
          <Typography variant="body2" color="textSecondary" gutterBottom>
            TOTAL MONTHLY BUDGET
          </Typography>
          <Typography variant="h5">${totalBudget.toFixed(2)}</Typography>
          <Typography variant="caption" color="textSecondary">
            Across {budgets.length} main categories
          </Typography>
        </Paper>
        <Paper sx={{ flex: 1, p: 3, textAlign: "center" }}>
          <Typography variant="body2" color="textSecondary" gutterBottom>
            TOTAL SPENT TO DATE
          </Typography>
          <Typography variant="h5">${totalSpent.toFixed(2)}</Typography>
          <Typography variant="caption" color="textSecondary">
            {totalBudget > 0
              ? ((totalSpent / totalBudget) * 100).toFixed(0)
              : 0}
            % of your total limits
          </Typography>
        </Paper>
        <Paper sx={{ flex: 1, p: 3, textAlign: "center" }}>
          <Typography variant="body2" color="textSecondary" gutterBottom>
            ESTIMATED SURPLUS
          </Typography>
          <Typography variant="h5">${estimatedSurplus.toFixed(2)}</Typography>
          <Typography variant="caption" color="textSecondary">
            Projected savings this month
          </Typography>
        </Paper>
      </Box>

      {/* Add/Edit Dialog – unchanged */}
      <Dialog
        open={isDialogOpen}
        onClose={handleCloseDialog}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          {editingBudget ? "Edit Budget" : "Create Budget"}
        </DialogTitle>
        <DialogContent>
          <Box
            component="form"
            onSubmit={handleSubmit(onSubmit)}
            sx={{ mt: 1 }}
          >
            <Controller
              name="category"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  select
                  margin="dense"
                  label="Category"
                  fullWidth
                  error={!!errors.category}
                  helperText={errors.category?.message}
                >
                  {allCategories.map((cat) => (
                    <MenuItem key={cat._id} value={cat.name}>
                      {cat.name}
                    </MenuItem>
                  ))}
                </TextField>
              )}
            />
            <Controller
              name="month"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  margin="dense"
                  label="Month"
                  type="month"
                  fullWidth
                  InputLabelProps={{ shrink: true }}
                  error={!!errors.month}
                  helperText={errors.month?.message}
                />
              )}
            />
            <Controller
              name="amount"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  margin="dense"
                  label="Budget Amount"
                  type="number"
                  fullWidth
                  error={!!errors.amount}
                  helperText={errors.amount?.message}
                  inputProps={{ step: "0.01" }}
                />
              )}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button
            onClick={handleSubmit(onSubmit)}
            variant="contained"
            disabled={loading}
          >
            {loading ? <CircularProgress size={24} /> : "Save"}
          </Button>
        </DialogActions>
      </Dialog>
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

export default Budgets;
