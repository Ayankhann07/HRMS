import React, { useEffect, useState } from "react";
import {
  Box,
  TextField,
  Button,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Paper,
  Typography,
  useMediaQuery,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from "@mui/material";
import InfoIcon from "@mui/icons-material/Info";
import axios from "axios";
import Sidebar from "../../Components/Sidebar";

interface Attendance {
  ID: number;
  EmpCode: string;
  FullName: string;
  SignInTime: string | null;
  SignOutTime: string | null;
  TotalHours: number | null;
  A_Date: string;
}

interface Employee {
  EmpCode: string;
  FullName: string;
  Salary: number;
}

const API_BASE = "http://localhost:5000/api";

const EmployeesReports: React.FC = () => {
  const [rows, setRows] = useState<Attendance[]>([]);
  const [filterDate, setFilterDate] = useState<string>("");
  const [filterMonth, setFilterMonth] = useState<number>(
    new Date().getMonth() + 1
  );
  const [filterYear, setFilterYear] = useState<number>(
    new Date().getFullYear()
  );
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedEmp, setSelectedEmp] = useState<Employee | null>(null);
  const [empAttendance, setEmpAttendance] = useState<Attendance[]>([]);
  const [startDate, setStartDate] = useState<string>("");
  const [endDate, setEndDate] = useState<string>("");

  const isMobile = useMediaQuery("(max-width:768px)");

  // ✅ fetch attendance data (main table)
  const fetchAttendance = async () => {
    try {
      const params: any = {};
      if (filterDate) params.date = filterDate;
      else if (filterMonth && filterYear) {
        params.month = filterMonth;
        params.year = filterYear;
      }

      const res = await axios.get(`${API_BASE}/attendance/all`, { params });
      setRows(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  // ✅ reset filters
  const handleReset = () => {
    setFilterDate("");
    setFilterMonth(new Date().getMonth() + 1);
    setFilterYear(new Date().getFullYear());
    fetchAttendance();
  };

  // ✅ open dialog with employee info
  const handleOpenDialog = async (empCode: string, fullName: string) => {
    setOpenDialog(true);

    try {
      // employee salary
      const empRes = await axios.get(`${API_BASE}/employees/fetch`, {
        params: { empCode }
      });

      setSelectedEmp({
        EmpCode: empCode,
        FullName: fullName,
        Salary: empRes.data?.Salary ?? 0,
      });

      // employee attendance (default all-time)
      fetchEmpAttendance(empCode);
    } catch (err) {
      console.error(err);
    }
  };

 const fetchEmpAttendance = async (empCode: string) => {
  try {
    const params: any = {};
    if (startDate) params.startDate = startDate;
    if (endDate) params.endDate = endDate;

    // ✅ new API
    const res = await axios.get(`${API_BASE}/attendance/employee/${empCode}`, { params });
    setEmpAttendance(res.data);
  } catch (err) {
    console.error(err);
  }
};


  useEffect(() => {
    fetchAttendance();
  }, []);

  return (
  <Box
    display="flex"
    height="100vh"
    sx={{
      flexDirection: { xs: "column", md: "row" },
      backgroundColor: "#f4f6f9"
    }}
  >
    <Sidebar />
    
    <Box flex={1} p={isMobile ? 1 : 3} overflow="auto">
      <Typography
              variant="h5"
              gutterBottom
              fontWeight={700}
              sx={{
                background: "linear-gradient(90deg,#42a5f5 0%,#ba68c8 110%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                mb: 4,
                userSelect: "none",
                letterSpacing: "0.02em",
              }}
            >
              Employee Attendance Report
            </Typography>
      {/* ---------------- FILTER SECTION ---------------- */}
      <Paper
        elevation={3}
        sx={{
          p: 3,
          mb: 3,
          borderRadius: 3,
          background: "linear-gradient(135deg, #f8fbff, #eef6ff)"
        }}
      >
        <Typography
          variant="h6"
          mb={2}
          sx={{ fontWeight: 700, color: "#3e8ef7", display: "flex", alignItems: "center" }}
        >
          Attendance Filters
        </Typography>
        <Box display="flex" flexWrap="wrap" gap={2}>
          <TextField
            label="Filter by Date"
            type="date"
            value={filterDate}
            onChange={(e) => setFilterDate(e.target.value)}
            InputLabelProps={{ shrink: true }}
            size="small"
          />
          <TextField
            label="Month"
            type="number"
            value={filterMonth}
            onChange={(e) => setFilterMonth(Number(e.target.value))}
            inputProps={{ min: 1, max: 12 }}
            size="small"
          />
          <TextField
            label="Year"
            type="number"
            value={filterYear}
            onChange={(e) => setFilterYear(Number(e.target.value))}
            size="small"
          />
          <Button variant="contained" sx={{ bgcolor: "#3e8ef7" }} onClick={fetchAttendance}>
            Apply
          </Button>
          <Button variant="outlined" color="secondary" onClick={handleReset}>
            Reset
          </Button>
        </Box>
      </Paper>

      {/* ---------------- MAIN TABLE ---------------- */}
      <Paper
        elevation={3}
        sx={{
          borderRadius: 3,
          overflowX: "auto",
          backgroundColor: "white"
        }}
      >
        <Table stickyHeader>
          <TableHead>
            <TableRow>
              {["EmpCode", "Name", "Sign In", "Sign Out", "Total Hours", "Date", "Info"].map(
                (head) => (
                  <TableCell
                    key={head}
                    sx={{
                      fontWeight: 700,
                      color: "white",
                      backgroundColor: "#3e8ef7"
                    }}
                  >
                    {head}
                  </TableCell>
                )
              )}
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.length > 0 ? (
              rows.map((r) => (
                <TableRow key={r.ID} hover>
                  <TableCell>{r.EmpCode}</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>{r.FullName}</TableCell>
                  <TableCell>
                    {r.SignInTime
                      ? new Date(r.SignInTime).toISOString().replace("T", " ").substring(0, 19)
                      : "-"}
                  </TableCell>
                  <TableCell>
                    {r.SignOutTime
                      ? new Date(r.SignOutTime).toISOString().replace("T", " ").substring(0, 19)
                      : "-"}
                  </TableCell>
                  <TableCell sx={{ fontWeight: 500, color: "green" }}>
                    {r.TotalHours ?? "-"}
                  </TableCell>
                  <TableCell>
                    {r.A_Date ? new Date(r.A_Date).toLocaleDateString("en-IN") : "-"}
                  </TableCell>
                  <TableCell>
                    <IconButton
                      color="primary"
                      sx={{
                        "&:hover": { bgcolor: "rgba(62,142,247,0.1)" }
                      }}
                      onClick={() => handleOpenDialog(r.EmpCode, r.FullName)}
                    >
                      <InfoIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={7} align="center" sx={{ py: 3, color: "gray" }}>
                  No records found
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Paper>

      {/* ---------------- DIALOG ---------------- */}
      <Dialog
        open={openDialog}
        onClose={() => setOpenDialog(false)}
        fullWidth
        maxWidth="md"
        PaperProps={{
          sx: {
            borderRadius: 3,
            background: "linear-gradient(135deg,#ffffff, #f9fbff)"
          }
        }}
      >
        <DialogTitle
          sx={{
            bgcolor: "#3e8ef7",
            color: "white",
            fontWeight: "bold",
            textAlign: "center"
          }}
        >
          Employee Info
        </DialogTitle>
        <DialogContent sx={{ mt: 2 }}>
          {selectedEmp && (
            <>
              {/* Employee Info Card */}
              <Paper
                elevation={2}
                sx={{
                  p: 2,
                  mb: 3,
                  borderRadius: 3,
                  backgroundColor: "#f9f9f9"
                }}
              >
                <Typography variant="h6" sx={{ fontWeight: 700, color: "#3e8ef7" }}>
                  {selectedEmp.FullName}
                </Typography>
                <Typography>EmpCode: {selectedEmp.EmpCode}</Typography>
                {/* <Typography sx={{ color: "green", fontWeight: "500" }}>
                  Salary: ₹{selectedEmp.Salary}
                </Typography> */}
              </Paper>

              {/* Date Filter Row */}
              <Box display="flex" gap={2} justifyContent="flex-start" mb={2}>
                <TextField
                  type="date"
                  label="Start Date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  InputLabelProps={{ shrink: true }}
                  size="small"
                />
                <TextField
                  type="date"
                  label="End Date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  InputLabelProps={{ shrink: true }}
                  size="small"
                />
                <Button variant="contained" sx={{ bgcolor: "#3e8ef7" }} onClick={() => fetchEmpAttendance(selectedEmp.EmpCode)}>
                  Filter
                </Button>
                <Button
                  variant="outlined"
                  color="secondary"
                  onClick={() => {
                    setStartDate("");
                    setEndDate("");
                    fetchEmpAttendance(selectedEmp.EmpCode);
                  }}
                >
                  Reset
                </Button>
              </Box>

              {/* Attendance Table */}
              <Paper elevation={1} sx={{ borderRadius: 2, overflow: "hidden" }}>
                <Table size="small">
                  <TableHead sx={{ backgroundColor: "#f0f4ff" }}>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>Date</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Sign In</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Sign Out</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 600 }}>
                        Hours
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {empAttendance.map((a) => (
                      <TableRow key={a.ID} hover>
                        <TableCell>{new Date(a.A_Date).toLocaleDateString("en-IN")}</TableCell>
                        <TableCell>{a.SignInTime ?? "-"}</TableCell>
                        <TableCell>{a.SignOutTime ?? "-"}</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 500, color: "#3e8ef7" }}>
                          {a.TotalHours ?? "-"}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Paper>

              {/* Total Hours */}
              <Typography sx={{ mt: 2, fontWeight: "bold", color: "#3e8ef7", textAlign: "right" }}>
                Total Hours: {empAttendance.reduce((sum, a) => sum + (a.TotalHours || 0), 0)}
              </Typography>
            </>
          )}
        </DialogContent>
        <DialogActions
          sx={{ display: "flex", justifyContent: "center", p: 2, bgcolor: "#f9f9f9" }}
        >
          <Button
            variant="contained"
            onClick={() => setOpenDialog(false)}
            sx={{ bgcolor: "#3e8ef7" }}
          >
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  </Box>
);

};

export default EmployeesReports;
