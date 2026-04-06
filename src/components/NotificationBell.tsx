import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Badge,
  IconButton,
  Menu,
  MenuItem,
  Typography,
  Box,
  Button,
} from "@mui/material";
import { Notifications } from "@mui/icons-material";
import {
  markAsRead,
  markAllNotificationsAsRead,
  fetchUnreadNotifications,
} from "../store/slices/notificationSlice";
import type { AppDispatch, RootState } from "../store/store";

const NotificationBell: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { items, unreadCount } = useSelector(
    (state: RootState) => state.notifications,
  );
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);

  // Fetch unread notifications when the bell is rendered (after login)
  useEffect(() => {
    dispatch(fetchUnreadNotifications());
  }, [dispatch]);

  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleMarkAsRead = (id: string) => {
    dispatch(markAsRead(id));
  };

  const handleMarkAllRead = async () => {
   await dispatch(markAllNotificationsAsRead());
   dispatch(fetchUnreadNotifications());
  };

  return (
    <>
      <IconButton color="inherit" onClick={handleClick}>
        <Badge badgeContent={unreadCount} color="error">
          <Notifications />
        </Badge>
      </IconButton>
      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        sx={{ maxHeight: 400, width: 350 }}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
      >
        {items.length === 0 ? (
          <MenuItem disabled>No notifications</MenuItem>
        ) : (
          <>
            <Box
              sx={{
                p: 1,
                borderBottom: 1,
                borderColor: "divider",
                display: "flex",
                justifyContent: "space-between",
              }}
            >
              <Typography variant="subtitle2">Notifications</Typography>
              <Button size="small" onClick={handleMarkAllRead}>
                Mark all read
              </Button>
            </Box>
            {items.map((notif) => (
              <MenuItem
                key={notif.id}
                onClick={() => handleMarkAsRead(notif.id)}
                sx={{
                  whiteSpace: "normal",
                  bgcolor: notif.read ? "inherit" : "action.hover",
                }}
              >
                <Box>
                  <Typography variant="body2">{notif.message}</Typography>
                  <Typography variant="caption" color="textSecondary">
                    {new Date(notif.timestamp).toLocaleTimeString()}
                  </Typography>
                </Box>
              </MenuItem>
            ))}
          </>
        )}
      </Menu>
    </>
  );
};

export default NotificationBell;
