import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  Container,
  Typography,
  Box,
  Paper,
  Button,
  Alert,
  CircularProgress,
} from "@mui/material";
import type { AppDispatch, RootState } from "../store/store";
import {
  createcheckOutSession,
  clearPaymentError,
} from "../store/slices/paymentSlice";

import AppHeader from "../components/AppHeader";

const Pricing: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const { loading, error } = useSelector((state: RootState) => state.payment);
  const { user } = useSelector((state: RootState) => state.auth);

  const handleUpgrade = async () => {
    if (!user) {
      // Redirect to login and remember where to return
      navigate("/login", { state: { from: { pathname: "/pricing" },upgrade: true ,plan: "pro" } });
      return;
    }
    const result = await dispatch(createcheckOutSession({ plan: "pro" }));
    if (createcheckOutSession.fulfilled.match(result)) {
      const { mockPaymentUrl } = result.payload;
      window.location.href = mockPaymentUrl;
    }
  };

  //Wait for auth initialization before showing content
  // if (!isInitialized) {
  //   return (
  //     <Box
  //       sx={{
  //         display: "flex",
  //         justifyContent: "center",
  //         alignItems: "center",
  //         height: "100vh",
  //       }}
  //     >
  //       <CircularProgress />
  //     </Box>
  //   );
  // }

  const isPro = user?.subscription?.plan === "pro";

  return (
    <Box>
      <AppHeader />
      <Container maxWidth="lg">
        <Box sx={{ py: 8 }}>
          <Typography variant="h3" align="center" gutterBottom>
            Choose Your Plan
          </Typography>
          <Typography
            variant="h6"
            align="center"
            color="textSecondary"
            paragraph
          >
            Simple, transparent pricing. Upgrade anytime.
          </Typography>

          {error && (
            <Alert
              severity="error"
              sx={{ mb: 2 }}
              onClose={() => dispatch(clearPaymentError())}
            >
              {error}
            </Alert>
          )}

          <Box
            sx={{
              display: "flex",
              flexWrap: "wrap",
              gap: 4,
              justifyContent: "center",
              mt: 6,
            }}
          >
            {/* Free Plan */}
            <Paper
              sx={{
                flex: "1 1 300px",
                p: 4,
                display: "flex",
                flexDirection: "column",
              }}
            >
              <Typography variant="h5" gutterBottom>
                Free
              </Typography>
              <Typography variant="h3" color="primary" gutterBottom>
                $0
              </Typography>
              <Typography variant="body2" color="textSecondary" paragraph>
                Forever free
              </Typography>
              <Box sx={{ my: 3, flexGrow: 1 }}>
                <Typography sx={{ py: 1 }}>✓ Up to 3 budgets</Typography>
                <Typography sx={{ py: 1 }}>✓ Basic reports (CSV)</Typography>
                <Typography sx={{ py: 1 }}>✓ Track 2 cards</Typography>
              </Box>
              <Button
                variant="outlined"
                fullWidth
                disabled={isPro}
                onClick={() => navigate("/dashboard")}
              >
                {isPro ? "Current Plan (Free)" : "Your Current Plan"}
              </Button>
            </Paper>

            {/* Pro Plan */}
            <Paper
              sx={{
                flex: "1 1 300px",
                p: 4,
                display: "flex",
                flexDirection: "column",
                border: "2px solid",
                borderColor: "primary.main",
              }}
            >
              <Box sx={{ position: "relative" }}>
                <Box
                  sx={{
                    position: "absolute",
                    top: -28,
                    left: "50%",
                    transform: "translateX(-50%)",
                    bgcolor: "primary.main",
                    color: "white",
                    px: 2,
                    py: 0.5,
                    borderRadius: 1,
                    fontSize: "0.75rem",
                  }}
                >
                  MOST POPULAR
                </Box>
              </Box>
              <Typography variant="h5" gutterBottom>
                Pro
              </Typography>
              <Typography variant="h3" color="primary" gutterBottom>
                $9.99
              </Typography>
              <Typography variant="body2" color="textSecondary" paragraph>
                per month
              </Typography>
              <Box sx={{ my: 3, flexGrow: 1 }}>
                <Typography sx={{ py: 1 }}>✓ Unlimited budgets</Typography>
                <Typography sx={{ py: 1 }}>
                  ✓ Advanced reports (PDF & CSV)
                </Typography>
                <Typography sx={{ py: 1 }}>✓ Unlimited cards</Typography>
                <Typography sx={{ py: 1 }}>
                  ✓ AI insights (coming soon)
                </Typography>
              </Box>
              <Button
                variant="contained"
                fullWidth
                onClick={handleUpgrade}
                disabled={isPro || loading}
              >
                {loading ? (
                  <CircularProgress size={24} />
                ) : isPro ? (
                  "Already Pro"
                ) : (
                  "Upgrade to Pro"
                )}
              </Button>
            </Paper>
          </Box>
        </Box>
      </Container>
    </Box>
  );
};

export default Pricing;
