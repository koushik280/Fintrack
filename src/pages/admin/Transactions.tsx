import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Box,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Chip,
  TextField,
  Button,
  Pagination,
  CircularProgress,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  DialogContentText,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  Tooltip,
  Avatar,
} from "@mui/material";
import {
  Flag,
  TrendingUp,
  TrendingDown,
  CreditCard,
  Money,
} from "@mui/icons-material";
import type { AppDispatch, RootState } from "../../store/store";
import {
  fetchTransactions,
  flagTransaction,
  clearAdminError,
  setTransactionFilters,
  openFlagTransactionDialog,
  closeFlagTransactionDialog,
  setFlagReason,
} from "../../store/adminSlice/adminSlice";
import type { Transaction } from "../../types/admin/adminInterface";

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
    value,
  );

const AdminTransactions: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const {
    transactions,
    transactionsTotal,
    transactionsPage,
    transactionsPages,
    transactionFilters,
    loading,
    error,
    ui,
  } = useSelector((state: RootState) => state.admin);

  // Fetch transactions when filters or page change
  useEffect(() => {
    dispatch(fetchTransactions(transactionFilters));
  }, [dispatch, transactionFilters]);

  const handleFilterChange = (field: string, value: string | number) => {
    dispatch(setTransactionFilters({ [field]: value, page: 1 }));
  };

  const handlePageChange = (_: React.ChangeEvent<unknown>, page: number) => {
    dispatch(setTransactionFilters({ page }));
  };

  const handleFlagClick = (tx: Transaction) => {
    dispatch(openFlagTransactionDialog(tx));
  };

  const handleFlagConfirm = () => {
    if (ui.flaggingTransaction) {
      dispatch(
        flagTransaction({
          transactionId: ui.flaggingTransaction._id,
          reason: ui.flagReason,
        }),
      );
    }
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
      <Typography variant="h4" gutterBottom sx={{ fontWeight: 600 }}>
        Transaction Monitoring
      </Typography>

      {error && (
        <Alert
          severity="error"
          sx={{ mb: 2 }}
          onClose={() => dispatch(clearAdminError())}
        >
          {error}
        </Alert>
      )}

      {/* Filters Row */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Box
          sx={{
            display: "flex",
            flexWrap: "wrap",
            gap: 2,
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Box
            sx={{
              display: "flex",
              flexWrap: "wrap",
              gap: 2,
              alignItems: "center",
            }}
          >
            <FormControl size="small" sx={{ minWidth: 120 }}>
              <InputLabel>Type</InputLabel>
              <Select
                value={transactionFilters.type}
                label="Type"
                onChange={(e) => handleFilterChange("type", e.target.value)}
              >
                <MenuItem value="">All</MenuItem>
                <MenuItem value="income">Income</MenuItem>
                <MenuItem value="expense">Expense</MenuItem>
              </Select>
            </FormControl>

            <FormControl size="small" sx={{ minWidth: 120 }}>
              <InputLabel>Mode</InputLabel>
              <Select
                value={transactionFilters.mode}
                label="Mode"
                onChange={(e) => handleFilterChange("mode", e.target.value)}
              >
                <MenuItem value="">All</MenuItem>
                <MenuItem value="cash">Cash</MenuItem>
                <MenuItem value="card">Card</MenuItem>
              </Select>
            </FormControl>

            <TextField
              label="Start Date"
              type="date"
              size="small"
              value={transactionFilters.startDate}
              onChange={(e) => handleFilterChange("startDate", e.target.value)}
              InputLabelProps={{ shrink: true }}
            />
            <TextField
              label="End Date"
              type="date"
              size="small"
              value={transactionFilters.endDate}
              onChange={(e) => handleFilterChange("endDate", e.target.value)}
              InputLabelProps={{ shrink: true }}
            />
            <Button
              variant="outlined"
              onClick={() => {
                handleFilterChange("type", "");
                handleFilterChange("mode", "");
                handleFilterChange("startDate", "");
                handleFilterChange("endDate", "");
              }}
            >
              Clear Filters
            </Button>
          </Box>
          <Typography variant="body2" color="textSecondary">
            {transactionsTotal} transaction{transactionsTotal !== 1 ? "s" : ""}{" "}
            found
          </Typography>
        </Box>
      </Paper>

      {/* Transactions Table */}
      <Paper>
        <TableContainer>
          <Table size="medium">
            <TableHead>
              <TableRow sx={{ bgcolor: "grey.50" }}>
                <TableCell>Date</TableCell>
                <TableCell>User</TableCell>
                <TableCell>Description</TableCell>
                <TableCell>Category</TableCell>
                <TableCell>Type</TableCell>
                <TableCell>Mode</TableCell>
                <TableCell align="right">Amount</TableCell>
                <TableCell align="center">Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {transactions.map((tx, index) => (
                <TableRow
                  key={tx._id}
                  sx={{
                    bgcolor: index % 2 === 0 ? "inherit" : "grey.50",
                    "&:hover": { bgcolor: "action.hover" },
                  }}
                >
                  <TableCell>
                    {new Date(tx.date).toLocaleDateString(undefined, {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <Avatar
                        sx={{ width: 32, height: 32, bgcolor: "primary.light" }}
                      >
                        {tx.user?.name?.charAt(0).toUpperCase() || "?"}
                      </Avatar>
                      {tx.user?.name || "Unknown"}
                    </Box>
                  </TableCell>
                  <TableCell>{tx.description}</TableCell>
                  <TableCell>{tx.category}</TableCell>
                  <TableCell>
                    <Chip
                      label={tx.type}
                      size="small"
                      color={tx.type === "income" ? "success" : "error"}
                      icon={
                        tx.type === "income" ? <TrendingUp /> : <TrendingDown />
                      }
                    />
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={tx.card ? "Card" : "Cash"}
                      size="small"
                      variant="outlined"
                      icon={tx.card ? <CreditCard /> : <Money />}
                    />
                  </TableCell>
                  <TableCell align="right">
                    <Typography
                      variant="body2"
                      fontWeight="medium"
                      color={
                        tx.type === "income" ? "success.main" : "error.main"
                      }
                    >
                      {formatCurrency(tx.amount)}
                    </Typography>
                  </TableCell>
                  <TableCell align="center">
                    <Tooltip title="Flag as suspicious">
                      <IconButton
                        color="warning"
                        onClick={() => handleFlagClick(tx)}
                      >
                        <Flag />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))}
              {transactions.length === 0 && (
                <TableRow>
                  <TableCell colSpan={8} align="center">
                    No transactions found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
        {transactionsPages > 1 && (
          <Box sx={{ display: "flex", justifyContent: "center", p: 2 }}>
            <Pagination
              count={transactionsPages}
              page={transactionsPage}
              onChange={handlePageChange}
              color="primary"
            />
          </Box>
        )}
      </Paper>

      {/* Flag Transaction Dialog */}
      <Dialog
        open={ui.flagTransactionDialogOpen}
        onClose={() => dispatch(closeFlagTransactionDialog())}
      >
        <DialogTitle>Flag Transaction</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to flag this transaction? This will mark it as
            suspicious.
          </DialogContentText>
          <TextField
            autoFocus
            margin="dense"
            label="Reason (optional)"
            fullWidth
            value={ui.flagReason}
            onChange={(e) => dispatch(setFlagReason(e.target.value))}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => dispatch(closeFlagTransactionDialog())}>
            Cancel
          </Button>
          <Button
            onClick={handleFlagConfirm}
            color="warning"
            variant="contained"
          >
            Flag
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AdminTransactions;
