import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { yupResolver } from "@hookform/resolvers/yup";
import type { AppDispatch, RootState } from "../store/store";
import { Controller, useForm } from "react-hook-form";
import type { Card } from "../types/interfaces/inteface";
import { cardSchema, type CardFormData } from "../validation/cardSchema";
import {
  clearCardError,
  createCard,
  deleteCard,
  fetchCards,
  updateCard,
  openCardDialog,
  closeCardDialog,
} from "../store/slices/cardSlice";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Fab,
  IconButton,
  MenuItem,
  Paper,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import { Add, Delete, Edit, HelpOutline } from "@mui/icons-material";

// Helper: format currency
const formatCurrency = (value: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
    value,
  );

// Helper to generate a masked card number (16 digits, last 4 real)
const getMaskedNumber = (lastFour: string) => {
  return `•••• •••• •••• ${lastFour}`;
};

// Helper to get card gradient based on type (more subtle)
const getCardGradient = (type: string) => {
  switch (type) {
    case "Visa":
      return "linear-gradient(135deg, #1a2a6c, #16234e)";
    case "Mastercard":
      return "linear-gradient(135deg, #eb3349, #b81c2e)";
    case "Amex":
      return "linear-gradient(135deg, #1e3c72, #0f2b4f)";
    default:
      return "linear-gradient(135deg, #0F4C5F, #0a3e4d)";
  }
};

// Chip SVG component (simulates a credit card chip)
const ChipIcon = () => (
  <svg
    width="45"
    height="35"
    viewBox="0 0 45 35"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <rect
      x="2"
      y="2"
      width="41"
      height="31"
      rx="4"
      fill="#C0A040"
      stroke="#F5E7B2"
      strokeWidth="1.5"
    />
    <path
      d="M10 10 L35 10 M10 15 L35 15 M10 20 L35 20 M10 25 L35 25"
      stroke="#F5E7B2"
      strokeWidth="1"
    />
    <rect x="5" y="5" width="5" height="5" fill="#F5E7B2" />
    <rect x="35" y="25" width="3" height="3" fill="#F5E7B2" />
  </svg>
);

