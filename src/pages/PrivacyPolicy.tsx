import React from "react";
import { Container, Typography, Paper, Box } from "@mui/material";
import AppHeader from "../components/AppHeader";

const PrivacyPolicy: React.FC = () => {
  return (
    <Box>
      <AppHeader />
      <Container maxWidth="md">
        <Box sx={{ py: 4 }}>
          <Paper sx={{ p: 4 }}>
            <Typography variant="h4" gutterBottom>
              Privacy Policy
            </Typography>
            <Typography variant="body1" paragraph>
              Your privacy is important to us. This privacy policy explains how
              FinTrack collects, uses, and protects your personal information.
            </Typography>
            <Typography variant="h6" gutterBottom>
              Information We Collect
            </Typography>
            <Typography variant="body2" paragraph>
              We collect information you provide directly to us, such as when
              you create an account, add transactions, or contact support. This
              may include your name, email address, and financial data
              (transactions, categories, etc.).
            </Typography>
            <Typography variant="h6" gutterBottom>
              How We Use Your Information
            </Typography>
            <Typography variant="body2" paragraph>
              We use your information to provide, maintain, and improve our
              services, to process transactions, and to communicate with you.
            </Typography>
            <Typography variant="h6" gutterBottom>
              Sharing of Information
            </Typography>
            <Typography variant="body2" paragraph>
              We do not share your personal information with third parties
              except as necessary to provide our services (e.g., hosting,
              analytics) or as required by law.
            </Typography>
            <Typography variant="h6" gutterBottom>
              Security
            </Typography>
            <Typography variant="body2" paragraph>
              We take reasonable measures to protect your information from
              unauthorized access or disclosure.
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

export default PrivacyPolicy;
