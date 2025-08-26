import React, { useEffect, useState } from "react";
import {
  Box,
  Paper,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  useTheme,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import Sidebar from "../../Components/Sidebar";
import axios from "axios";
import { QRCodeCanvas } from "qrcode.react"; 
// or: import { QRCodeSVG } from "qrcode.react";



interface Employee {
  ID: number;
  EmpCode: string;
  title: string;
  FullName: string;
  DOB: string;
  PAddress: string;
  LAddress: string;
  State: string;
  Country: string;
  City: string;
  Email: string;
  Contact1: string;
  Contact2: string;
  UID: string;
  PanNo: string;
  AcNo: string;
  PassportNo: string;
  PassportExpiry: string;
  VisaExpiry: string;
  RefName1: string;
  Designation: string;
  DOJ: string;
  Salary: number;
  ImageURL: string;
  Client_ID: string;
  Branch_ID: string;
}

const EmployeeList: React.FC = () => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [filteredEmployees, setFilteredEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [qrDialogOpen, setQrDialogOpen] = useState(false); // ✅ Added state
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const theme = useTheme();

  const maleCount = employees.filter(emp => emp.title?.toLowerCase() === "mr").length;
  const femaleCount = employees.filter(emp => emp.title?.toLowerCase() === "ms" || emp.title?.toLowerCase() === "mrs").length;

  const handleQrClick = (employee: Employee) => {
    setSelectedEmployee(employee);
    setQrDialogOpen(true);
  };

  const fetchEmployees = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/employees/fetch");
      setEmployees(res.data);
      setFilteredEmployees(res.data);
      setLoading(false);
    } catch (err) {
      console.error("Error fetching employees:", err);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  useEffect(() => {
    const term = searchTerm.toLowerCase();
    const filtered = employees.filter((emp) =>
      (emp.FullName?.toLowerCase() || "").includes(term) ||
      (emp.EmpCode?.toLowerCase() || "").includes(term) ||
      (emp.Designation?.toLowerCase() || "").includes(term)
    );
    setFilteredEmployees(filtered);
  }, [searchTerm, employees]);

  const handleEditClick = (employee: Employee) => {
    setSelectedEmployee(employee);
    setEditDialogOpen(true);
  };

  const handleEditChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  if (selectedEmployee) {
    const value = e.target.name === "Salary" ? Number(e.target.value) : e.target.value;
    setSelectedEmployee({ ...selectedEmployee, [e.target.name]: value });
  }
};
const isSaveDisabled = !selectedEmployee?.FullName || !selectedEmployee?.EmpCode;

  const handleEditSave = async () => {
    if (selectedEmployee) {
      try {
        await axios.put(`http://localhost:5000/api/employees/edit/${selectedEmployee.ID}`, selectedEmployee);
        setEditDialogOpen(false);
        fetchEmployees(); // Refresh list
      } catch (err) {
        console.error("Error updating employee:", err);
      }
    }
  };

  return (
  <Box
    sx={{
      display: "flex",
      minHeight: "100vh",
      bgcolor: "linear-gradient(135deg,#f5f7fa 0%, #c3dafe 100%)",
      flexDirection: { xs: "column", md: "row" }, // responsive direction
    }}
  >
    <Sidebar />

    <Box
      sx={{
        flexGrow: 1,
        p: { xs: 1.5, sm: 3, md: 5 },
        overflowY: "auto",
        background: {
          xs: "linear-gradient(120deg, #fafbfc 60%, #f7e8ff 100%)",
          md: "linear-gradient(120deg, #fafbfc 75%, #e1f8f5 100%)"
        },
        borderRadius: { xs: 0, md: 6 },
        boxShadow: 4,
        m: { xs: 0, md: 3 }
      }}
    >
      <Typography
        variant="h4"
        fontWeight={700}
        gutterBottom
        color="primary"
        ml={{ xs: 0, sm: 5 }}
        sx={{
          background: "linear-gradient(90deg, #1264FA 30%, #4EC6E0 80%)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
        }}
      >
        Employee List
      </Typography>

      <TextField
        label="Search by Name, Code or Designation"
        variant="outlined"
        fullWidth
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        sx={{
          mb: 3,
          bgcolor: "#ffffffdd",
          borderRadius: 2,
          boxShadow: { xs: 1, sm: 2 },
          '& label.Mui-focused': {
            color: "#605DEC"
          }
        }}
      />

      {/* Summary Cards */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr 1fr", sm: "1fr 1fr 1fr 1fr" },
          gap: { xs: 1.5, sm: 3 },
          mb: 3,
          mt: 2,
        }}
      >
        <Paper elevation={3}
          sx={{
            p: 2,
            textAlign: "center",
            borderRadius: 3,
            background: "linear-gradient(120deg, #bbdefb 65%, #c3dafe 120%)",
            boxShadow: "0px 2px 8px 2px #e3e7ff"
          }}>
          <Typography variant="subtitle2" color="text.secondary">Total Employees</Typography>
          <Typography variant="h5" fontWeight={700}>{employees.length}</Typography>
        </Paper>

        <Paper elevation={3}
          sx={{
            p: 2,
            textAlign: "center",
            borderRadius: 3,
            background: "linear-gradient(to right, #cfffd3, #68e1fd)",
            boxShadow: "0px 2px 8px 2px #e0f7fa"
          }}>
          <Typography variant="subtitle2" color="text.secondary">Male</Typography>
          <Typography variant="h5" fontWeight={700}>{maleCount}</Typography>
        </Paper>

        <Paper elevation={3}
          sx={{
            p: 2,
            textAlign: "center",
            borderRadius: 3,
            background: "linear-gradient(to right, #ffe0ec 60%, #fff9e0 120%)",
            boxShadow: "0px 2px 8px 2px #ffe0e5"
          }}>
          <Typography variant="subtitle2" color="text.secondary">Female</Typography>
          <Typography variant="h5" fontWeight={700}>{femaleCount}</Typography>
        </Paper>

        <Paper elevation={3}
          sx={{
            p: 2,
            textAlign: "center",
            borderRadius: 3,
            background: "linear-gradient(90deg, #e0cfff 65%, #e0f7fa 160%)",
            boxShadow: "0px 2px 8px 2px #ece0ff"
          }}>
          <Typography variant="subtitle2" color="text.secondary">Other</Typography>
          <Typography variant="h5" fontWeight={700}>{employees.length - maleCount - femaleCount}</Typography>
        </Paper>
      </Box>

      {loading ? (
        <Typography align="center">Loading...</Typography>
      ) : (
        <TableContainer
          component={Paper}
          elevation={4}
          sx={{
            borderRadius: 4,
            maxHeight: "67vh",
            boxShadow: "0 4px 20px 0 #e3eefa",
            background: "rgba(255,255,255,0.97)"
          }}
        >
          <Table stickyHeader>
            <TableHead>
              <TableRow sx={{
                bgcolor: "linear-gradient(90deg, #e3f2fd 0%, #f3e8fd 100%)"
              }}>
                <TableCell>ID</TableCell>
                <TableCell>Emp Code</TableCell>
                <TableCell>Full Name</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Designation</TableCell>
                <TableCell>Salary</TableCell>
                <TableCell>Edit</TableCell>
                <TableCell>QR</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredEmployees.map((emp) => (
                <TableRow
                  key={emp.ID}
                  hover
                  sx={{
                    '&:hover': { background: "#f0f6ff" },
                    transition: "background 0.2s"
                  }}
                >
                  <TableCell>{emp.ID || "—"}</TableCell>
                  <TableCell>{emp.EmpCode || "—"}</TableCell>
                  <TableCell>{emp.FullName || "—"}</TableCell>
                  <TableCell sx={{ maxWidth: 120, overflow: "hidden", textOverflow: "ellipsis" }}>{emp.Email || "—"}</TableCell>
                  <TableCell>{emp.Designation || "—"}</TableCell>
                  <TableCell>
                    {emp.Salary != null
                      ? <span style={{ color: "#2ab573", fontWeight: 600 }}>{emp.Salary}</span>
                      : "—"}
                  </TableCell>
                  <TableCell>
                    <IconButton color="primary" onClick={() => handleEditClick(emp)} sx={{
                      bgcolor: "#f6f8fa",
                      borderRadius: 2,
                      '&:hover': { bgcolor: "#b3e3ff" }
                    }}>
                      <EditIcon />
                    </IconButton>
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="outlined"
                      size="small"
                      sx={{
                        borderRadius: 2,
                        bgcolor: "#f7fafc",
                        borderColor: "#b3d6fa",
                        color: "#556eee",
                        '&:hover': {
                          bgcolor: "#e3f2fd",
                          borderColor: "#1264FA",
                          color: "#1264FA"
                        }
                      }}
                      onClick={() => handleQrClick(emp)}
                    >
                      Show QR
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* Edit Dialog */}
      <Dialog open={editDialogOpen} onClose={() => setEditDialogOpen(false)} fullWidth maxWidth="md">
  <DialogTitle sx={{ fontWeight: 700, background: "linear-gradient(90deg,#e0f7fa 40%, #f3e8fd 130%)", mb: 1 }}>
    Edit Employee
  </DialogTitle>
  <DialogContent dividers>
    {selectedEmployee && (
      <Box display="grid" gridTemplateColumns={{ xs: "1fr", sm: "1fr 1fr" }} gap={2}>
        <TextField label="Full Name" name="FullName" value={selectedEmployee.FullName} onChange={handleEditChange} fullWidth />
        <TextField label="Emp Code" name="EmpCode" value={selectedEmployee.EmpCode} onChange={handleEditChange} fullWidth />
        <TextField label="Email" name="Email" value={selectedEmployee.Email} onChange={handleEditChange} fullWidth />
        <TextField label="Designation" name="Designation" value={selectedEmployee.Designation} onChange={handleEditChange} fullWidth />
        <TextField label="Salary" name="Salary" type="number" value={selectedEmployee.Salary ?? ""} onChange={handleEditChange} fullWidth />
        <TextField label="Contact 1" name="Contact1" value={selectedEmployee.Contact1} onChange={handleEditChange} fullWidth />
        <TextField label="Contact 2" name="Contact2" value={selectedEmployee.Contact2} onChange={handleEditChange} fullWidth />
        <TextField label="City" name="City" value={selectedEmployee.City} onChange={handleEditChange} fullWidth />
        <TextField label="State" name="State" value={selectedEmployee.State} onChange={handleEditChange} fullWidth />
      </Box>
    )}
  </DialogContent>
  <DialogActions sx={{ p: 2, bgcolor: "#f6fafd" }}>
    <Button onClick={() => setEditDialogOpen(false)}>Cancel</Button>
    <Button variant="contained" onClick={handleEditSave} disabled={isSaveDisabled} sx={{ bgcolor: "#5b56e9", color: "#fff", '&:hover': { bgcolor: "#8176f7" }}}>
      Save Changes
    </Button>
  </DialogActions>
</Dialog>


      {/* QR Dialog */}
      <Dialog open={qrDialogOpen} onClose={() => setQrDialogOpen(false)}>
        <DialogTitle
          sx={{
            fontWeight: 700,
            background: "linear-gradient(90deg,#e0f7fa 40%, #f3e8fd 130%)"
          }}
        >Employee QR Code</DialogTitle>
        <DialogContent sx={{ textAlign: "center", p: { xs: 1, sm: 3 } }}>
          {selectedEmployee && (
            <QRCodeCanvas
              value={JSON.stringify({
                ID: selectedEmployee.ID,
                EmpCode: selectedEmployee.EmpCode,
                FullName: selectedEmployee.FullName,
                Email: selectedEmployee.Email,
              })}
              size={200}
              level="H"
              includeMargin={true}
            />
          )}
          <Typography variant="subtitle1" mt={2}>
            {selectedEmployee?.FullName} ({selectedEmployee?.EmpCode})
          </Typography>
        </DialogContent>
        <DialogActions sx={{ bgcolor: "#f6fafd" }}>
          <Button onClick={() => setQrDialogOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  </Box>
);
};

export default EmployeeList;
