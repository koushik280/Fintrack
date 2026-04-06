import React, { useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../../store/store";
import {
  fetchAllContent,
  createContent,
  updateContent,
  deleteContent,
  clearError,
  openContentDialog,
  closeContentDialog,
  setContentFormData,
} from "../../store/adminSlice/adminContentSlice";
import type {
  ContentItem,
  ContentData,
  FeatureData,
  TestimonialData,
  FaqData,
} from "../../store/adminSlice/adminContentSlice";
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
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Tooltip,
  Alert,
  CircularProgress,
  Stack,
  Avatar,
} from "@mui/material";
import {
  Edit,
  Delete,
  Add,
  Visibility,
  VisibilityOff,
  Article,
} from "@mui/icons-material";

const ContentManagement: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { items, loading, error, ui } = useSelector(
    (state: RootState) => state.adminContent,
  );

  const totalItems = items.length;
  const activeItems = useMemo(
    () => items.filter((i) => i.isActive).length,
    [items],
  );

  useEffect(() => {
    dispatch(fetchAllContent());
  }, [dispatch]);

  const handleOpenCreate = () => {
    dispatch(openContentDialog());
  };

  const handleOpenEdit = (item: ContentItem) => {
    dispatch(openContentDialog(item));
  };

  // Helper to build complete data object based on type
  const buildCompleteData = (): ContentData => {
    const { type, data } = ui.formData;
    switch (type) {
      case "feature": {
        const d = data as Partial<FeatureData>;
        return {
          title: d.title || "",
          description: d.description || "",
        } as FeatureData;
      }
      case "testimonial": {
        const d = data as Partial<TestimonialData>;
        return {
          name: d.name || "",
          role: d.role || "",
          avatar: d.avatar || "",
          rating: d.rating || 5,
          text: d.text || "",
        } as TestimonialData;
      }
      case "faq": {
        const d = data as Partial<FaqData>;
        return {
          q: d.q || "",
          a: d.a || "",
        } as FaqData;
      }
      default:
        throw new Error("Invalid type");
    }
  };

  const handleSave = () => {
    const completeData = buildCompleteData();
    if (ui.editingItem) {
      dispatch(
        updateContent({
          id: ui.editingItem._id,
          data: completeData,
          order: ui.formData.order,
        }),
      );
    } else {
      dispatch(
        createContent({
          type: ui.formData.type,
          data: completeData,
          order: ui.formData.order,
        }),
      );
    }
    dispatch(closeContentDialog());
  };

  const handleDelete = (id: string) => {
    if (window.confirm("Delete this content item?")) {
      dispatch(deleteContent(id));
    }
  };

  const handleToggleActive = (id: string, currentActive: boolean) => {
    dispatch(updateContent({ id, isActive: !currentActive }));
  };

  const renderDataPreview = (item: ContentItem) => {
    if (item.type === "feature") {
      const data = item.data as FeatureData;
      return `${data.title}: ${data.description.substring(0, 50)}${data.description.length > 50 ? "..." : ""}`;
    } else if (item.type === "testimonial") {
      const data = item.data as TestimonialData;
      return `${data.name} - ${data.text.substring(0, 50)}...`;
    } else {
      const data = item.data as FaqData;
      return data.q;
    }
  };

  const getFullPreview = (item: ContentItem): string => {
    if (item.type === "feature") {
      const data = item.data as FeatureData;
      return `${data.title}: ${data.description}`;
    } else if (item.type === "testimonial") {
      const data = item.data as TestimonialData;
      return `${data.name} (${data.role}): ${data.text}`;
    } else {
      const data = item.data as FaqData;
      return `Q: ${data.q}\nA: ${data.a}`;
    }
  };

  if (loading && items.length === 0) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      {/* Header with subtitle and summary cards */}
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
            Landing Page Content
          </Typography>
          <Typography variant="body2" color="textSecondary">
            Manage features, testimonials, and FAQs for the landing page.
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={handleOpenCreate}
        >
          Add Content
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
            <Article />
          </Avatar>
          <Box>
            <Typography variant="body2" color="textSecondary">
              Total Items
            </Typography>
            <Typography variant="h4" fontWeight="bold">
              {totalItems}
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
            <Visibility />
          </Avatar>
          <Box>
            <Typography variant="body2" color="textSecondary">
              Active
            </Typography>
            <Typography variant="h4" fontWeight="bold" color="success.main">
              {activeItems}
            </Typography>
          </Box>
        </Paper>
      </Box>

      {error && (
        <Alert
          severity="error"
          sx={{ mb: 2 }}
          onClose={() => dispatch(clearError())}
        >
          {error}
        </Alert>
      )}

      <Paper>
        <TableContainer>
          <Table size="small" sx={{ minWidth: 650 }}>
            <TableHead>
              <TableRow sx={{ bgcolor: "grey.50" }}>
                <TableCell>Type</TableCell>
                <TableCell>Preview</TableCell>
                <TableCell align="center">Order</TableCell>
                <TableCell align="center">Active</TableCell>
                <TableCell align="center">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {items.map((item, idx) => (
                <TableRow
                  key={item._id}
                  hover
                  sx={{
                    bgcolor: idx % 2 === 0 ? "inherit" : "grey.50",
                    "&:hover": { bgcolor: "action.hover" },
                  }}
                >
                  <TableCell>
                    <Chip label={item.type} size="small" />
                  </TableCell>
                  <TableCell>
                    <Tooltip title={getFullPreview(item)} arrow>
                      <Typography
                        variant="body2"
                        sx={{
                          maxWidth: 300,
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {renderDataPreview(item)}
                      </Typography>
                    </Tooltip>
                  </TableCell>
                  <TableCell align="center">
                    <Chip label={item.order} size="small" variant="outlined" />
                  </TableCell>
                  <TableCell align="center">
                    <Tooltip title={item.isActive ? "Deactivate" : "Activate"}>
                      <IconButton
                        onClick={() =>
                          handleToggleActive(item._id, item.isActive)
                        }
                        size="small"
                        color={item.isActive ? "primary" : "default"}
                      >
                        {item.isActive ? <Visibility /> : <VisibilityOff />}
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                  <TableCell align="center">
                    <Tooltip title="Edit">
                      <IconButton
                        onClick={() => handleOpenEdit(item)}
                        size="small"
                      >
                        <Edit />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Delete">
                      <IconButton
                        onClick={() => handleDelete(item._id)}
                        size="small"
                      >
                        <Delete />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Dialog for adding/editing content (unchanged) */}
      <Dialog
        open={ui.openDialog}
        onClose={() => dispatch(closeContentDialog())}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          {ui.editingItem ? "Edit Content" : "Add Content"}
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              select
              label="Type"
              fullWidth
              value={ui.formData.type}
              onChange={(e) =>
                dispatch(
                  setContentFormData({
                    type: e.target.value as "feature" | "testimonial" | "faq",
                  }),
                )
              }
            >
              <MenuItem value="feature">Feature</MenuItem>
              <MenuItem value="testimonial">Testimonial</MenuItem>
              <MenuItem value="faq">FAQ</MenuItem>
            </TextField>

            {ui.formData.type === "feature" && (
              <>
                <TextField
                  label="Title"
                  fullWidth
                  value={(ui.formData.data as Partial<FeatureData>).title || ""}
                  onChange={(e) =>
                    dispatch(
                      setContentFormData({
                        data: { ...ui.formData.data, title: e.target.value },
                      }),
                    )
                  }
                />
                <TextField
                  label="Description"
                  fullWidth
                  multiline
                  rows={2}
                  value={
                    (ui.formData.data as Partial<FeatureData>).description || ""
                  }
                  onChange={(e) =>
                    dispatch(
                      setContentFormData({
                        data: {
                          ...ui.formData.data,
                          description: e.target.value,
                        },
                      }),
                    )
                  }
                />
              </>
            )}

            {ui.formData.type === "testimonial" && (
              <>
                <TextField
                  label="Name"
                  fullWidth
                  value={
                    (ui.formData.data as Partial<TestimonialData>).name || ""
                  }
                  onChange={(e) =>
                    dispatch(
                      setContentFormData({
                        data: { ...ui.formData.data, name: e.target.value },
                      }),
                    )
                  }
                />
                <TextField
                  label="Role"
                  fullWidth
                  value={
                    (ui.formData.data as Partial<TestimonialData>).role || ""
                  }
                  onChange={(e) =>
                    dispatch(
                      setContentFormData({
                        data: { ...ui.formData.data, role: e.target.value },
                      }),
                    )
                  }
                />
                <TextField
                  label="Avatar URL"
                  fullWidth
                  value={
                    (ui.formData.data as Partial<TestimonialData>).avatar || ""
                  }
                  onChange={(e) =>
                    dispatch(
                      setContentFormData({
                        data: { ...ui.formData.data, avatar: e.target.value },
                      }),
                    )
                  }
                />
                <TextField
                  label="Rating (1-5)"
                  type="number"
                  fullWidth
                  value={
                    (ui.formData.data as Partial<TestimonialData>).rating || 5
                  }
                  onChange={(e) =>
                    dispatch(
                      setContentFormData({
                        data: {
                          ...ui.formData.data,
                          rating: parseInt(e.target.value),
                        },
                      }),
                    )
                  }
                  inputProps={{ min: 1, max: 5, step: 1 }}
                />
                <TextField
                  label="Text"
                  fullWidth
                  multiline
                  rows={3}
                  value={
                    (ui.formData.data as Partial<TestimonialData>).text || ""
                  }
                  onChange={(e) =>
                    dispatch(
                      setContentFormData({
                        data: { ...ui.formData.data, text: e.target.value },
                      }),
                    )
                  }
                />
              </>
            )}

            {ui.formData.type === "faq" && (
              <>
                <TextField
                  label="Question"
                  fullWidth
                  value={(ui.formData.data as Partial<FaqData>).q || ""}
                  onChange={(e) =>
                    dispatch(
                      setContentFormData({
                        data: { ...ui.formData.data, q: e.target.value },
                      }),
                    )
                  }
                />
                <TextField
                  label="Answer"
                  fullWidth
                  multiline
                  rows={3}
                  value={(ui.formData.data as Partial<FaqData>).a || ""}
                  onChange={(e) =>
                    dispatch(
                      setContentFormData({
                        data: { ...ui.formData.data, a: e.target.value },
                      }),
                    )
                  }
                />
              </>
            )}

            <TextField
              label="Order (0 = first)"
              type="number"
              fullWidth
              value={ui.formData.order}
              onChange={(e) =>
                dispatch(
                  setContentFormData({ order: parseInt(e.target.value) }),
                )
              }
              inputProps={{ min: 0 }}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => dispatch(closeContentDialog())}>Cancel</Button>
          <Button onClick={handleSave} variant="contained">
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ContentManagement;
