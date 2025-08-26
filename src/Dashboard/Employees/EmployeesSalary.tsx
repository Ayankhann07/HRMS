import React, { useEffect, useState } from "react";
import {
  Box, Typography, Select, MenuItem, FormControl, InputLabel,
  TextField, Button, Paper, Table, TableHead, TableRow, TableCell, TableBody, Tabs, Tab, Autocomplete
} from "@mui/material";
import axios from "axios";
import Sidebar from "../../Components/Sidebar";

interface Employee {
  ID: number;
  FullName: string;
  EmpCode: string;
   Salary: number;
}

interface SalaryHistory {
  ID: number;
  Paid_salary: number;
  MonthYear: string;
  Given_date: string;
  SalaryType: string;
  Currency: string;
  EmpID: string;
  FullName: string;
  
}

const API_BASE = "http://localhost:5000/api";

const EmployeesSalary: React.FC = () => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [selectedEmp, setSelectedEmp] = useState<number | "">("");
  const [salaryType, setSalaryType] = useState<"monthly" | "hourly">("monthly");
  const [currency, setCurrency] = useState("INR");
  const [monthlySalary, setMonthlySalary] = useState<number>(0);

  const [hourlyRate, setHourlyRate] = useState<number>(200);
  const [period, setPeriod] = useState<"week" | "month">("week");
  const [selectedMonth, setSelectedMonth] = useState<number>(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear());
  const [totalHours, setTotalHours] = useState<number>(0);
  const [calculatedSalary, setCalculatedSalary] = useState<number>(0);
  const [filterEmpID, setFilterEmpID] = useState<number | null>(null);
  const [filterStartDate, setFilterStartDate] = useState<string>("");
  const [filterEndDate, setFilterEndDate] = useState<string>("");

const handleFilter = async () => {
  try {
    // Build query params dynamically depending on filters
    const params: any = {};
    if (filterEmpID) params.empID = filterEmpID;
    if (filterStartDate) params.startDate = filterStartDate;
    if (filterEndDate) params.endDate = filterEndDate;

    const query = new URLSearchParams(params).toString();

    const res = await axios.get(`${API_BASE}/salary/history/all?${query}`);
    setAllSalaryHistory(res.data);
  } catch (err) {
    console.error("Error filtering salary history:", err);
  }
};

const handleResetFilter = () => {
  setFilterEmpID(null);
  setFilterStartDate("");
  setFilterEndDate("");
  fetchAllSalaryHistory(); // reload all data without filters
};
  const [tab, setTab] = useState<"pay" | "list">("pay");
  const [allSalaryHistory, setAllSalaryHistory] = useState<SalaryHistory[]>([]);

  // Fetch employees
  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        const res = await axios.get(`${API_BASE}/employees/fetch`);
        setEmployees(res.data);
      } catch (err) {
        console.error("Error fetching employees:", err);
      }
    };
    fetchEmployees();
  }, []);

  // Fetch total hours when selected employee changes (hourly)
