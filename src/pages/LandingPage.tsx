import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import Cookies from "js-cookie";
import {
  Box,
  Container,
  Typography,
  Button,
  Card,
  CardContent,
  Avatar,
  Rating,
  Paper,
  useTheme,
  alpha,
  CircularProgress,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from "@mui/material";
import {
  TrendingUp,
  Security,
  Speed,
  Devices,
  ArrowForward,
  Star,
} from "@mui/icons-material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination, Navigation } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/navigation";
import AppHeader from "../components/AppHeader";
import type { AppDispatch, RootState } from "../store/store";
import { fetchContentByType } from "../store/slices/contentSlice";
import logo from "../assets/logo.svg";
import { logout } from "../store/slices/authSlice";

const LandingPage: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const location = useLocation();
  const navigate = useNavigate();
  const theme = useTheme();
  const { features, testimonials, faqs, loading } = useSelector(
    (state: RootState) => state.content,
  );
  const { user } = useSelector((state: RootState) => state.auth);
  useEffect(() => {
    const token = Cookies.get("accessToken");
    // If Redux says we're logged in but there's no token cookie, log out
    if (user && !token) {
      dispatch(logout());
    }
  }, [user, dispatch]);

  useEffect(() => {
    dispatch(fetchContentByType("feature"));
    dispatch(fetchContentByType("testimonial"));
    dispatch(fetchContentByType("faq"));
  }, [dispatch]);

  // Handle scroll when coming from another page
  useEffect(() => {
    if (location.state?.scrollTo) {
      const element = document.getElementById(location.state.scrollTo);
      if (element) {
        setTimeout(() => element.scrollIntoView({ behavior: "smooth" }), 100);
      }
    } else if (window.location.hash) {
      const id = window.location.hash.slice(1);
      const element = document.getElementById(id);
      if (element) element.scrollIntoView({ behavior: "smooth" });
    }
  }, [location]);

  const scrollToSection = (sectionId: string) => {
    const section = document.getElementById(sectionId);
    if (section) section.scrollIntoView({ behavior: "smooth" });
  };

  if (
    loading &&
    features.length === 0 &&
    testimonials.length === 0 &&
    faqs.length === 0
  ) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "100vh",
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  // Extract the actual data from the content items (the `data` field)
  const featureData = features.map((f) => f.data);
  const testimonialData = testimonials.map((t) => t.data);
  const faqData = faqs.map((f) => f.data);

  return (
    <Box>
      <AppHeader />

      {/* Hero Section (unchanged) */}
      <Box sx={{ position: "relative", height: "80vh", minHeight: 600 }}>
        <Swiper
          modules={[Autoplay, Pagination, Navigation]}
          spaceBetween={0}
          slidesPerView={1}
          autoplay={{ delay: 6000 }}
          pagination={{ clickable: true }}
          navigation
          style={{ height: "100%" }}
        >
          {/* Slide 1 */}
          <SwiperSlide>
            <Box
              sx={{
                height: "100%",
                background: `radial-gradient(circle at 30% 20%, ${theme.palette.primary.dark}, ${theme.palette.primary.main})`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                textAlign: "center",
                color: "white",
              }}
            >
              <Container maxWidth="md">
                <Typography
                  variant="h2"
                  sx={{ fontWeight: 800, mb: 2, letterSpacing: "-0.02em" }}
                >
                  Financial Clarity,
                  <br />
                  Curated for You.
                </Typography>
                <Typography variant="h5" paragraph sx={{ opacity: 0.9, mb: 4 }}>
                  Personalized financial planning and investment advice powered
                  by AI.
                </Typography>
                <Box
                  sx={{
                    mt: 4,
                    display: "flex",
                    gap: 2,
                    justifyContent: "center",
                    flexWrap: "wrap",
                  }}
                >
                  <Button
                    variant="contained"
                    size="large"
                    sx={{
                      bgcolor: theme.palette.secondary.main,
                      "&:hover": { bgcolor: theme.palette.secondary.dark },
                      px: 5,
                      py: 1.5,
                      borderRadius: 40,
                      fontSize: "1.1rem",
                    }}
                    endIcon={<ArrowForward />}
                    onClick={() => navigate("/register")}
                  >
                    Get Started Free
                  </Button>
                </Box>
              </Container>
            </Box>
          </SwiperSlide>

          {/* Slide 2 */}
          <SwiperSlide>
            <Box
              sx={{
                height: "100%",
                background: `radial-gradient(circle at 70% 80%, ${theme.palette.secondary.dark}, ${theme.palette.secondary.main})`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                textAlign: "center",
                color: "white",
              }}
            >
              <Container maxWidth="md">
                <Typography
                  variant="h2"
                  gutterBottom
                  sx={{ fontWeight: 800, mb: 2, letterSpacing: "-0.02em" }}
                >
                  Smart Budgeting
                  <br />
                  Made Simple
                </Typography>
                <Typography variant="h5" sx={{ opacity: 0.9, mb: 4 }}>
                  Visualize your spending with interactive charts and get
                  personalized recommendations.
                </Typography>
                <Box sx={{ mt: 4 }}>
                  <Button
                    variant="contained"
                    size="large"
                    sx={{
                      bgcolor: "white",
                      color: theme.palette.primary.main,
                      "&:hover": { bgcolor: "rgba(255,255,255,0.9)" },
                      px: 5,
                      py: 1.5,
                      borderRadius: 40,
                    }}
                    endIcon={<ArrowForward />}
                    onClick={() => scrollToSection("features")}
                  >
                    Explore Features
                  </Button>
                </Box>
              </Container>
            </Box>
          </SwiperSlide>
        </Swiper>
      </Box>

      {/* Features Section */}
      <Container maxWidth="lg" sx={{ py: 8 }} id="features">
        <Typography
          variant="h3"
          align="center"
          gutterBottom
          sx={{ fontWeight: 700, mb: 2 }}
        >
          Why Choose FinTrack?
        </Typography>
        <Typography
          variant="h6"
          align="center"
          color="text.secondary"
          sx={{ mb: 6, maxWidth: 700, mx: "auto" }}
        >
          Join thousands of users who have transformed their financial habits
          with our powerful platform.
        </Typography>
        <Box
          sx={{
            display: "flex",
            flexWrap: "wrap",
            gap: 4,
            justifyContent: "center",
          }}
        >
          {featureData.map((feature, index) => (
            <Box
              key={index}
              sx={{
                flex: {
                  xs: "1 1 100%",
                  sm: "1 1 calc(50% - 16px)",
                  md: "1 1 calc(25% - 16px)",
                },
                maxWidth: {
                  xs: "100%",
                  sm: "calc(50% - 16px)",
                  md: "calc(25% - 16px)",
                },
              }}
            >
              <Card
                sx={{
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  textAlign: "center",
                  p: 4,
                  borderRadius: 4,
                  boxShadow: theme.shadows[2],
                  transition: "transform 0.2s, box-shadow 0.2s",
                  "&:hover": {
                    transform: "translateY(-6px)",
                    boxShadow: theme.shadows[6],
                    borderColor: theme.palette.primary.light,
                  },
                }}
              >
                <Box
                  sx={{
                    width: 72,
                    height: 72,
                    borderRadius: "24px",
                    background: `linear-gradient(135deg, ${theme.palette.primary.main}20, ${theme.palette.secondary.main}20)`,
                    bgcolor: alpha(theme.palette.primary.main, 0.1),
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: theme.palette.primary.main,
                    mb: 3,
                  }}
                >
                  {/* Map icon name to actual icon component */}
                  {feature.icon === "TrendingUp" && (
                    <TrendingUp sx={{ fontSize: 40 }} />
                  )}
                  {feature.icon === "Security" && (
                    <Security sx={{ fontSize: 40 }} />
                  )}
                  {feature.icon === "Speed" && <Speed sx={{ fontSize: 40 }} />}
                  {feature.icon === "Devices" && (
                    <Devices sx={{ fontSize: 40 }} />
                  )}
                </Box>
                <CardContent sx={{ flexGrow: 1, p: 0 }}>
                  <Typography
                    gutterBottom
                    variant="h6"
                    component="h3"
                    sx={{ fontWeight: 600, mb: 1 }}
                  >
                    {feature.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {feature.description}
                  </Typography>
                </CardContent>
              </Card>
            </Box>
          ))}
        </Box>
      </Container>

      {/* Testimonials Section */}
      <Box sx={{ bgcolor: "grey.50", py: 8 }}>
        <Container maxWidth="lg">
          <Typography
            variant="h3"
            align="center"
            gutterBottom
            sx={{ fontWeight: 700, mb: 2 }}
          >
            What Our Users Say
          </Typography>
          <Typography
            variant="h6"
            align="center"
            color="text.secondary"
            sx={{ mb: 6, maxWidth: 700, mx: "auto" }}
          >
            Don't just take our word for it – hear from our satisfied customers.
          </Typography>
          <Box
            sx={{
              display: "flex",
              flexWrap: "wrap",
              gap: 4,
              justifyContent: "center",
            }}
          >
            {testimonialData.map((testimonial, index) => (
              <Box
                key={index}
                sx={{
                  flex: { xs: "1 1 100%", md: "1 1 calc(33.333% - 16px)" },
                  maxWidth: { xs: "100%", md: "calc(33.333% - 16px)" },
                }}
              >
                <Paper
                  elevation={2}
                  sx={{
                    p: 4,
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    textAlign: "center",
                    borderRadius: 4,
                    transition: "all 0.2s",
                    "&:hover": {
                      boxShadow: theme.shadows[4],
                      border: `1px solid ${theme.palette.primary.main}`,
                    },
                  }}
                >
                  <Avatar
                    src={testimonial.avatar}
                    sx={{
                      width: 80,
                      height: 80,
                      mb: 2,
                      border: `2px solid ${theme.palette.primary.main}`,
                    }}
                  />
                  <Rating
                    value={testimonial.rating}
                    readOnly
                    icon={<Star />}
                    sx={{ mb: 2 }}
                  />
                  <Typography
                    variant="body1"
                    sx={{ my: 2, fontStyle: "italic", color: "text.primary" }}
                  >
                    "{testimonial.text}"
                  </Typography>
                  <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                    {testimonial.name}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {testimonial.role}
                  </Typography>
                </Paper>
              </Box>
            ))}
          </Box>
        </Container>
      </Box>

      {/* Pricing Section (hardcoded for now – could also be dynamic) */}
      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Typography
          variant="h3"
          align="center"
          gutterBottom
          sx={{ fontWeight: 700, mb: 2 }}
        >
          Simple, Transparent Pricing
        </Typography>
        <Typography
          variant="h6"
          align="center"
          color="text.secondary"
          sx={{ mb: 6, maxWidth: 700, mx: "auto" }}
        >
          Choose the plan that fits your needs. Upgrade or cancel anytime.
        </Typography>
        <Box
          sx={{
            display: "flex",
            flexWrap: "wrap",
            gap: 4,
            justifyContent: "center",
          }}
        >
          {/* Free Plan */}
          <Box
            sx={{
              flex: { xs: "1 1 100%", md: "1 1 calc(33.333% - 16px)" },
              maxWidth: { xs: "100%", md: "calc(33.333% - 16px)" },
            }}
          >
            <Card
              sx={{
                p: 4,
                textAlign: "center",
                height: "100%",
                transition: "transform 0.2s, box-shadow 0.2s",
                "&:hover": {
                  transform: "translateY(-8px)",
                  boxShadow: theme.shadows[8],
                },
              }}
            >
              <Typography variant="h5" gutterBottom sx={{ fontWeight: 600 }}>
                Free
              </Typography>
              <Typography variant="h3" color="primary" gutterBottom>
                $0
              </Typography>
              <Typography variant="body2" color="text.secondary" paragraph>
                Forever free
              </Typography>
              <Box sx={{ my: 3, textAlign: "left" }}>
                <Typography sx={{ py: 1 }}>✓ Up to 3 budgets</Typography>
                <Typography sx={{ py: 1 }}>✓ Basic reports (CSV)</Typography>
                <Typography sx={{ py: 1 }}>✓ Track 2 cards</Typography>
              </Box>
              <Button
                variant="outlined"
                fullWidth
                onClick={() => navigate("/register")}
              >
                Get Started
              </Button>
            </Card>
          </Box>
          {/* Pro Plan */}
          <Box
            sx={{
              flex: { xs: "1 1 100%", md: "1 1 calc(33.333% - 16px)" },
              maxWidth: { xs: "100%", md: "calc(33.333% - 16px)" },
            }}
          >
            <Card
              sx={{
                p: 4,
                textAlign: "center",
                height: "100%",
                border: `2px solid ${theme.palette.primary.main}`,
                position: "relative",
              }}
            >
              <Box
                sx={{
                  position: "absolute",
                  top: -12,
                  left: "50%",
                  transform: "translateX(-50%)",
                  bgcolor: "primary.main",
                  color: "white",
                  px: 2,
                  py: 0.5,
                  borderRadius: 1,
                  fontSize: "0.75rem",
                  fontWeight: 600,
                }}
              >
                MOST POPULAR
              </Box>
              <Typography variant="h5" gutterBottom sx={{ fontWeight: 600 }}>
                Pro
              </Typography>
              <Typography variant="h3" color="primary" gutterBottom>
                $9.99
              </Typography>
              <Typography variant="body2" color="text.secondary" paragraph>
                per month
              </Typography>
              <Box sx={{ my: 3, textAlign: "left" }}>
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
                onClick={() => navigate("/register")}
              >
                Start Free Trial
              </Button>
            </Card>
          </Box>
        </Box>
      </Container>

      {/* FAQ Section */}
      <Box sx={{ bgcolor: "grey.50", py: 8 }} id="faq">
        <Container maxWidth="md">
          <Typography
            variant="h3"
            align="center"
            gutterBottom
            sx={{ fontWeight: 700, mb: 2 }}
          >
            Frequently Asked Questions
          </Typography>
          <Typography
            variant="h6"
            align="center"
            color="text.secondary"
            sx={{ mb: 6 }}
          >
            Got questions? We've got answers.
          </Typography>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
            {faqData.map((faq, index) => (
              // <Paper key={index} sx={{ p: 3 }}>
              //   <Typography variant="h6" gutterBottom>
              //     {faq.q}
              //   </Typography>
              //   <Typography variant="body1" color="text.secondary">
              //     {faq.a}
              //   </Typography>
              // </Paper>
              <Accordion
                key={index}
                sx={{
                  boxShadow: "none",
                  borderBottom: 1,
                  borderColor: "divider",
                }}
              >
                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                  <Typography variant="h6">{faq.q}</Typography>
                </AccordionSummary>
                <AccordionDetails>
                  <Typography variant="body1" color="text.secondary">
                    {faq.a}
                  </Typography>
                </AccordionDetails>
              </Accordion>
            ))}
          </Box>
        </Container>
      </Box>

      {/* Call to Action (unchanged) */}
      <Box
        sx={{
          py: 8,
          background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
          color: "white",
          textAlign: "center",
        }}
      >
        <Container maxWidth="md">
          <Typography variant="h3" gutterBottom sx={{ fontWeight: 700 }}>
            Ready to Take Control?
          </Typography>
          <Typography variant="h6" paragraph sx={{ opacity: 0.9, mb: 4 }}>
            Join thousands of users who are already managing their finances
            smarter.
          </Typography>
          <Button
            variant="contained"
            size="large"
            color="secondary"
            onClick={() => navigate("/register")}
            sx={{ px: 6, py: 1.5 }}
          >
            Start Free Trial
          </Button>
        </Container>
      </Box>

      {/* Footer (unchanged) */}
      {/* <Box sx={{ bgcolor: "grey.900", color: "white", py: 4 }}>
        <Container maxWidth="lg">
          <Box
            sx={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 2,
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <img
                src={logo}
                alt="FinTrack"
                style={{ height: 30, filter: "brightness(0) invert(1)" }}
              />
              <Typography variant="body2">
                © 2026 FinTrack. All rights reserved.
              </Typography>
            </Box>
            <Box sx={{ display: "flex", gap: 3 }}>
              <Button color="inherit" onClick={() => navigate("/privacy")}>
                Privacy
              </Button>
              <Button color="inherit" onClick={() => navigate("/terms")}>
                Terms
              </Button>
              <Button
                color="inherit"
                onClick={() => scrollToSection("features")}
              >
                Features
              </Button>
            </Box>
          </Box>
        </Container>
      </Box> */}

      <Box
        sx={{
          bgcolor: theme.palette.grey[900],
          color: "white",
          py: 4,
          borderTop: `1px solid ${theme.palette.divider}`,
        }}
      >
        <Container maxWidth="lg">
          <Box
            sx={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 2,
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <img
                src={logo}
                alt="FinTrack"
                style={{ height: 30, filter: "brightness(0) invert(1)" }}
              />
              <Typography variant="body2">
                © 2026 FinTrack. All rights reserved.
              </Typography>
            </Box>
            <Box sx={{ display: "flex", gap: 3 }}>
              <Button color="inherit" onClick={() => navigate("/privacy")}>
                Privacy
              </Button>
              <Button color="inherit" onClick={() => navigate("/terms")}>
                Terms
              </Button>
              <Button
                color="inherit"
                onClick={() => scrollToSection("features")}
              >
                Features
              </Button>
            </Box>
          </Box>
        </Container>
      </Box>
    </Box>
  );
};

export default LandingPage;
