import React, { useEffect, useMemo } from "react";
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
  CircularProgress,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Avatar,
  Tooltip,
  useTheme,
} from "@mui/material";
import { Flag, FlagOutlined, Person } from "@mui/icons-material";
import type { AppDispatch, RootState } from "../../store/store";
import {
  fetchUserCategoriesForAdmin,
  flagCategory,
  clearAdminCategoryError,
  openFlagDialog,
  closeFlagDialog,
} from "../../store/adminSlice/adminCategorySlice";
import type { UserCategoryForAdmin } from "../../types/admin/systemcategoryInterface";

const UserCategories: React.FC = () => {
  const theme = useTheme();
  const dispatch = useDispatch<AppDispatch>();
  const { userCategories, loading, error, ui } = useSelector(
    (state: RootState) => state.adminCategory,
  );

  // Compute summary stats
  const totalCategories = userCategories.length;
  const flaggedCount = useMemo(
    () => userCategories.filter((cat) => cat.isFlagged).length,
    [userCategories]
  );

  useEffect(() => {
    dispatch(fetchUserCategoriesForAdmin());
  }, [dispatch]);

  const handleFlag = (category: UserCategoryForAdmin) => {
    dispatch(openFlagDialog(category));
  };

  const handleConfirmFlag = () => {
    if (ui.flaggingCategory) {
      dispatch(flagCategory({ id: ui.flaggingCategory._id }));
    }
  };

  if (loading && userCategories.length === 0) {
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
        <Typography variant="h4" gutterBottom sx={{ fontWeight: 600 }}>
          User Categories (Moderation)
        </Typography>
        <Typography variant="body2" color="textSecondary">
          Review and flag user-created categories to maintain system quality.
        </Typography>
      </Box>

      {/* Summary Cards */}
      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2, mb: 3 }}>
        <Paper
          sx={{
            p: 2,
            flex: 1,
            display: "flex",
            alignItems: "center",
            gap: 2,
            transition: "transform 0.2s, box-shadow 0.2s",
            "&:hover": { transform: "translateY(-2px)", boxShadow: 2 },
          }}
        >
          <Avatar sx={{ bgcolor: "primary.light", width: 48, height: 48 }}>
            <Person />
          </Avatar>
          <Box>
            <Typography variant="body2" color="textSecondary">
              Total Categories
            </Typography>
            <Typography variant="h4" fontWeight="bold">
              {totalCategories}
            </Typography>
          </Box>
        </Paper>
        <Paper
          sx={{
            p: 2,
            flex: 1,
            display: "flex",
            alignItems: "center",
            gap: 2,
            transition: "transform 0.2s, box-shadow 0.2s",
            "&:hover": { transform: "translateY(-2px)", boxShadow: 2 },
          }}
        >
          <Avatar sx={{ bgcolor: "warning.light", width: 48, height: 48 }}>
            <Flag />
          </Avatar>
          <Box>
            <Typography variant="body2" color="textSecondary">
              Flagged
            </Typography>
            <Typography variant="h4" fontWeight="bold" color="warning.main">
              {flaggedCount}
            </Typography>
          </Box>
        </Paper>
      </Box>

      {error && (
        <Alert
          severity="error"
          sx={{ mb: 2 }}
          onClose={() => dispatch(clearAdminCategoryError())}
        >
          {error}
        </Alert>
      )}

      <Paper>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: "grey.50" }}>
                <TableCell>Category</TableCell>
                <TableCell>User</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Flagged</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {userCategories.map((cat, idx) => (
                <TableRow
                  key={cat._id}
                  sx={{
                    bgcolor: idx % 2 === 0 ? "inherit" : "grey.50",
                    "&:hover": { bgcolor: "action.hover" },
                  }}
                >
                  <TableCell>{cat.name}</TableCell>
                  <TableCell>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <Avatar sx={{ width: 32, height: 32, bgcolor: theme.palette.primary.light }}>
                        {cat.user?.name?.charAt(0).toUpperCase() || "?"}
                      </Avatar>
                      {cat.user?.name || "Unknown"}
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={cat.isActive ? "Active" : "Inactive"}
                      color={cat.isActive ? "success" : "default"}
                      size="small"
                      variant="outlined"
                    />
                  </TableCell>
                  <TableCell>
                    {cat.isFlagged ? (
                      <Chip
                        label="Flagged"
                        color="warning"
                        size="small"
                        icon={<Flag />}
                      />
                    ) : (
                      <Chip
                        label="Normal"
                        color="default"
                        size="small"
                        variant="outlined"
                        icon={<FlagOutlined />}
                      />
                    )}
                  </TableCell>
                  <TableCell align="right">
                    <Tooltip title={cat.isFlagged ? "Unflag" : "Flag"}>
                      <IconButton
                        color={cat.isFlagged ? "warning" : "default"}
                        onClick={() => handleFlag(cat)}
                      >
                        <Flag />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))}
              {userCategories.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} align="center">
                    No user categories found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Flag Dialog */}
      <Dialog
        open={ui.flagDialogOpen}
        onClose={() => dispatch(closeFlagDialog())}
        PaperProps={{ sx: { borderRadius: 2 } }}
      >
        <DialogTitle sx={{ pb: 1 }}>
          <Flag color="warning" sx={{ mr: 1, verticalAlign: "middle" }} />
          {ui.flaggingCategory?.isFlagged ? "Unflag Category" : "Flag Category"}
        </DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to{" "}
            {ui.flaggingCategory?.isFlagged ? "unflag" : "flag"} this category?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => dispatch(closeFlagDialog())}>Cancel</Button>
          <Button
            onClick={handleConfirmFlag}
            color="warning"
            variant="contained"
            startIcon={<Flag />}
          >
            {ui.flaggingCategory?.isFlagged ? "Unflag" : "Flag"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default UserCategories;