const fetchHours = async () => {
    if (!selectedEmp) return;
    const res = await axios.get(
      `http://localhost:5000/api/attendance/summary/${selectedEmp}/${selectedMonth}/${selectedYear}?period=${period}`
    );
    setTotalHours(res.data.TotalHours || 0);
  };

  useEffect(() => {
    if (salaryType === "hourly") {
      fetchHours();
    }
  }, [selectedEmp, period, selectedMonth, selectedYear]);

  useEffect(() => {
    if (salaryType === "hourly") {
      setCalculatedSalary(totalHours * hourlyRate);
    } else {
      setCalculatedSalary(monthlySalary);
    }
  }, [salaryType, hourlyRate, totalHours, monthlySalary]);

  // Pay Salary
  const handlePay = async () => {
    if (!selectedEmp) return;

    try {
      const payload = {
        
        EmpID: selectedEmp,
        SalaryType: salaryType,
        Amount: calculatedSalary,
        Currency: currency,
        Period: `${selectedYear}-${selectedMonth.toString().padStart(2, "0")}`,
        TA: 0,
        DA: 0,
        HRA: 0,
        Total_advance: 0,
        EPF: 0
      };
      await axios.post(`${API_BASE}/salary/pay`, payload);
      alert("Salary Paid Successfully!");
      fetchAllSalaryHistory(); // refresh the salary list
    } catch (err) {
      console.error("Error paying salary:", err);
      alert("Failed to pay salary.");
    }
  };

  const fetchAllSalaryHistory = async () => {
    try {
      const res = await axios.get(`${API_BASE}/salary/history/all`);
      setAllSalaryHistory(res.data);
    } catch (err) {
      console.error("Error fetching salary history:", err);
    }
  };
  const handleEmployeeChange = (empId: number | null) => {
  if (empId === null) {
    // Reset if nothing is selected
    setSelectedEmp(0);
    setMonthlySalary(0);
    return;
  }

  setSelectedEmp(empId);

  // Find the selected employee from the employees array
  const emp = employees.find((e) => e.ID === empId);

  if (emp) {
    setMonthlySalary(emp.Salary); // auto-fill monthly salary
  } else {
    setMonthlySalary(0); // fallback if not found
  }
};


