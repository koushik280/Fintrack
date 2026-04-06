import React from "react";
import { Container, Typography, Paper, Box } from "@mui/material";
import AppHeader from "../components/AppHeader";

const TermsOfService: React.FC = () => {
  return (
    <Box>
      <AppHeader />
      <Container maxWidth="md">
        <Box sx={{ py: 4 }}>
          <Paper sx={{ p: 4 }}>
            <Typography variant="h4" gutterBottom>
              Terms of Service
            </Typography>
            <Typography variant="body1" paragraph>
              By using FinTrack, you agree to these terms. Please read them
              carefully.
            </Typography>
            <Typography variant="h6" gutterBottom>
              Use of Service
            </Typography>
            <Typography variant="body2" paragraph>
              You must be at least 13 years old to use FinTrack. You are
              responsible for maintaining the security of your account and for
              all activities that occur under your account.
            </Typography>
            <Typography variant="h6" gutterBottom>
              Payment and Subscription
            </Typography>
            <Typography variant="body2" paragraph>
              If you subscribe to a paid plan, you agree to pay the fees
              specified. All fees are non-refundable unless required by law.
            </Typography>
            <Typography variant="h6" gutterBottom>
              Prohibited Activities
            </Typography>
            <Typography variant="body2" paragraph>
              You may not use FinTrack for any illegal purpose, to transmit
              harmful code, or to interfere with the service.
            </Typography>
            <Typography variant="h6" gutterBottom>
              Changes to Terms
            </Typography>
            <Typography variant="body2" paragraph>
              We may modify these terms at any time. Continued use of the
              service constitutes acceptance of the modified terms.
            </Typography>
            <Typography variant="body2" color="textSecondary">
              Last updated: March 2026
            </Typography>
          </Paper>
        </Box>
      </Container>
    </Box>
  );
};

export default TermsOfService;
