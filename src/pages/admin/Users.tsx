import React, { useEffect, useState } from "react";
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
  Avatar,
  useTheme,
  Tooltip,
} from "@mui/material";
import {
  Block,
  Info,
  Search,
  Email,
  CheckCircle,
  Cancel,
} from "@mui/icons-material";
import type { AppDispatch, RootState } from "../../store/store";
import {
  fetchUsers,
  toggleBlockUser,
  clearAdminError,
  openBlockUserDialog,
  closeBlockUserDialog,
  setBlockReason,
  openUserDetailsDialog,
  fetchUserDetails,
  closeUserDetailsDialog,
} from "../../store/adminSlice/adminSlice";
import type { User } from "../../types/admin/adminInterface";

const AdminUsers: React.FC = () => {
  const theme = useTheme();
  const dispatch = useDispatch<AppDispatch>();
  const { users, usersPage, usersPages, loading, error, ui, userDetails } =
    useSelector((state: RootState) => state.admin);
  const [search, setSearch] = useState("");

  // useEffect(() => {
  //   dispatch(fetchUsers({ page: usersPage, search }));
  // }, [dispatch, usersPage, search]);

  useEffect(() => {
    dispatch(fetchUsers({ page: 1, search }));
  }, [dispatch, search]);

  const handlePageChange = (_: React.ChangeEvent<unknown>, page: number) => {
    dispatch(fetchUsers({ page, search }));
  };

  const handleSearch = () => {
    dispatch(fetchUsers({ page: 1, search }));
  };

  const handleBlock = (user: User) => {
    dispatch(openBlockUserDialog(user));
  };

  const handleConfirmBlock = () => {
    if (ui.blockingUser) {
      dispatch(
        toggleBlockUser({
          userId: ui.blockingUser._id,
          block: !ui.blockingUser.isBlocked,
          reason: ui.blockReason,
        }),
      );
    }
  };

  const handleViewDetails = (user: User) => {
    dispatch(openUserDetailsDialog(user));
    dispatch(fetchUserDetails(user._id));
  };

  if (loading && users.length === 0) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom sx={{ fontWeight: 600 }}>
        Manage Users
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

      {/* Search Bar - Improved styling */}
      <Paper
        sx={{
          p: 2,
          mb: 3,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 2,
        }}
      >
        <Box sx={{ display: "flex", gap: 2, flex: 1 }}>
          <TextField
            label="Search by name or email"
            variant="outlined"
            size="small"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyPress={(e) => e.key === "Enter" && handleSearch()}
            sx={{ flex: 1 }}
            InputProps={{
              startAdornment: (
                <Search sx={{ mr: 1, color: "text.secondary" }} />
              ),
            }}
          />
          <Button variant="contained" onClick={handleSearch}>
            Search
          </Button>
        </Box>
        <Typography variant="body2" color="textSecondary">
          Total: {users.length} users
        </Typography>
      </Paper>

      {/* Users Table - Enhanced */}
      <Paper sx={{ overflow: "hidden" }}>
        <TableContainer>
          <Table>
            <TableHead sx={{ bgcolor: theme.palette.grey[50] }}>
              <TableRow>
                <TableCell>Name</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Plan</TableCell>
                <TableCell>Role</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {users.map((user) => (
                <TableRow
                  key={user._id}
                  sx={{
                    "&:hover": { bgcolor: theme.palette.action.hover },
                    transition: "background-color 0.2s",
                  }}
                >
                  <TableCell>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <Avatar
                        sx={{
                          width: 32,
                          height: 32,
                          bgcolor: theme.palette.primary.light,
                        }}
                      >
                        {user.name.charAt(0).toUpperCase()}
                      </Avatar>
                      <Typography variant="body2" fontWeight="medium">
                        {user.name}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Box
                      sx={{ display: "flex", alignItems: "center", gap: 0.5 }}
                    >
                      <Email
                        fontSize="small"
                        sx={{ color: "text.secondary" }}
                      />
                      {user.email}
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={user.plan}
                      size="small"
                      color={user.plan === "pro" ? "success" : "default"}
                      variant="outlined"
                    />
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={user.role}
                      size="small"
                      color={user.role === "admin" ? "secondary" : "default"}
                      variant="outlined"
                    />
                  </TableCell>
                  <TableCell>
                    <Chip
                      icon={user.isBlocked ? <Cancel /> : <CheckCircle />}
                      label={user.isBlocked ? "Blocked" : "Active"}
                      size="small"
                      color={user.isBlocked ? "error" : "success"}
                    />
                  </TableCell>
                  <TableCell align="right">
                    <Tooltip title="View Details">
                      <IconButton
                        onClick={() => handleViewDetails(user)}
                        size="small"
                      >
                        <Info />
                      </IconButton>
                    </Tooltip>
                    <Tooltip
                      title={user.isBlocked ? "Unblock User" : "Block User"}
                    >
                      <IconButton
                        onClick={() => handleBlock(user)}
                        size="small"
                        color={user.isBlocked ? "warning" : "error"}
                      >
                        <Block />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))}
              {users.length === 0 && !loading && (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 5 }}>
                    <Typography color="textSecondary">
                      No users found.
                    </Typography>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
        {usersPages > 1 && (
          <Box sx={{ display: "flex", justifyContent: "center", p: 2 }}>
            <Pagination
              count={usersPages}
              page={usersPage}
              onChange={handlePageChange}
              color="primary"
            />
          </Box>
        )}
      </Paper>

      {/* Block User Dialog (unchanged) */}
      <Dialog
        open={ui.blockUserDialogOpen}
        onClose={() => dispatch(closeBlockUserDialog())}
      >
        <DialogTitle>
          {ui.blockingUser?.isBlocked ? "Unblock User" : "Block User"}
        </DialogTitle>
        <DialogContent>
          <DialogContentText>
            {ui.blockingUser?.isBlocked
              ? `Are you sure you want to unblock ${ui.blockingUser?.name}?`
              : `Are you sure you want to block ${ui.blockingUser?.name}? They will not be able to log in.`}
          </DialogContentText>
          <TextField
            autoFocus
            margin="dense"
            label="Reason (optional)"
            fullWidth
            value={ui.blockReason}
            onChange={(e) => dispatch(setBlockReason(e.target.value))}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => dispatch(closeBlockUserDialog())}>
            Cancel
          </Button>
          <Button
            onClick={handleConfirmBlock}
            color="error"
            variant="contained"
          >
            Confirm
          </Button>
        </DialogActions>
      </Dialog>

      {/* User Details Dialog - Enhanced */}
      <Dialog
        open={ui.userDetailsDialogOpen}
        onClose={() => dispatch(closeUserDetailsDialog())}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle
          sx={{ bgcolor: theme.palette.primary.main, color: "white" }}
        >
          User Details
        </DialogTitle>
        <DialogContent>
          {userDetails ? (
            <Box sx={{ mt: 2 }}>
              <Box
                sx={{ display: "flex", alignItems: "center", gap: 2, mb: 2 }}
              >
                <Avatar
                  sx={{
                    width: 64,
                    height: 64,
                    bgcolor: theme.palette.primary.light,
                  }}
                >
                  {userDetails.user?.name.charAt(0).toUpperCase()}
                </Avatar>
                <Box>
                  <Typography variant="h6">{userDetails.user?.name}</Typography>
                  <Typography variant="body2" color="textSecondary">
                    {userDetails.user?.email}
                  </Typography>
                </Box>
              </Box>
              <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2, mb: 3 }}>
                <Paper variant="outlined" sx={{ p: 2, flex: 1 }}>
                  <Typography variant="body2" color="textSecondary">
                    Plan
                  </Typography>
                  <Typography variant="subtitle1" fontWeight="bold">
                    {userDetails.user?.plan}
                  </Typography>
                </Paper>
                <Paper variant="outlined" sx={{ p: 2, flex: 1 }}>
                  <Typography variant="body2" color="textSecondary">
                    Role
                  </Typography>
                  <Typography variant="subtitle1" fontWeight="bold">
                    {userDetails.user?.role}
                  </Typography>
                </Paper>
                <Paper variant="outlined" sx={{ p: 2, flex: 1 }}>
                  <Typography variant="body2" color="textSecondary">
                    Status
                  </Typography>
                  <Chip
                    icon={
                      userDetails.user?.isBlocked ? <Cancel /> : <CheckCircle />
                    }
                    label={userDetails.user?.isBlocked ? "Blocked" : "Active"}
                    size="small"
                    color={userDetails.user?.isBlocked ? "error" : "success"}
                  />
                </Paper>
              </Box>
              <Box sx={{ display: "flex", gap: 2, mb: 3 }}>
                <Paper variant="outlined" sx={{ p: 2, flex: 1 }}>
                  <Typography variant="body2" color="textSecondary">
                    Total Income
                  </Typography>
                  <Typography variant="h6" color="success.main">
                    ${userDetails.totalIncome.toFixed(2)}
                  </Typography>
                </Paper>
                <Paper variant="outlined" sx={{ p: 2, flex: 1 }}>
                  <Typography variant="body2" color="textSecondary">
                    Total Expenses
                  </Typography>
                  <Typography variant="h6" color="error.main">
                    ${userDetails.totalExpense.toFixed(2)}
                  </Typography>
                </Paper>
              </Box>
              <Typography variant="h6" sx={{ mt: 2, mb: 1 }}>
                Recent Transactions
              </Typography>
              <TableContainer component={Paper} variant="outlined">
                <Table size="small">
                  <TableHead sx={{ bgcolor: theme.palette.grey[50] }}>
                    <TableRow>
                      <TableCell>Date</TableCell>
                      <TableCell>Description</TableCell>
                      <TableCell>Category</TableCell>
                      <TableCell>Type</TableCell>
                      <TableCell align="right">Amount</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {userDetails.recentTransactions.map((tx) => (
                      <TableRow key={tx._id}>
                        <TableCell>
                          {new Date(tx.date).toLocaleDateString()}
                        </TableCell>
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
                              tx.type === "income"
                                ? "success.main"
                                : "error.main"
                            }
                          >
                            ${tx.amount.toFixed(2)}
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>
          ) : (
            <Box sx={{ display: "flex", justifyContent: "center", py: 5 }}>
              <CircularProgress />
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => dispatch(closeUserDetailsDialog())}>
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AdminUsers;
