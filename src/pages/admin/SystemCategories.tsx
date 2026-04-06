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
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  CircularProgress,
  Alert,
  Chip,
  Tooltip,
  Avatar,
  Pagination,
  Stack,
  InputAdornment,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from "@mui/material";
import {
  Edit,
  Delete,
  Add,
  Category as CategoryIcon,
  Search as SearchIcon,
} from "@mui/icons-material";
import type { AppDispatch, RootState } from "../../store/store";
import {
  fetchSystemCategories,
  createSystemCategory,
  updateSystemCategory,
  deleteSystemCategory,
  clearAdminCategoryError,
  openEditCategoryDialog,
  closeEditCategoryDialog,
  setEditCategoryName,
  openCreateCategoryDialog,
  closeCreateCategoryDialog,
  setNewCategoryName,
  setSystemCategoryFilters,
  setSystemCategoryPage,
} from "../../store/adminSlice/adminCategorySlice";
import type { SystemCategory } from "../../types/admin/systemcategoryInterface";

const SystemCategories: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { systemCategories, loading, error, pagination, filters, ui } =
    useSelector((state: RootState) => state.adminCategory);

  useEffect(() => {
    dispatch(
      fetchSystemCategories({
        page: pagination.page,
        limit: pagination.limit,
        ...filters,
      }),
    );
  }, [dispatch, pagination.page, pagination.limit, filters]);

  const totalActive = useMemo(
    () => systemCategories.filter((cat) => cat.isActive).length,
    [systemCategories],
  );
  const totalInactive = systemCategories.length - totalActive;

  const handleFilterChange = <K extends keyof typeof filters>(
    key: K,
    value: (typeof filters)[K],
  ) => {
    dispatch(setSystemCategoryFilters({ [key]: value }));
  };

  const handlePageChange = (_: React.ChangeEvent<unknown>, page: number) => {
    dispatch(setSystemCategoryPage(page));
  };

  const handleCreate = async () => {
    if (!ui.newCategoryName.trim()) return;
    await dispatch(createSystemCategory({ name: ui.newCategoryName.trim() }));
    dispatch(closeCreateCategoryDialog());

    //refetch current page to update the list
    dispatch(
      fetchSystemCategories({
        page: pagination.page,
        limit: pagination.limit,
        ...filters,
      }),
    );
  };

  const handleEdit = (category: SystemCategory) => {
    dispatch(openEditCategoryDialog(category));
  };

  const handleUpdate = async () => {
    if (ui.editingCategory) {
      await dispatch(
        updateSystemCategory({
          id: ui.editingCategory._id,
          name: ui.editCategoryName,
        }),
      );
      dispatch(closeEditCategoryDialog());

      dispatch(
        fetchSystemCategories({
          page: pagination.page,
          limit: pagination.limit,
          ...filters,
        }),
      );
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm("Delete this category? It will be soft-deactivated.")) {
      await dispatch(deleteSystemCategory(id));
      dispatch(
        fetchSystemCategories({
          page: pagination.page,
          limit: pagination.limit,
          ...filters,
        }),
      );
    }
  };

  const handleStatusChange = (value: string) => {
    let newIsActive: boolean | undefined;
    if (value === "active") newIsActive = true;
    else if (value === "inactive") newIsActive = false;
    else newIsActive = undefined;
    handleFilterChange("isActive", newIsActive);
  };

  if (loading && systemCategories.length === 0) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          mb: 3,
          flexWrap: "wrap",
          gap: 2,
        }}
      >
        <Box>
          <Typography variant="h4" gutterBottom sx={{ fontWeight: 600 }}>
            System Categories
          </Typography>
          <Typography variant="body2" color="textSecondary">
            Manage default categories available to all users.
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => dispatch(openCreateCategoryDialog())}
        >
          Add Category
        </Button>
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
            <CategoryIcon />
          </Avatar>
          <Box>
            <Typography variant="body2" color="textSecondary">
              Total Categories
            </Typography>
            <Typography variant="h4" fontWeight="bold">
              {systemCategories.length}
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
          <Avatar sx={{ bgcolor: "success.light", width: 48, height: 48 }}>
            <Chip label="✓" size="small" sx={{ fontSize: 24 }} />
          </Avatar>
          <Box>
            <Typography variant="body2" color="textSecondary">
              Active
            </Typography>
            <Typography variant="h4" fontWeight="bold" color="success.main">
              {totalActive}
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
          <Avatar sx={{ bgcolor: "grey.400", width: 48, height: 48 }}>
            <Chip label="✗" size="small" sx={{ fontSize: 24 }} />
          </Avatar>
          <Box>
            <Typography variant="body2" color="textSecondary">
              Inactive
            </Typography>
            <Typography variant="h4" fontWeight="bold" color="text.secondary">
              {totalInactive}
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

      {/* Search, sort & filter bar */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Box
          sx={{
            display: "flex",
            flexWrap: "wrap",
            gap: 2,
            alignItems: "center",
          }}
        >
          <TextField
            size="small"
            label="Search"
            value={filters.search}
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
              <MenuItem value="name">Name</MenuItem>
              <MenuItem value="createdAt">Created date</MenuItem>
            </Select>
          </FormControl>

          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>Order</InputLabel>
            <Select
              value={filters.sortOrder}
              label="Order"
              onChange={(e) => handleFilterChange("sortOrder", e.target.value)}
            >
              <MenuItem value="asc">Ascending</MenuItem>
              <MenuItem value="desc">Descending</MenuItem>
            </Select>
          </FormControl>
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>Status</InputLabel>
            <Select
              value={
                filters.isActive === undefined
                  ? ""
                  : filters.isActive
                    ? "active"
                    : "inactive"
              }
              onChange={(e) => handleStatusChange(e.target.value)}
              label="Status"
            >
              <MenuItem value="">All</MenuItem>
              <MenuItem value="active">Active</MenuItem>
              <MenuItem value="inactive">Inactive</MenuItem>
            </Select>
          </FormControl> 
          <Button
            variant="outlined"
            onClick={() => {
              dispatch(
                setSystemCategoryFilters({
                  search: "",
                  sortBy: "name",
                  sortOrder: "asc",
                  isActive: undefined,
                }),
              );
            }}
          >
            Clear Filters
          </Button>
        </Box>
      </Paper>
      <Paper>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: "grey.50" }}>
                <TableCell>Name</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Created</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {systemCategories.map((cat, idx) => (
                <TableRow
                  key={cat._id}
                  sx={{
                    bgcolor: idx % 2 === 0 ? "inherit" : "grey.50",
                    "&:hover": { bgcolor: "action.hover" },
                  }}
                >
                  <TableCell>{cat.name}</TableCell>
                  <TableCell>
                    <Chip
                      label={cat.isActive ? "Active" : "Inactive"}
                      color={cat.isActive ? "success" : "default"}
                      size="small"
                      icon={
                        cat.isActive ? undefined : (
                          <Chip label="✗" size="small" />
                        )
                      }
                    />
                  </TableCell>
                  <TableCell>
                    {new Date(cat.createdAt).toLocaleDateString(undefined, {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </TableCell>
                  <TableCell align="right">
                    <Tooltip title="Edit">
                      <IconButton onClick={() => handleEdit(cat)}>
                        <Edit />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Deactivate">
                      <IconButton onClick={() => handleDelete(cat._id)}>
                        <Delete />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))}
              {systemCategories.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} align="center">
                    No system categories found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>

        {pagination.pages > 1 && (
          <Stack spacing={2} alignItems="center" sx={{ mt: 2, pb: 2 }}>
            <Pagination
              count={pagination.pages}
              page={pagination.page}
              onChange={handlePageChange}
              color="primary"
            />
          </Stack>
        )}
      </Paper>

      {/* Create Dialog */}
      <Dialog
        open={ui.createCategoryDialogOpen}
        onClose={() => dispatch(closeCreateCategoryDialog())}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Add System Category</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Category Name"
            fullWidth
            value={ui.newCategoryName}
            onChange={(e) => dispatch(setNewCategoryName(e.target.value))}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => dispatch(closeCreateCategoryDialog())}>
            Cancel
          </Button>
          <Button onClick={handleCreate} variant="contained">
            Create
          </Button>
        </DialogActions>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog
        open={ui.editCategoryDialogOpen}
        onClose={() => dispatch(closeEditCategoryDialog())}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Edit Category</DialogTitle>
        <DialogContent>
          <TextField
            margin="dense"
            label="Category Name"
            fullWidth
            value={ui.editCategoryName}
            onChange={(e) => dispatch(setEditCategoryName(e.target.value))}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => dispatch(closeEditCategoryDialog())}>
            Cancel
          </Button>
          <Button onClick={handleUpdate} variant="contained">
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default SystemCategories;
