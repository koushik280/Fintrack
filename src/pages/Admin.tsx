// // Import React and necessary hooks: useContext for global state, useMemo (though not used here, could be for performance)
// import React, { useContext, useMemo } from "react";
// // Import Material-UI components for layout, tabs, tables, cards, and styling
// import {
//   Box,
//   Typography,
//   Paper,
//   Tabs,
//   Tab,
//   Table,
//   TableBody,
//   TableCell,
//   TableContainer,
//   TableHead,
//   TableRow,
//   Chip,
//   Grid,
//   Card,
//   CardContent,
// } from "@mui/material";
// import {
//   LineChart,
//   Line,
//   BarChart,
//   Bar,
//   XAxis,
//   YAxis,
//   CartesianGrid,
//   Tooltip,
//   Legend,
//   ResponsiveContainer,
// } from "recharts";
// // Import icons for the stats cards
// import {
//   People as PeopleIcon,
//   Receipt as ReceiptIcon,
//   TrendingUp as TrendingUpIcon,
// } from "@mui/icons-material";
// // Import AppContext to access global state (transactions, etc.)
// import AppContext from "../context/AppContext";

// // Mock data for admin dashboard (in a real app, this would come from an API or a separate context)
// // This simulates user data for demonstration purposes
// const mockUsers = [
//   {
//     id: "1",
//     name: "John Doe",
//     email: "john@example.com",
//     plan: "free",
//     role: "user",
//     joined: "2026-01-15",
//   },
//   {
//     id: "2",
//     name: "Jane Smith",
//     email: "jane@example.com",
//     plan: "pro",
//     role: "user",
//     joined: "2026-02-20",
//   },
//   {
//     id: "3",
//     name: "Bob Johnson",
//     email: "bob@example.com",
//     plan: "free",
//     role: "admin",
//     joined: "2026-01-10",
//   },
// ];

// // Mock data for charts
// const userGrowthData = [
//   { month: "Jan", users: 10 },
//   { month: "Feb", users: 25 },
//   { month: "Mar", users: 40 },
//   { month: "Apr", users: 55 },
//   { month: "May", users: 70 },
//   { month: "Jun", users: 90 },
// ];

// const transactionVolumeData = [
//   { month: "Jan", income: 5000, expenses: 3000 },
//   { month: "Feb", income: 6000, expenses: 3500 },
//   { month: "Mar", income: 5500, expenses: 4000 },
//   { month: "Apr", income: 7000, expenses: 4500 },
//   { month: "May", income: 8000, expenses: 5000 },
//   { month: "Jun", income: 9000, expenses: 6000 },
// ];

// // Define the Admin component as a Functional Component
// const Admin: React.FC = () => {
//   // Access global state via AppContext. The '!' asserts context is defined (provided by AppProvider)
//   const { state } = useContext(AppContext)!;
//   // Destructure transactions array from state (will be used in the transactions tab)
//   const { transactions } = state;

//   // Local state to manage which tab is active (0 = Users, 1 = Transactions)
//   const [tabValue, setTabValue] = React.useState(0);

//   // Handler for tab changes – receives the event and the new tab index
//   const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
//     setTabValue(newValue);
//   };

//   // --- Statistics calculations (using mock data) ---
//   // Total number of users (from mockUsers array)
//   const totalUsers = mockUsers.length;
//   // Total number of transactions (from global state)
//   const totalTransactions = transactions.length;
//   // Estimated revenue: assume $10 per pro user (multiply count of pro users by 10)
//   const totalRevenue = mockUsers.filter((u) => u.plan === "pro").length * 10;

//   // --- Render JSX ---
//   return (
//     <Box>
//       {/* Page title */}
//       <Typography variant="h4" gutterBottom>
//         Admin Dashboard
//       </Typography>

//       {/* Stats Cards section – using flexbox for responsive layout */}
//       <Box sx={{ display: "flex", gap: 3, mb: 4, flexWrap: "wrap" }}>
//         {/* Users Card */}
//         <Paper
//           sx={{
//             p: 3,
//             flex: "1 1 200px",
//             display: "flex",
//             alignItems: "center",
//             gap: 2,
//           }}
//         >
//           <PeopleIcon color="primary" sx={{ fontSize: 40 }} />
//           <Box>
//             <Typography variant="h6">{totalUsers}</Typography>
//             <Typography color="textSecondary">Total Users</Typography>
//           </Box>
//         </Paper>
//         {/* Transactions Card */}
//         <Paper
//           sx={{
//             p: 3,
//             flex: "1 1 200px",
//             display: "flex",
//             alignItems: "center",
//             gap: 2,
//           }}
//         >
//           <ReceiptIcon color="secondary" sx={{ fontSize: 40 }} />
//           <Box>
//             <Typography variant="h6">{totalTransactions}</Typography>
//             <Typography color="textSecondary">Transactions</Typography>
//           </Box>
//         </Paper>
//         {/* Revenue Card */}
//         <Paper
//           sx={{
//             p: 3,
//             flex: "1 1 200px",
//             display: "flex",
//             alignItems: "center",
//             gap: 2,
//           }}
//         >
//           <TrendingUpIcon color="success" sx={{ fontSize: 40 }} />
//           <Box>
//             <Typography variant="h6">${totalRevenue}</Typography>
//             <Typography color="textSecondary">Revenue (est.)</Typography>
//           </Box>
//         </Paper>
//       </Box>