return (
    <Box
      display="flex"
      minHeight="100vh"
      sx={{
        flexDirection: { xs: "column", md: "row" },
        bgcolor: "linear-gradient(120deg,#e3f0ff 0%,#f7f7fa 100%)",
        fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
      }}
    >
      <Sidebar />

        <Box
          flex={1}
          p={{ xs: 2, sm: 4 }}
          overflow="auto"
          sx={{
            bgcolor: {
              xs: "rgba(255,255,255,0.98)",
              md: "linear-gradient(120deg,#f9fafd 70%,#efe7fc 100%)",
            },
            borderRadius: { xs: 0, md: 5 },
            boxShadow: { xs: 1, md: 10 },
            m: { xs: 0, md: 4 },
          }}
        >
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
            Employee Salary Management
          </Typography>

          <Tabs
            value={tab}
            onChange={(e, val) => setTab(val)}
            sx={{
              mb: 4,
              ".MuiTabs-flexContainer": { gap: 2 },
              ".MuiTab-root": {
                fontWeight: 700,
                borderRadius: 3,
                transition: "background 0.3s ease",
                fontSize: { xs: "1rem", sm: "1.1rem" },
                padding: { xs: "8px 12px", sm: "10px 16px" },
                textTransform: "none",
                color: "#5a5a5a",
              },
              ".Mui-selected": {
                background:
                  "linear-gradient(90deg,#8fd7fa 40%,#ba68c8 120%) !important",
                color: "#fff !important",
                boxShadow: "0 6px 14px rgba(75, 115, 240, 0.5)",
              },
              ".MuiTabs-indicator": { display: "none" },
            }}
          >
            <Tab value="pay" label="Pay Salary" />
            <Tab value="list" label="Paid Salary List" onClick={fetchAllSalaryHistory} />
          </Tabs>

          {tab === "pay" && (
            <Box
              sx={{
                p: { xs: 2, sm: 3 },
                background: "linear-gradient(120deg,#f5faff 80%,#fcefff 120%)",
                borderRadius: 4,
                boxShadow: 5,
                mb: 3,
              }}
            >
              <Autocomplete
                fullWidth
                options={employees}
                getOptionLabel={(option) => `${option.FullName} (${option.EmpCode})`}
                value={employees.find((emp) => emp.ID === selectedEmp) || null}
                onChange={(event, newValue) => handleEmployeeChange(newValue ? newValue.ID : null)}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Select Employee"
                    margin="normal"
                    sx={{
                      bgcolor: "#f5faff",
                      borderRadius: 3,
                      "& .MuiOutlinedInput-root": {
                        paddingRight: "12px",
                      },
                      "& .MuiInputLabel-root": {
                        color: "#3e8ef7",
                        fontWeight: 600,
                      },
                      "& .MuiOutlinedInput-notchedOutline": {
                        borderColor: "#9fcfff",
                      },
                      "&:hover .MuiOutlinedInput-notchedOutline": {
                        borderColor: "#72a3ff",
                      },
                      "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                        borderColor: "#3e8ef7",
                        borderWidth: 2,
                      },
                    }}
                  />
                )}
              />

              <FormControl fullWidth margin="normal" sx={{ bgcolor: "#f5faff", borderRadius: 3 }}>
                <InputLabel id="currency-label">Currency</InputLabel>
                <Select
                  labelId="currency-label"
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  label="Currency"
                  sx={{ bgcolor: "#fff", borderRadius: 2 }}
                >
                  <MenuItem value="INR">₹ INR</MenuItem>
                  <MenuItem value="USD">$ USD</MenuItem>
                  <MenuItem value="AED">AED</MenuItem>
                </Select>
              </FormControl>

              <FormControl fullWidth margin="normal" sx={{ bgcolor: "#f5faff", borderRadius: 3 }}>
                <InputLabel id="salary-type-label">Salary Type</InputLabel>
                <Select
                  labelId="salary-type-label"
                  value={salaryType}
                  onChange={(e) => setSalaryType(e.target.value)}
                  label="Salary Type"
                  sx={{ bgcolor: "#fff", borderRadius: 2 }}
                >
                  <MenuItem value="monthly">Monthly</MenuItem>
                  <MenuItem value="hourly">Hourly</MenuItem>
                </Select>
              </FormControl>

              {salaryType === "monthly" && (
                <TextField
                  label="Monthly Salary"
                  type="number"
                  fullWidth
                  margin="normal"
                  value={monthlySalary}
                  onChange={(e) => setMonthlySalary(Number(e.target.value))}
                  sx={{ bgcolor: "#f9fdff", borderRadius: 3 }}
                />
              )}

              {salaryType === "hourly" && (
                <Paper
                  elevation={0}
                  sx={{
                    p: { xs: 2, sm: 3 },
                    mt: 3,
                    background: "linear-gradient(90deg,#fdf6fb 60%,#e3f0ff 120%)",
                    borderRadius: 3,
                  }}
                >
                  <FormControl fullWidth margin="normal" sx={{ bgcolor: "#f5faff", borderRadius: 3 }}>
                    <InputLabel id="period-label">Period</InputLabel>
                    <Select
                      labelId="period-label"
                      value={period}
                      onChange={(e) => setPeriod(e.target.value)}
                      label="Period"
                      sx={{ bgcolor: "#fff", borderRadius: 2 }}
                    >
                      <MenuItem value="week">Last Week</MenuItem>
                      <MenuItem value="month">This Month</MenuItem>
                    </Select>
                  </FormControl>

                  <TextField
                    label="Month (1-12)"
                    type="number"
                    fullWidth
                    margin="normal"
                    value={selectedMonth}
                    onChange={(e) => setSelectedMonth(Number(e.target.value))}
                    sx={{ bgcolor: "#f9fdff", borderRadius: 3 }}
                  />
                  <TextField
                    label="Year"
                    type="number"
                    fullWidth
                    margin="normal"
                    value={selectedYear}
                    onChange={(e) => setSelectedYear(Number(e.target.value))}
                    sx={{ bgcolor: "#f9fdff", borderRadius: 3 }}
                  />
                  <TextField
                    label="Hourly Rate"
                    type="number"
                    fullWidth
                    margin="normal"
                    value={hourlyRate}
                    onChange={(e) => setHourlyRate(Number(e.target.value))}
                    sx={{ bgcolor: "#f9fdff", borderRadius: 3 }}
                  />

                  <Typography mt={2}>
                    Total Hours: <b>{totalHours}</b>
                  </Typography>
                  <Typography>
                    Calculated Salary: <b>{calculatedSalary} {currency}</b>
                  </Typography>
                </Paper>
              )}

              <Box textAlign="right">
                <Button
                  variant="contained"
                  sx={{
                    mt: 4,
                    px: 5,
                    py: 1.75,
                    borderRadius: 3,
                    boxShadow: 3,
                    fontWeight: 700,
                    background: "linear-gradient(90deg,#3e8ef7 10%,#8f5de8 120%)",
                    color: "#fff",
                    "&:hover": { background: "#6b79fb" },
                  }}
                  onClick={handlePay}
                  disabled={!selectedEmp}
                >
                  Pay Salary
                </Button>
              </Box>
            </Box>
          )}

          {tab === "list" && (
      <Paper
        elevation={4}
        sx={{
          mt: 4,
          p: { xs: 2, sm: 3 },
          background: "linear-gradient(90deg,#f5faff 70%,#fcefff 100%)",
          borderRadius: 4,
          boxShadow: 3,
          overflowX: "auto",
        }}
      >
        {/* Filters Container */}
        <Box display="flex" flexWrap="wrap" gap={2} mb={3} alignItems="center">
          {/* Employee Search */}
          <Autocomplete
            sx={{ minWidth: 240, flexGrow: 1, maxWidth: 300 }}
            options={employees}
            getOptionLabel={(option) => `${option.FullName} (${option.EmpCode})`}
            value={employees.find((emp) => emp.ID === filterEmpID) || null}
            onChange={(e, newValue) => setFilterEmpID(newValue ? newValue.ID : null)}
            renderInput={(params) => (
              <TextField {...params} label="Filter by Employee" size="small" />
            )}
            clearOnEscape
            isOptionEqualToValue={(option, value) => option.ID === value.ID}
          />

          {/* Start Date */}
          <TextField
            label="Start Date"
            type="date"
            size="small"
            sx={{ maxWidth: 160 }}
            InputLabelProps={{ shrink: true }}
            value={filterStartDate}
            onChange={(e) => setFilterStartDate(e.target.value)}
          />

          {/* End Date */}
          <TextField
            label="End Date"
            type="date"
            size="small"
            sx={{ maxWidth: 160 }}
            InputLabelProps={{ shrink: true }}
            value={filterEndDate}
            onChange={(e) => setFilterEndDate(e.target.value)}
          />

          {/* Filter button */}
          <Button variant="contained" onClick={handleFilter} sx={{ px: 3, whiteSpace: "nowrap" }}>
            Filter
          </Button>

          {/* Reset button */}
          <Button variant="outlined" color="secondary" onClick={handleResetFilter} sx={{ px: 3 }}>
            Reset
          </Button>
        </Box>

        <Table stickyHeader sx={{ minWidth: 750 }}>
          <TableHead>
            <TableRow sx={{ bgcolor: "#e1eafe" }}>
              {[
                "Name",
                "EmpID",
                "Paid Salary",
                "Month-Year",
                "Type",
                "Currency",
                "Given Date",
              ].map((header) => (
                <TableCell
                  key={header}
                  sx={{ fontWeight: 700, color: "#4e5feb", whiteSpace: "nowrap" }}
                >
                  {header}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {allSalaryHistory.map((s) => (
              <TableRow
                key={s.ID}
                sx={{
                  "&:hover": { background: "#f0f6ff" },
                  transition: "background 0.2s",
                  cursor: "default",
                }}
              >
                <TableCell>{s.FullName}</TableCell>
                <TableCell>{s.EmpID}</TableCell>
                <TableCell>{s.Paid_salary}</TableCell>
                <TableCell>{s.MonthYear}</TableCell>
                <TableCell>{s.SalaryType || "-"}</TableCell>
                <TableCell>{s.Currency || "-"}</TableCell>
                <TableCell>{new Date(s.Given_date).toLocaleDateString()}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>
    )}
        </Box>
    </Box>
);
};

export default EmployeesSalary;
