import React, { useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import {
  Box,
  Typography,
  Paper,
  TextField,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  Chip,
  IconButton,
  Fab,
  Tooltip,
} from "@mui/material";
import {
  Delete,
  Add,
  Edit,
  Security,
  HelpOutline,
  Person,
  Email,
} from "@mui/icons-material";
import type { AppDispatch, RootState } from "../store/store";
import { updateUser, clearError } from "../store/slices/authSlice";
import {
  fetchUserCategories,
  createUserCategory,
  updateUserCategory,
  deleteUserCategory,
  openCategoryDialog,
  closeCategoryDialog,
  setNewCategoryName,
} from "../store/slices/userCategorySlice";

const profileSchema = yup.object({
  name: yup.string().required("Name is required"),
  email: yup.string().email("Invalid email").required("Email is required"),
  bio: yup.string().default(""),
});

type ProfileFormData = yup.InferType<typeof profileSchema>;

const Settings: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { user, error: authError } = useSelector(
    (state: RootState) => state.auth,
  );
  const {
    categories,
    loading: catLoading,
    error: catError,
    ui,
  } = useSelector((state: RootState) => state.userCategories);

  const [profileDialogOpen, setProfileDialogOpen] = React.useState(false);

  const userCategories = useMemo(
    () => categories.filter((cat) => cat.type === "user"),
    [categories],
  );

  const systemCategories = useMemo(
    () => categories.filter((cat) => cat.type === "system"),
    [categories],
  );

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProfileFormData>({
    resolver: yupResolver(profileSchema),
    defaultValues: {
      name: user?.name || "",
      email: user?.email || "",
      bio: user?.bio ?? "",
    },
  });

  useEffect(() => {
    if (user) reset({ name: user.name, email: user.email });
  }, [user, reset]);

  useEffect(() => {
    dispatch(fetchUserCategories());
  }, [dispatch]);

  const onSubmitProfile = async (data: ProfileFormData) => {
    await dispatch(updateUser(data));
    setProfileDialogOpen(false);
  };

  const handleAddCategory = () => {
    if (!ui.newCategoryName.trim()) return;
    if (ui.editingCategory) {
      dispatch(
        updateUserCategory({
          id: ui.editingCategory._id,
          name: ui.newCategoryName.trim(),
        }),
      );
    } else {
      dispatch(createUserCategory({ name: ui.newCategoryName.trim() }));
    }
  };

  const handleEditCategory = (cat: { _id: string; name: string }) => {
    dispatch(openCategoryDialog(cat));
  };

  const handleDeleteCategory = (id: string) => {
    if (
      window.confirm(
        "Delete this category? It will be removed from your account.",
      )
    ) {
      dispatch(deleteUserCategory(id));
    }
  };

  const error = authError || catError;

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Settings
      </Typography>
      <Typography variant="body2" color="textSecondary" sx={{ mb: 3 }}>
        Tailor your financial dashboard to match your editorial preferences and
        security needs.
      </Typography>

      {error && (
        <Alert
          severity="error"
          sx={{ mb: 2 }}
          onClose={() => dispatch(clearError())}
        >
          {error}
        </Alert>
      )}

      {/* Personal Details Card */}
      <Paper sx={{ p: 3, mb: 4 }}>
        <Typography variant="h6" gutterBottom>
          Personal Details
        </Typography>
        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2, mt: 1 }}>
          <Box sx={{ flex: "1 1 45%", minWidth: 200 }}>
            <TextField
              fullWidth
              label="Full Name"
              value={user?.name || ""}
              disabled
              variant="outlined"
              InputProps={{
                startAdornment: (
                  <Person sx={{ mr: 1, color: "text.secondary" }} />
                ),
              }}
            />
          </Box>
          <Box sx={{ flex: "1 1 45%", minWidth: 200 }}>
            <TextField
              fullWidth
              label="Email Address"
              value={user?.email || ""}
              disabled
              variant="outlined"
              InputProps={{
                startAdornment: (
                  <Email sx={{ mr: 1, color: "text.secondary" }} />
                ),
              }}
            />
          </Box>
          <TextField
            fullWidth
            label="Bio"
            value={user?.bio || ""}
            disabled
            multiline
            rows={2}
            variant="outlined"
          />
        </Box>

        {/* Edit Profile Button */}
        <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 2 }}>
          <Button
            variant="outlined"
            size="small"
            onClick={() => setProfileDialogOpen(true)}
          >
            Edit Profile
          </Button>
        </Box>

        {/* Insight Message */}
        <Box
          sx={{
            mt: 3,
            p: 2,
            bgcolor: "grey.50",
            borderRadius: 2,
            borderLeft: 4,
            borderColor: "primary.main",
          }}
        >
          <Typography variant="body2" color="textSecondary">
            💡 Keeping your profile updated helps us personalize your financial
            forecasts.
          </Typography>
        </Box>
      </Paper>

      {/* Spending Categories Section */}
      <Paper sx={{ p: 3, mb: 4 }}>
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            mb: 2,
          }}
        >
          <Typography variant="h6">Spending Categories</Typography>
          <Button
            variant="outlined"
            size="small"
            startIcon={<Add />}
            onClick={() => dispatch(openCategoryDialog({}))}
          >
            Add Custom Category
          </Button>
        </Box>

        {/* User Custom Categories */}
        <Typography
          variant="subtitle2"
          color="textSecondary"
          sx={{ mt: 2, mb: 1 }}
        >
          Your Custom Categories
        </Typography>
        {userCategories.length === 0 && !catLoading && (
          <Typography color="textSecondary" sx={{ mb: 2 }}>
            No custom categories yet. Create one to use in transactions.
          </Typography>
        )}
        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2, mb: 3 }}>
          {userCategories.map((cat) => (
            <Paper
              key={cat._id}
              variant="outlined"
              sx={{
                p: 1.5,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flex: "1 1 auto",
                minWidth: 200,
              }}
            >
              <Typography variant="body2">{cat.name}</Typography>
              <Box>
                <IconButton
                  size="small"
                  onClick={() => handleEditCategory(cat)}
                >
                  <Edit fontSize="small" />
                </IconButton>
                <IconButton
                  size="small"
                  onClick={() => handleDeleteCategory(cat._id)}
                >
                  <Delete fontSize="small" />
                </IconButton>
              </Box>
            </Paper>
          ))}
        </Box>

        {/* System Categories (read‑only) */}
        <Typography variant="subtitle2" color="textSecondary" sx={{ mb: 1 }}>
          System Categories (read‑only)
        </Typography>
        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2 }}>
          {systemCategories.map((cat) => (
            <Paper
              key={cat._id}
              variant="outlined"
              sx={{
                p: 1.5,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flex: "1 1 auto",
                minWidth: 200,
                bgcolor: "grey.50",
              }}
            >
              <Typography variant="body2">{cat.name}</Typography>
              <Chip label="system" size="small" variant="outlined" />
            </Paper>
          ))}
          {systemCategories.length === 0 && (
            <Typography color="textSecondary">
              No system categories available.
            </Typography>
          )}
        </Box>
      </Paper>

      {/* Security Integrity Section (static) */}
      <Paper sx={{ p: 3, mb: 4 }}>
        <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
          <Security sx={{ mr: 1, color: "primary.main" }} />
          <Typography variant="h6">Security Integrity</Typography>
        </Box>
        <Typography variant="body2" color="textSecondary" paragraph>
          Your data is secured with institutional-grade 256-bit encryption.
          Multi-factor authentication is active on this account.
        </Typography>
        <Box sx={{ display: "flex", gap: 2 }}>
          <Button variant="outlined" size="small">
            Manage Credentials
          </Button>
          <Button variant="outlined" size="small">
            Security Log
          </Button>
        </Box>
      </Paper>

      {/* Profile Edit Dialog */}
      <Dialog
        open={profileDialogOpen}
        onClose={() => setProfileDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Edit Profile</DialogTitle>
        <DialogContent>
          <Controller
            name="name"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                fullWidth
                label="Name"
                margin="normal"
                error={!!errors.name}
                helperText={errors.name?.message}
              />
            )}
          />
          <Controller
            name="email"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                fullWidth
                label="Email"
                margin="normal"
                error={!!errors.email}
                helperText={errors.email?.message}
              />
            )}
          />
          <Controller
            name="bio"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                fullWidth
                label="Bio"
                multiline
                rows={2}
                margin="normal"
              />
            )}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setProfileDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleSubmit(onSubmitProfile)} variant="contained">
            Save
          </Button>
        </DialogActions>
      </Dialog>

      {/* Add/Edit Category Dialog */}
      <Dialog
        open={ui.openDialog}
        onClose={() => dispatch(closeCategoryDialog())}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          {ui.editingCategory ? "Edit Category" : "Add Custom Category"}
        </DialogTitle>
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
          <Button onClick={() => dispatch(closeCategoryDialog())}>
            Cancel
          </Button>
          <Button onClick={handleAddCategory} variant="contained">
            {ui.editingCategory ? "Save" : "Add"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Floating Help Button */}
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

export default Settings;
