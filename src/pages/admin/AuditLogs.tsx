import React, { useEffect } from "react";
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
  Pagination,
  CircularProgress,
  Alert,
  Chip,
  Avatar,
  Tooltip,
  useTheme,
} from "@mui/material";
import { Block, Flag, Person, Schedule, Info } from "@mui/icons-material";
import type { AppDispatch, RootState } from "../../store/store";
import {
  fetchAuditLogs,
  clearAdminError,
} from "../../store/adminSlice/adminSlice";

// Helper to safely convert details.reason to string
const getReason = (details: Record<string, unknown> | undefined): string => {
  if (!details) return "-";
  const reason = details.reason;
  if (typeof reason === "string") return reason;
  if (reason === null || reason === undefined) return "-";
  return String(reason);
};

const AdminAuditLogs: React.FC = () => {
  const theme = useTheme();
  const dispatch = useDispatch<AppDispatch>();
  const {
    auditLogs,
    auditLogsTotal,
    auditLogsPage,
    auditLogsPages,
    loading,
    error,
  } = useSelector((state: RootState) => state.admin);

  useEffect(() => {
    dispatch(fetchAuditLogs({ page: auditLogsPage }));
  }, [dispatch, auditLogsPage]);

  const handlePageChange = (_: React.SyntheticEvent<unknown>, page: number) => {
    dispatch(fetchAuditLogs({ page }));
  };

  if (loading && auditLogs.length === 0) {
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
          alignItems: "center",
          mb: 2,
        }}
      >
        <Box>
          <Typography variant="h4" gutterBottom sx={{ fontWeight: 600 }}>
            Audit Logs
          </Typography>
          <Typography variant="body2" color="textSecondary">
            Track all administrative actions for security and compliance.
          </Typography>
        </Box>
        {auditLogsTotal > 0 && (
          <Chip
            label={`${auditLogsTotal} total entries`}
            variant="outlined"
            color="primary"
            size="medium"
          />
        )}
      </Box>

      {error && (
        <Alert
          severity="error"
          sx={{ mb: 2 }}
          onClose={() => dispatch(clearAdminError())}
        >
          {error}
        </Alert>
      )}

      <Paper sx={{ overflow: "hidden" }}>
        <TableContainer>
          <Table size="medium">
            <TableHead>
              <TableRow sx={{ bgcolor: "grey.50" }}>
                <TableCell>Admin</TableCell>
                <TableCell>Action</TableCell>
                <TableCell>Target</TableCell>
                <TableCell>Details</TableCell>
                <TableCell>Date & Time</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {auditLogs.map((log, index) => (
                <TableRow
                  key={log._id}
                  sx={{
                    bgcolor: index % 2 === 0 ? "inherit" : "grey.50",
                    "&:hover": { bgcolor: "action.hover" },
                  }}
                >
                  <TableCell>
                    <Box
                      sx={{ display: "flex", alignItems: "center", gap: 1.5 }}
                    >
                      <Avatar
                        sx={{
                          width: 32,
                          height: 32,
                          bgcolor: theme.palette.primary.light,
                        }}
                      >
                        {log.adminId?.name?.charAt(0).toUpperCase() || (
                          <Person />
                        )}
                      </Avatar>
                      <Typography variant="body2">
                        {log.adminId?.name || "Unknown"}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={log.action.replace(/_/g, " ")}
                      size="small"
                      color={
                        log.action.includes("block")
                          ? "error"
                          : log.action.includes("flag")
                            ? "warning"
                            : "default"
                      }
                      icon={
                        log.action.includes("block") ? (
                          <Block />
                        ) : log.action.includes("flag") ? (
                          <Flag />
                        ) : (
                          <Info />
                        )
                      }
                    />
                  </TableCell>
                  <TableCell>
                    <Typography
                      variant="body2"
                      sx={{ fontFamily: "monospace", fontSize: "0.8rem" }}
                    >
                      {log.targetId}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">
                      {getReason(log.details)}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Tooltip title={new Date(log.createdAt).toLocaleString()}>
                      <Box
                        sx={{ display: "flex", alignItems: "center", gap: 0.5 }}
                      >
                        <Schedule
                          fontSize="small"
                          sx={{ color: "text.secondary" }}
                        />
                        <Typography variant="body2">
                          {new Date(log.createdAt).toLocaleString(undefined, {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </Typography>
                      </Box>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))}
              {auditLogs.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} align="center">
                    No audit logs found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
        {auditLogsPages > 1 && (
          <Box sx={{ display: "flex", justifyContent: "center", p: 2 }}>
            <Pagination
              count={auditLogsPages}
              page={auditLogsPage}
              onChange={handlePageChange}
              color="primary"
            />
          </Box>
        )}
      </Paper>
    </Box>
  );
};

export default AdminAuditLogs;
