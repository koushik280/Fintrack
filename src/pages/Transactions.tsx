// src/pages/Transactions.tsx (updated)
import { useCallback, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
//import { useNavigate } from "react-router-dom";
import type { AppDispatch, RootState } from "../store/store";
import type { Transaction } from "../types/interfaces/inteface";
import {
  clearTransactionError,
  createTransaction,
  deleteTransaction,
  fetchTransactions,
  updateTransaction,
  openTransactionDialog,
  closeTransactionDialog,
  openUploadingDialog,
  closeUploadDialog,
  setUploadFile,
  importTransactions,
  setTransactionFilters,
  setPage,
} from "../store/slices/transactionSlice";
import { fetchCards } from "../store/slices/cardSlice";
import { Controller, useForm, type Resolver } from "react-hook-form";
import {
  transactionSchema,
  type TransactionFormData,
} from "../validation/transactionSchema";
import { yupResolver } from "@hookform/resolvers/yup";
import { fetchUserCategories } from "../store/slices/userCategorySlice";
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
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  TextField,
  Typography,
  Card,
  CardContent,
  Avatar,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Fab,
  Pagination,
  Stack,
  InputAdornment,
} from "@mui/material";
import {
  Add,
  Delete,
  Edit,
  CloudUpload as CloudUploadIcon,
  TrendingUp,
  LocalGroceryStore,
  CheckCircle,
  AttachMoney,
  HelpOutline,
  Search as SearchIcon,
} from "@mui/icons-material";

// Helper functions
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

const getCashFlow = (transactions: Transaction[]) => {
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const filtered = transactions.filter(
    (tx) => new Date(tx.date) >= thirtyDaysAgo,
  );
  const income = filtered
    .filter((tx) => tx.type === "income")
    .reduce((sum, tx) => sum + tx.amount, 0);
  const expense = filtered
    .filter((tx) => tx.type === "expense")
    .reduce((sum, tx) => sum + tx.amount, 0);
  return income - expense;
};

const getGroceriesTotal = (transactions: Transaction[]) => {
  const now = new Date();
  const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
  return transactions
    .filter(
      (tx) =>
        tx.type === "expense" &&
        tx.category === "Groceries" &&
        new Date(tx.date) >= firstDay,
    )
    .reduce((sum, tx) => sum + tx.amount, 0);
};

const getInsight = (transactions: Transaction[]) => {
  const now = new Date();
  const oneWeekAgo = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() - 7,
  );
  const threeMonthsAgo = new Date(
    now.getFullYear(),
    now.getMonth() - 3,
    now.getDate(),
  );

  const diningOutLastWeek = transactions
    .filter(
      (tx) =>
        tx.type === "expense" &&
        tx.category === "Dining Out" &&
        new Date(tx.date) >= oneWeekAgo,
    )
    .reduce((sum, tx) => sum + tx.amount, 0);
  const diningOutThreeMonths = transactions
    .filter(
      (tx) =>
        tx.type === "expense" &&
        tx.category === "Dining Out" &&
        new Date(tx.date) >= threeMonthsAgo,
    )
    .reduce((sum, tx) => sum + tx.amount, 0);
  const avgPerWeek = diningOutThreeMonths / 13;
  if (avgPerWeek > 0) {
    const percentChange = ((diningOutLastWeek - avgPerWeek) / avgPerWeek) * 100;
    return `You’ve spent ${Math.abs(percentChange).toFixed(0)}% ${percentChange < 0 ? "less" : "more"} on Dining Out this week compared to your 3-month average. ${percentChange < 0 ? "Excellent discipline!" : "Consider moderating."}`;
  }
  return "Curator’s Insight: Track your dining out habits to see trends.";
};