//       {/* Charts Section */}
//       <Box sx={{ display: "flex", flexWrap: "wrap", gap: 3, mb: 4 }}>
//         {/* User Growth Line Chart */}
//         <Paper sx={{ p: 2, flex: "1 1 calc(50% - 12px)" }}>
//           <Typography variant="h6" gutterBottom>
//             User Growth
//           </Typography>
//           <ResponsiveContainer width="100%" height={300}>
//             <LineChart data={userGrowthData}>
//               <CartesianGrid strokeDasharray="3 3" />
//               <XAxis dataKey="month" />
//               <YAxis />
//               <Tooltip />
//               <Legend />
//               <Line type="monotone" dataKey="users" stroke="#8884d8" />
//             </LineChart>
//           </ResponsiveContainer>
//         </Paper>

//         {/* Transaction Volume Bar Chart */}
//         <Paper sx={{ p: 2, flex: "1 1 calc(50% - 12px)" }}>
//           <Typography variant="h6" gutterBottom>
//             Transaction Volume
//           </Typography>
//           <ResponsiveContainer width="100%" height={300}>
//             <BarChart data={transactionVolumeData}>
//               <CartesianGrid strokeDasharray="3 3" />
//               <XAxis dataKey="month" />
//               <YAxis />
//               <Tooltip />
//               <Legend />
//               <Bar dataKey="income" fill="#82ca9d" />
//               <Bar dataKey="expenses" fill="#8884d8" />
//             </BarChart>
//           </ResponsiveContainer>
//         </Paper>
//       </Box>

//       {/* Main content area with tabs */}
//       <Paper sx={{ width: "100%" }}>
//         {/* Tabs navigation – value controlled by tabValue, onChange handler updates it */}
//         <Tabs value={tabValue} onChange={handleTabChange}>
//           <Tab label="Users" /> {/* Tab index 0 */}
//           <Tab label="All Transactions" /> {/* Tab index 1 */}
//         </Tabs>

//         {/* Conditional rendering based on active tab */}

//         {/* Users Tab (index 0) */}
//         {tabValue === 0 && (
//           <Box sx={{ p: 3 }}>
//             <TableContainer>
//               <Table>
//                 {/* Table header */}
//                 <TableHead>
//                   <TableRow>
//                     <TableCell>Name</TableCell>
//                     <TableCell>Email</TableCell>
//                     <TableCell>Plan</TableCell>
//                     <TableCell>Role</TableCell>
//                     <TableCell>Joined</TableCell>
//                   </TableRow>
//                 </TableHead>
//                 {/* Table body – iterate over mockUsers */}
//                 <TableBody>
//                   {mockUsers.map((user) => (
//                     <TableRow key={user.id}>
//                       <TableCell>{user.name}</TableCell>
//                       <TableCell>{user.email}</TableCell>
//                       <TableCell>
//                         {/* Chip shows plan with color: pro=success, free=default */}
//                         <Chip
//                           label={user.plan}
//                           size="small"
//                           color={user.plan === "pro" ? "success" : "default"}
//                         />
//                       </TableCell>
//                       <TableCell>
//                         {/* Chip for role: admin=secondary, user=default */}
//                         <Chip
//                           label={user.role}
//                           size="small"
//                           color={
//                             user.role === "admin" ? "secondary" : "default"
//                           }
//                         />
//                       </TableCell>
//                       <TableCell>{user.joined}</TableCell>
//                     </TableRow>
//                   ))}
//                 </TableBody>
//               </Table>
//             </TableContainer>
//           </Box>
//         )}

//         {/* Transactions Tab (index 1) */}
//         {tabValue === 1 && (
//           <Box sx={{ p: 3 }}>
//             <TableContainer>
//               <Table>
//                 <TableHead>
//                   <TableRow>
//                     <TableCell>Date</TableCell>
//                     <TableCell>Description</TableCell>
//                     <TableCell>Category</TableCell>
//                     <TableCell>Type</TableCell>
//                     <TableCell align="right">Amount</TableCell>
//                   </TableRow>
//                 </TableHead>
//                 <TableBody>
//                   {/* Iterate over transactions from global state */}
//                   {transactions.map((tx) => (
//                     <TableRow key={tx.id}>
//                       <TableCell>{tx.date}</TableCell>
//                       <TableCell>{tx.description}</TableCell>
//                       <TableCell>{tx.category}</TableCell>
//                       <TableCell>
//                         {/* Chip for transaction type: income=success, expense=error */}
//                         <Chip
//                           label={tx.type}
//                           size="small"
//                           color={tx.type === "income" ? "success" : "error"}
//                         />
//                       </TableCell>
//                       <TableCell align="right">
//                         ${tx.amount.toFixed(2)} {/* Format to two decimals */}
//                       </TableCell>
//                     </TableRow>
//                   ))}
//                 </TableBody>
//               </Table>
//             </TableContainer>
//           </Box>
//         )}
//       </Paper>
//     </Box>
//   );
// };

// export default Admin;





