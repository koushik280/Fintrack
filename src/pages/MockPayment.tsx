import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  Box,
  Button,
  Typography,
  Paper,
  Alert,
  CircularProgress,
} from "@mui/material";
import type { AppDispatch, RootState } from "../store/store";
import { verifyPayment } from "../store/slices/paymentSlice";
import { fetchCurrentUser } from "../store/slices/authSlice";
import {
  setProcessing,
  setMessage,
  reset,
} from "../store/slices/mockPaymentUiSlice";

const MockPayment: React.FC = () => {
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get("sessionId");
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const { processing, message } = useSelector(
    (state: RootState) => state.mockPaymentUi,
  );

  // Clear UI state on unmount
  useEffect(() => {
    return () => {
      dispatch(reset());
    };
  }, [dispatch]);

  const handlePayment = async (success: boolean) => {
    if (!sessionId) {
      dispatch(setMessage("Invalid payment session"));
      return;
    }
    dispatch(setProcessing(true));
    dispatch(setMessage(null));
    try {
      const result = await dispatch(verifyPayment({ sessionId, success }));
      if (verifyPayment.fulfilled.match(result)) {
        const msg = success
          ? "Payment successful! Upgrading..."
          : "Payment cancelled.";
        dispatch(setMessage(msg));
        if (success) {
          await dispatch(fetchCurrentUser());
          setTimeout(() => {
            navigate("/dashboard");
          }, 2000);
        }
      } else {
        dispatch(
          setMessage((result.payload as string) || "Verification failed"),
        );
      }
    } catch (error) {
      console.error("Error verifying payment:", error);
      dispatch(setMessage("An error occurred"));
    } finally {
      dispatch(setProcessing(false));
    }
  };

  if (!sessionId) {
    return <Alert severity="error">No payment session ID provided.</Alert>;
  }

  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        minHeight: "100vh",
        bgcolor: "background.default",
      }}
    >
      <Paper sx={{ p: 4, maxWidth: 500, textAlign: "center" }}>
        <Typography variant="h5" gutterBottom>
          Mock Payment
        </Typography>
        <Typography variant="body2" color="textSecondary" paragraph>
          This is a simulated payment page. Click "Pay Now" to simulate a
          successful payment, or "Fail Payment" to simulate a failed
          transaction.
        </Typography>
        {message && (
          <Alert
            severity={message.includes("successful") ? "success" : "error"}
            sx={{ mb: 2 }}
          >
            {message}
          </Alert>
        )}
        <Box sx={{ display: "flex", gap: 2, justifyContent: "center" }}>
          <Button
            variant="contained"
            color="success"
            onClick={() => handlePayment(true)}
            disabled={processing}
          >
            {processing ? <CircularProgress size={24} /> : "Pay Now"}
          </Button>
          <Button
            variant="outlined"
            color="error"
            onClick={() => handlePayment(false)}
            disabled={processing}
          >
            Fail Payment
          </Button>
        </Box>
        <Typography variant="caption" sx={{ mt: 2, display: "block" }}>
          After successful payment, your subscription will be upgraded to Pro.
        </Typography>
      </Paper>
    </Box>
  );
};

export default MockPayment;