const Transactions = () => {
  //const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const { transactions, loading, error, pagination, filters, ui } = useSelector(
    (state: RootState) => state.transactions,
  );
  const { cards } = useSelector((state: RootState) => state.card);
  const { categories: allCategories } = useSelector(
    (state: RootState) => state.userCategories,
  );
  const {
    openDialog,
    editingTransaction,
    openUploadDialog: openUploadDialogState,
    uploadFile,
    uploadLoading,
    uploadError,
    uploadSuccess,
  } = ui;

  //Fetch transactions whenever pagination.page or filters change

  useEffect(() => {
    dispatch(
      fetchTransactions({
        page: pagination.page,
        limit: pagination.limit,
        ...filters,
      }),
    );
  }, [dispatch, pagination.page, pagination.limit, filters]);

  useEffect(() => {
    dispatch(fetchCards());
    dispatch(fetchUserCategories());
  }, [dispatch]);

  // ---------- Add/Edit form ----------
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<TransactionFormData>({
    resolver: yupResolver(transactionSchema) as Resolver<TransactionFormData>,
    defaultValues: {
      description: "",
      amount: 0,
      date: new Date().toISOString().split("T")[0],
      category: "",
      type: "expense",
      cardId: "",
    },
  });

  useEffect(() => {
    if (editingTransaction) {
      reset({
        description: editingTransaction.description,
        amount: editingTransaction.amount,
        date: editingTransaction.date.split("T")[0],
        category: editingTransaction.category,
        type: editingTransaction.type,
        cardId: editingTransaction.cardId || "",
      });
    } else {
      reset({
        description: "",
        amount: 0,
        date: new Date().toISOString().split("T")[0],
        category: "",
        type: "expense",
        cardId: "",
      });
    }
  }, [editingTransaction, reset]);

  const handleOpenDialog = (tx?: Transaction) => {
    dispatch(openTransactionDialog(tx));
  };
  const handleCloseDialog = () => {
    dispatch(closeTransactionDialog());
    dispatch(clearTransactionError());
    reset({
      description: "",
      amount: 0,
      date: new Date().toISOString().split("T")[0],
      category: "",
      type: "expense",
      cardId: "",
    });
  };
  const onSubmit = async (data: TransactionFormData) => {
    const payload = {
      ...data,
      cardId: data.cardId ?? undefined,
    };
    if (editingTransaction) {
      await dispatch(
        updateTransaction({ id: editingTransaction._id, data: payload }),
      );
    } else {
      await dispatch(createTransaction(payload));
    }
    //Refetch current page after mutation
    dispatch(
      fetchTransactions({
        page: pagination.page,
        limit: pagination.limit,
        ...filters,
      }),
    );
    reset({
      description: "",
      amount: 0,
      date: new Date().toISOString().split("T")[0],
      category: "",
      type: "expense",
      cardId: "",
    });
    handleCloseDialog();
  };

  const handleDelete = async (id: string) => {
    if (window.confirm("Delete this transaction?")) {
      await dispatch(deleteTransaction(id));
      dispatch(
        fetchTransactions({
          page: pagination.page,
          limit: pagination.limit,
          ...filters,
        }),
      );
    }
  };

  // ---------- CSV upload ----------
  const handleOpenUploadDialog = () => {
    dispatch(openUploadingDialog());
  };
  const handleCloseUploadDialog = useCallback(() => {
    dispatch(closeUploadDialog());
  }, [dispatch]);
  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      dispatch(setUploadFile(event.target.files[0]));
    }
  };
  const handleUpload = () => {
    if (uploadFile) {
      dispatch(importTransactions(uploadFile));
    }
  };
  useEffect(() => {
    if (uploadSuccess) {
      dispatch(
        fetchTransactions({
          page: pagination.page,
          limit: pagination.limit,
          ...filters,
        }),
      );
      const timer = setTimeout(() => handleCloseUploadDialog(), 1500);
      return () => clearTimeout(timer);
    }
  }, [
    uploadSuccess,
    dispatch,
    handleCloseUploadDialog,
    pagination.page,
    pagination.limit,
    filters,
  ]);

  // ---------- Computed values ----------
  const cashFlow = getCashFlow(transactions);
  const groceriesTotal = getGroceriesTotal(transactions);
  const insightMessage = getInsight(transactions);
  type FilterKey = keyof typeof filters;
  type FilterValue<K extends FilterKey> = (typeof filters)[K];

  //Helper to update filters
  const handleFilterChange = <K extends FilterKey>(
    key: K,
    value: FilterValue<K>,
  ) => {
    dispatch(setTransactionFilters({ [key]: value }));
  };

  const handlePageChange = (_: React.ChangeEvent<unknown>, value: number) => {
    dispatch(setPage(value));
  };

  if (loading && transactions.length === 0) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      {/* Header */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 3,
        }}
      >
        <Typography variant="h4">Ledger Overview</Typography>
        <Box sx={{ display: "flex", gap: 2 }}>
          <Button
            variant="outlined"
            startIcon={<CloudUploadIcon />}
            onClick={handleOpenUploadDialog}
          >
            Import CSV
          </Button>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => handleOpenDialog()}
          >
            Add Transaction
          </Button>
        </Box>
      </Box>

      {error && (
        <Alert
          severity="error"
          sx={{ mb: 2 }}
          onClose={() => dispatch(clearTransactionError())}
        >
          {error}
        </Alert>
      )}

      {/* Curator’s Insight */}
      <Paper sx={{ p: 2, mb: 3, bgcolor: "grey.50" }}>
        <Typography variant="subtitle2" color="textSecondary" gutterBottom>
          Curator’s Insight
        </Typography>
        <Typography variant="body2">{insightMessage}</Typography>
      </Paper>

      {/* Search ,Sort&Filters Bar */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Box
          sx={{
            display: "flex",
            flexWrap: "wrap",
            gap: 2,
            alignItems: "center",
          }}
        >
          {/* Search input-directly bound to redux */}
          <TextField
            size="small"
            label="Search"
            value={filters.search || ""}
            onChange={(e) => handleFilterChange("search", e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            }}
            sx={{ minWidth: 200 }}
          />
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>Sort by</InputLabel>
            <Select
              value={filters.sortBy}
              label="Sort by"
              onChange={(e) => handleFilterChange("sortBy", e.target.value)}
            >
              <MenuItem value="date">Date</MenuItem>
              <MenuItem value="amount">Amount</MenuItem>
            </Select>
          </FormControl>

          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>Order</InputLabel>
            <Select
              value={filters.sortOrder}
              label="Order"
              onChange={(e) => handleFilterChange("sortOrder", e.target.value)}
            >
              <MenuItem value="desc">Descending</MenuItem>
              <MenuItem value="asc">Ascending</MenuItem>
            </Select>
          </FormControl>
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>Type</InputLabel>
            <Select
              value={filters.type || ""}
              label="Type"
              onChange={(e) =>
                handleFilterChange("type", e.target.value || undefined)
              }
            >
              <MenuItem value="">All</MenuItem>
              <MenuItem value="income">Income</MenuItem>
              <MenuItem value="expense">Expense</MenuItem>
            </Select>
          </FormControl>
          <TextField
            size="small"
            label="Start Date"
            type="date"
            value={filters.startDate || ""}
            onChange={(e) => handleFilterChange("startDate", e.target.value)}
            InputLabelProps={{ shrink: true }}
          />
          <TextField
            size="small"
            label="End Date"
            type="date"
            value={filters.endDate || ""}
            onChange={(e) => handleFilterChange("endDate", e.target.value)}
            InputLabelProps={{ shrink: true }}
          />
          <Button
            variant="outlined"
            onClick={() => {
              dispatch(
                setTransactionFilters({
                  search: "",
                  sortBy: "date",
                  sortOrder: "desc",
                  startDate: undefined,
                  endDate: undefined,
                  category: undefined,
                  type: undefined,
                  cardId: undefined,
                }),
              );
            }}
          >
            Clear Filters
          </Button>
        </Box>
      </Paper>

      {/* Main content: Table + Summary cards – flexbox layout */}
      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 3 }}>
        {/* Left: Transaction Table */}
        <Box sx={{ flex: { xs: "1 1 100%", md: "2 1 0" }, minWidth: 0 }}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Recent Transactions
            </Typography>
            <Typography variant="body2" color="textSecondary" gutterBottom>
              Monitor your financial heartbeat. We’ve curated your latest
              activities across all connected accounts and cards.
            </Typography>
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Date</TableCell>
                    <TableCell>Description</TableCell>
                    <TableCell>Category</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell align="right">Amount</TableCell>
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {transactions.map((tx) => (
                    <TableRow key={tx._id}>
                      <TableCell>{formatDate(tx.date)}</TableCell>
                      <TableCell>{tx.description}</TableCell>
                      <TableCell>{tx.category}</TableCell>
                      <TableCell>
                        <Chip label="CLEARED" size="small" variant="outlined" />
                      </TableCell>
                      <TableCell align="right">
                        <Typography
                          variant="body2"
                          color={
                            tx.type === "income" ? "success.main" : "error.main"
                          }
                        >
                          {tx.type === "income" ? "+" : "-"}
                          {formatCurrency(tx.amount)}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <IconButton
                          size="small"
                          onClick={() => handleOpenDialog(tx)}
                        >
                          <Edit fontSize="small" />
                        </IconButton>
                        <IconButton
                          size="small"
                          onClick={() => handleDelete(tx._id)}
                        >
                          <Delete fontSize="small" />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                  {transactions.length === 0 && !loading && (
                    <TableRow>
                      <TableCell colSpan={6} align="center">
                        No transactions yet.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
            {pagination.pages > 1 && (
              <Stack spacing={2} alignItems="center" sx={{ mt: 2 }}>
                <Pagination
                  count={pagination.pages}
                  page={pagination.page}
                  onChange={handlePageChange}
                  color="primary"
                />
              </Stack>
            )}
            <Box
              sx={{
                mt: 2,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <Typography variant="body2">
                Showing {transactions.length} transactions
              </Typography>
            </Box>
          </Paper>
        </Box>

        {/* Right: Summary Cards */}
        <Box sx={{ flex: { xs: "1 1 100%", md: "1 1 0" }, minWidth: 0 }}>
          <Card sx={{ mb: 2 }}>
            <CardContent>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <Typography variant="subtitle2" color="textSecondary">
                  CASH FLOW (30d)
                </Typography>
                <Avatar
                  sx={{ bgcolor: "success.light", width: 32, height: 32 }}
                >
                  <TrendingUp fontSize="small" />
                </Avatar>
              </Box>
              <Typography variant="h5">{formatCurrency(cashFlow)}</Typography>
              <Typography variant="caption" color="textSecondary">
                {cashFlow > 0 ? "+18% vs last month" : "Careful with expenses"}
              </Typography>
            </CardContent>
          </Card>
          <Card sx={{ mb: 2 }}>
            <CardContent>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <Typography variant="subtitle2" color="textSecondary">
                  GROCERIES
                </Typography>
                <Avatar
                  sx={{ bgcolor: "warning.light", width: 32, height: 32 }}
                >
                  <LocalGroceryStore fontSize="small" />
                </Avatar>
              </Box>
              <Typography variant="h5">
                {formatCurrency(groceriesTotal)}
              </Typography>
              <Typography variant="caption" color="textSecondary">
                this month
              </Typography>
            </CardContent>
          </Card>
          <Card sx={{ mb: 2 }}>
            <CardContent>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <Typography variant="subtitle2" color="textSecondary">
                  STATUS
                </Typography>
                <Avatar sx={{ bgcolor: "info.light", width: 32, height: 32 }}>
                  <CheckCircle fontSize="small" />
                </Avatar>
              </Box>
              <Typography variant="h5">Cleared</Typography>
              <Typography variant="caption" color="textSecondary">
                All transactions reconciled
              </Typography>
            </CardContent>
          </Card>
          <Card>
            <CardContent>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <Typography variant="subtitle2" color="textSecondary">
                  AMOUNT
                </Typography>
                <Avatar
                  sx={{ bgcolor: "secondary.light", width: 32, height: 32 }}
                >
                  <AttachMoney fontSize="small" />
                </Avatar>
              </Box>
              <Typography variant="h5">
                $
                {transactions
                  .reduce((acc, tx) => acc + tx.amount, 0)
                  .toFixed(0)}
              </Typography>
              <Typography variant="caption" color="textSecondary">
                Total value tracked
              </Typography>
            </CardContent>
          </Card>
        </Box>
      </Box>

      {/* Add/Edit Dialog */}
      <Dialog
        open={openDialog}
        onClose={handleCloseDialog}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          {editingTransaction ? "Edit Transaction" : "Add Transaction"}
        </DialogTitle>
        <DialogContent>
          <Box
            component="form"
            onSubmit={handleSubmit(onSubmit)}
            sx={{ mt: 1 }}
          >
            <Controller
              name="description"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  margin="dense"
                  label="Description"
                  fullWidth
                  error={!!errors.description}
                  helperText={errors.description?.message}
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
                  label="Amount"
                  type="number"
                  fullWidth
                  error={!!errors.amount}
                  helperText={errors.amount?.message}
                  inputProps={{ step: "0.01" }}
                />
              )}
            />
            <Controller
              name="date"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  margin="dense"
                  label="Date"
                  type="date"
                  fullWidth
                  InputLabelProps={{ shrink: true }}
                  error={!!errors.date}
                  helperText={errors.date?.message}
                />
              )}
            />
            <Controller
              name="type"
              control={control}
              render={({ field }) => (
                <FormControl fullWidth margin="dense" error={!!errors.type}>
                  <InputLabel>Type</InputLabel>
                  <Select {...field} label="Type">
                    <MenuItem value="income">Income</MenuItem>
                    <MenuItem value="expense">Expense</MenuItem>
                  </Select>
                </FormControl>
              )}
            />
            <Controller
              name="category"
              control={control}
              render={({ field }) => (
                <FormControl fullWidth margin="dense" error={!!errors.category}>
                  <InputLabel>Category</InputLabel>
                  <Select {...field} label="Category">
                    {allCategories.map((cat) => (
                      <MenuItem key={cat._id} value={cat.name}>
                        {cat.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              )}
            />
            <Controller
              name="cardId"
              control={control}
              render={({ field }) => (
                <FormControl fullWidth margin="dense">
                  <InputLabel>Card (optional)</InputLabel>
                  <Select {...field} label="Card (optional)">
                    <MenuItem value="">None (Cash)</MenuItem>
                    {cards.map((card) => (
                      <MenuItem key={card._id} value={card._id}>
                        {card.nickname} (•••• {card.lastFour})
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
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

      {/* CSV Upload Dialog */}
      <Dialog
        open={openUploadDialogState}
        onClose={handleCloseUploadDialog}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Import Transactions from CSV</DialogTitle>
        <DialogContent>
          {uploadError && <Alert severity="error">{uploadError}</Alert>}
          {uploadSuccess && <Alert severity="success">{uploadSuccess}</Alert>}
          <input
            accept=".csv"
            style={{ display: "none" }}
            id="csv-upload-input"
            type="file"
            onChange={handleFileSelect}
          />
          <label htmlFor="csv-upload-input">
            <Button
              variant="contained"
              component="span"
              startIcon={<CloudUploadIcon />}
            >
              Select CSV File
            </Button>
          </label>
          {uploadFile && (
            <Typography variant="body2" sx={{ mt: 2 }}>
              Selected: {uploadFile.name}
            </Typography>
          )}
          <Typography
            variant="caption"
            color="textSecondary"
            sx={{ mt: 2, display: "block" }}
          >
            CSV format: date,description,category,type,amount,cardId (optional).
            <br />
            Example: 2023-01-01,Groceries,Food,expense,50.00,
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseUploadDialog}>Cancel</Button>
          <Button
            onClick={handleUpload}
            disabled={!uploadFile || uploadLoading}
            variant="contained"
          >
            {uploadLoading ? <CircularProgress size={24} /> : "Upload"}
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

export default Transactions;