const Cards: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const { cards, loading, error, ui } = useSelector(
    (state: RootState) => state.card,
  );
  const { user } = useSelector((state: RootState) => state.auth);

  const { openDialog: isDialogOpen, editingCard } = ui;

  // Subscription logic
  const isPro = user?.subscription?.plan === "pro";
  const maxFreeCards = 2;
  const canAddCard = isPro || cards.length < maxFreeCards;

  // Total balance across all cards
  const totalBalance = cards.reduce((sum, card) => sum + card.balance, 0);

  // Form setup (unchanged)
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CardFormData>({
    resolver: yupResolver(cardSchema),
    defaultValues: {
      nickname: "",
      lastFour: "",
      bank: "",
      type: "Visa",
      balance: 0,
    },
  });

  useEffect(() => {
    dispatch(fetchCards());
  }, [dispatch]);

  useEffect(() => {
    if (editingCard) {
      reset({
        nickname: editingCard.nickname,
        lastFour: editingCard.lastFour,
        bank: editingCard.bank,
        type: editingCard.type,
        balance: editingCard.balance,
      });
    } else {
      reset({
        nickname: "",
        lastFour: "",
        bank: "",
        type: "Visa",
        balance: 0,
      });
    }
  }, [editingCard, reset]);

  const handleOpenDialog = (card?: Card) => {
    dispatch(openCardDialog(card));
  };

  const handleCloseDialog = () => {
    dispatch(closeCardDialog());
    dispatch(clearCardError());
    reset({
      nickname: "",
      lastFour: "",
      bank: "",
      type: "Visa",
      balance: 0,
    });
  };

  const onSubmit = async (data: CardFormData) => {
    if (editingCard) {
      await dispatch(updateCard({ _id: editingCard._id, data }));
    } else {
      await dispatch(createCard(data));
      await dispatch(fetchCards());
    }

    reset({
      nickname: "",
      lastFour: "",
      bank: "",
      type: "Visa",
      balance: 0,
    });
    handleCloseDialog();
  };

  const handleDelete = async (_id: string) => {
    if (window.confirm("Are you sure you want to delete this card?")) {
      await dispatch(deleteCard(_id));
    }
  };

  if (loading && cards.length === 0) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      {/* Header (unchanged) */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="subtitle1" color="textSecondary" gutterBottom>
          Financial Assets
        </Typography>
        <Typography variant="h4" gutterBottom>
          Card Management
        </Typography>
        <Typography variant="body2" color="textSecondary">
          Curate your spending power. View, manage, and secure your physical and
          digital cards in one centralized, high-fidelity environment.
        </Typography>
      </Box>

      {/* Error and upgrade alerts (unchanged) */}
      {error && (
        <Alert
          severity="error"
          sx={{ mb: 2 }}
          onClose={() => dispatch(clearCardError())}
        >
          {error}
        </Alert>
      )}
      {!isPro && cards.length >= maxFreeCards && (
        <Alert severity="info" sx={{ mb: 2 }}>
          You've reached the limit of {maxFreeCards} cards on the Free plan.{" "}
          <Button
            color="inherit"
            size="small"
            onClick={() => navigate("/pricing")}
          >
            Upgrade to Pro
          </Button>{" "}
          for unlimited cards.
        </Alert>
      )}

      {/* Add Card Button (unchanged) */}
      <Box sx={{ display: "flex", justifyContent: "flex-end", mb: 3 }}>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => handleOpenDialog()}
          disabled={!canAddCard}
        >
          Add Card
        </Button>
      </Box>

      {/* Cards Grid – enhanced with realistic card style, no expiry date */}
      {cards.length === 0 && !loading ? (
        <Paper sx={{ p: 4, textAlign: "center" }}>
          <Typography color="textSecondary">
            No cards yet. Click "Add Card" to create one.
          </Typography>
        </Paper>
      ) : (
        <Box
          sx={{
            display: "flex",
            flexWrap: "wrap",
            gap: 3,
            mb: 4,
          }}
        >
          {cards.map((card) => (
            <Box
              key={card._id}
              sx={{
                flex: {
                  xs: "1 1 100%",
                  sm: "1 1 calc(50% - 12px)",
                  md: "1 1 calc(33.333% - 16px)",
                },
                maxWidth: {
                  xs: "100%",
                  sm: "calc(50% - 12px)",
                  md: "calc(33.333% - 16px)",
                },
              }}
            >
              <Paper
                sx={{
                  position: "relative",
                  background: getCardGradient(card.type),
                  color: "white",
                  borderRadius: 4,
                  aspectRatio: "1.6 / 1",
                  transition: "transform 0.2s, box-shadow 0.2s",
                  "&:hover": { transform: "translateY(-4px)", boxShadow: 6 },
                  overflow: "hidden",
                }}
              >
                {/* Background pattern (subtle noise) */}
                <Box
                  sx={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    backgroundImage: `radial-gradient(circle at 30% 40%, rgba(255,255,255,0.1) 2%, transparent 2.5%)`,
                    backgroundSize: "30px 30px",
                    pointerEvents: "none",
                  }}
                />
                {/* Main card content */}
                <Box
                  sx={{
                    p: 2,
                    display: "flex",
                    flexDirection: "column",
                    height: "100%",
                  }}
                >
                  {/* Top row: bank name + actions */}
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                    }}
                  >
                    <Typography
                      variant="body2"
                      sx={{ opacity: 0.8, fontWeight: "medium" }}
                    >
                      {card.bank}
                    </Typography>
                    <Box>
                      <IconButton
                        size="small"
                        onClick={() => handleOpenDialog(card)}
                        sx={{ color: "white" }}
                      >
                        <Edit fontSize="small" />
                      </IconButton>
                      <IconButton
                        size="small"
                        onClick={() => handleDelete(card._id)}
                        sx={{ color: "white" }}
                      >
                        <Delete fontSize="small" />
                      </IconButton>
                    </Box>
                  </Box>

                  {/* Chip and contactless (optional) */}
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      mt: 1,
                    }}
                  >
                    <Box component="span" sx={{ width: 45, height: 35 }}>
                      <ChipIcon />
                    </Box>
                    <Typography
                      variant="caption"
                      sx={{ opacity: 0.6, letterSpacing: 1 }}
                    >
                      CONTACTLESS
                    </Typography>
                  </Box>

                  {/* Card number (masked) */}
                  <Typography
                    variant="body2"
                    sx={{
                      mt: 2,
                      fontFamily: "monospace",
                      letterSpacing: 2,
                      fontSize: { xs: "0.7rem", sm: "0.8rem" },
                    }}
                  >
                    {getMaskedNumber(card.lastFour)}
                  </Typography>

                  {/* Cardholder name (user or nickname) */}
                  <Box sx={{ mt: "auto", pt: 2 }}>
                    <Typography
                      variant="caption"
                      sx={{ opacity: 0.6, display: "block" }}
                    >
                      CARDHOLDER
                    </Typography>
                    <Typography
                      variant="body2"
                      sx={{
                        fontWeight: "medium",
                        maxWidth: "80%",
                        textOverflow: "ellipsis",
                        overflow: "hidden",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {user?.name?.toUpperCase() || card.nickname.toUpperCase()}
                    </Typography>
                  </Box>

                  {/* Balance at bottom right */}
                  <Typography
                    variant="body1"
                    sx={{
                      position: "absolute",
                      bottom: 12,
                      right: 12,
                      fontWeight: "bold",
                      fontSize: "1rem",
                      textShadow: "0 1px 2px rgba(0,0,0,0.2)",
                    }}
                  >
                    {formatCurrency(card.balance)}
                  </Typography>
                </Box>
              </Paper>
            </Box>
          ))}
        </Box>
      )}

      {/* Consolidated Power Summary (unchanged) */}
      {cards.length > 0 && (
        <Paper sx={{ p: 3, mt: 2, textAlign: "center", bgcolor: "grey.50" }}>
          <Typography variant="subtitle2" color="textSecondary" gutterBottom>
            CONSOLIDATED POWER
          </Typography>
          <Typography variant="h4" fontWeight="bold">
            {formatCurrency(totalBalance)}
          </Typography>
          <Typography variant="caption" color="textSecondary">
            Total available liquidity across {cards.length} active cards.
          </Typography>
          <Box sx={{ mt: 2 }}>
            <Button variant="outlined" size="small">
              Generate Report
            </Button>
          </Box>
        </Paper>
      )}

      {/* Add/Edit Dialog (unchanged) */}
      <Dialog
        open={isDialogOpen}
        onClose={handleCloseDialog}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>{editingCard ? "Edit Card" : "Add New Card"}</DialogTitle>
        <DialogContent>
          <Box
            component="form"
            onSubmit={handleSubmit(onSubmit)}
            sx={{ mt: 1 }}
          >
            <Controller
              name="nickname"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  margin="dense"
                  label="Nickname"
                  fullWidth
                  error={!!errors.nickname}
                  helperText={errors.nickname?.message}
                />
              )}
            />
            <Controller
              name="lastFour"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  margin="dense"
                  label="Last 4 Digits"
                  fullWidth
                  error={!!errors.lastFour}
                  helperText={errors.lastFour?.message}
                  inputProps={{ maxLength: 4 }}
                />
              )}
            />
            <Controller
              name="bank"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  margin="dense"
                  label="Bank Name"
                  fullWidth
                  error={!!errors.bank}
                  helperText={errors.bank?.message}
                />
              )}
            />
            <Controller
              name="type"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  select
                  margin="dense"
                  label="Card Type"
                  fullWidth
                  error={!!errors.type}
                  helperText={errors.type?.message}
                >
                  <MenuItem value="Visa">Visa</MenuItem>
                  <MenuItem value="Mastercard">Mastercard</MenuItem>
                  <MenuItem value="Amex">American Express</MenuItem>
                  <MenuItem value="Discover">Discover</MenuItem>
                </TextField>
              )}
            />
            <Controller
              name="balance"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  margin="dense"
                  label="Current Balance"
                  type="number"
                  fullWidth
                  error={!!errors.balance}
                  helperText={errors.balance?.message}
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

      {/* Floating Help Button (unchanged) */}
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

export default Cards;
