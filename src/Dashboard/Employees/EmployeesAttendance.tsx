import React, { useEffect, useMemo, useState } from "react";
import {
  Box, TextField, Button, Table, TableHead, TableRow, TableCell, TableBody,
  IconButton, Dialog, DialogTitle, DialogContent, DialogActions, Stack, Typography
} from "@mui/material";
import InfoIcon from "@mui/icons-material/Info";
import axios from "axios";
import Sidebar from "../../Components/Sidebar";

interface AttendanceRow {
  ID: number;
  EmpCode: string | null;
  FullName: string | null;
  SignInTime: string | null;   // ISO string from API
  SignOutTime: string | null;  // ISO string from API
  TotalHours: number | null;
  A_Date: string;              // date string
}

const fmtForInput = (iso?: string | null) => {
  if (!iso) return "";
  const d = new Date(iso);
  // format yyyy-MM-ddTHH:mm (local)
  const pad = (n: number) => String(n).padStart(2, "0");
  const yyyy = d.getFullYear();
  const mm = pad(d.getMonth() + 1);
  const dd = pad(d.getDate());
  const hh = pad(d.getHours());
  const mi = pad(d.getMinutes());
  return `${yyyy}-${mm}-${dd}T${hh}:${mi}`;
};

const calcHours = (inStr: string, outStr: string) => {
  try {
    const inDt = new Date(inStr).getTime();
    const outDt = new Date(outStr).getTime();
    if (isNaN(inDt) || isNaN(outDt) || outDt <= inDt) return 0;
    const mins = (outDt - inDt) / (1000 * 60);
    return Math.round((mins / 60) * 100) / 100; // 2 decimal
  } catch {
    return 0;
  }
};

const EmployeesAttendance: React.FC = () => {
  const [rows, setRows] = useState<AttendanceRow[]>([]);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<AttendanceRow | null>(null);
  const [editSignIn, setEditSignIn] = useState<string>("");
  const [editSignOut, setEditSignOut] = useState<string>("");
  const [monthlyHours, setMonthlyHours] = useState<number>(0);
  const [saving, setSaving] = useState(false);
  const [employees, setEmployees] = useState<AttendanceRow[]>([]); // all employees

  useEffect(() => {
  const fetchAllEmployees = async () => {
    try {
      const empRes = await axios.get("http://localhost:5000/api/employees/all");
      const todayRes = await axios.get("http://localhost:5000/api/attendance/today");

      const todayMap: Record<string, AttendanceRow> = {};
      todayRes.data.forEach((r: AttendanceRow) => {
        todayMap[r.EmpCode ?? ""] = r;
      });

      // Merge: if employee has attendance today, use that, else create placeholder

     const parseSqlDate = (dt?: string | null) => {
  if (!dt) return null;
  return new Date(dt.replace(" ", "T"));
};


     const merged = empRes.data.map((e: any) => ({
  ID: todayMap[e.EmpCode]?.ID ?? 0,
  EmpCode: e.EmpCode,
  FullName: e.FullName,
  SignInTime: parseSqlDate(todayMap[e.EmpCode]?.SignInTime),
SignOutTime: parseSqlDate(todayMap[e.EmpCode]?.SignOutTime),

  TotalHours: todayMap[e.EmpCode]?.TotalHours ?? 0,
  A_Date: todayMap[e.EmpCode]?.A_Date ?? new Date().toISOString().split("T")[0]
}));


      setRows(merged);
    } catch (err) {
      console.error(err);
    }
  };

  fetchAllEmployees();
}, []);

  const fetchToday = async () => {
    const res = await axios.get<AttendanceRow[]>("http://localhost:5000/api/attendance/today");
    setRows(res.data);
  };

  useEffect(() => {
    fetchToday();
  }, []);

  const filtered = useMemo(() => {
  const q = search.toLowerCase();
  return rows.filter(r =>
    (r.FullName ?? "").toLowerCase().includes(q) ||
    (r.EmpCode ?? "").toLowerCase().includes(q)
  );
}, [rows, search]);


  const markAttendance = async (EmpCode: string | null) => {
    if (!EmpCode) return;
    await axios.post("http://localhost:5000/api/attendance/mark", { EmpCode });
    await fetchToday();
  };

  const openDetails = async (row: AttendanceRow) => {
    setSelected(row);
    setEditSignIn(fmtForInput(row.SignInTime));
    setEditSignOut(fmtForInput(row.SignOutTime));

    // monthly total hours
    const today = new Date();
    // EmpID summary needs numeric EmpID, but /today query returns only attendance row with employee info
    // Agar tumhare backend summary endpoint EmpID leta hai, to yahan chhota tweak:
    // 1) Ya to /attendance/today me EmpID bhi return kara do
    // 2) Ya ek GET /employees/by-code/:code bana ke ID lao
    // Simplicity: quick fetch for ID by code:
    try {
      const emp = await axios.get<{ ID: number }[]>(
        `http://localhost:5000/api/employees/by-code/${row.EmpCode}`
      );
      const empId = emp.data?.[0]?.ID;
      if (empId) {
        const res = await axios.get<{ TotalHours: number }>(
          `http://localhost:5000/api/attendance/summary/${empId}/${today.getMonth() + 1}/${today.getFullYear()}`
        );
        setMonthlyHours(res.data?.TotalHours ?? 0);
      } else {
        setMonthlyHours(0);
      }
    } catch {
      setMonthlyHours(0);
    }
  };

  const saveEdits = async () => {
    if (!selected) return;
    if (!editSignIn || !editSignOut) return;

    setSaving(true);
    try {
      // PUT update times
      const res = await axios.put(
        `http://localhost:5000/api/attendance/update-times/${selected.ID}`,
        {
          SignInTime: editSignIn,
          SignOutTime: editSignOut,
        }
      );

      // Update the row in list for instant reflect
      const updated = res.data?.data as AttendanceRow | undefined;
      if (updated) {
        setRows(prev => prev.map(r => (r.ID === updated.ID ? updated : r)));
        setSelected(updated);
        setEditSignIn(fmtForInput(updated.SignInTime));
        setEditSignOut(fmtForInput(updated.SignOutTime));
      }

      // refresh list (optional; we already patched local state)
      // await fetchToday();
    } finally {
      setSaving(false);
    }
  };

  const livePreviewHours =
    editSignIn && editSignOut ? calcHours(editSignIn, editSignOut) : selected?.TotalHours ?? 0;

  return (
  <Box
    display="flex"
    minHeight="100vh"
    sx={{
      flexDirection: { xs: "column", md: "row" },
      bgcolor: "linear-gradient(135deg,#e3f0ff 0%,#f5f7fa 100%)"
    }}
  >
    {/* Sidebar */}
    <Sidebar />

    {/* Main */}
    <Box
      flex={1}
      p={{ xs: 1, sm: 3 }}
      overflow="auto"
      sx={{
        bgcolor: {
          xs: "rgba(255,255,255,0.98)",
          md: "linear-gradient(120deg,#f9fafd 60%,#eae7fc 100%)"
        },
        borderRadius: { xs: 0, md: 4 },
        boxShadow: { xs: 0, md: 6 },
        m: { xs: 0, md: 3 }
      }}
    >
      {/* Search */}
      <TextField
        label="Search by Name or Code"
        fullWidth
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        margin="normal"
        sx={{
          bgcolor: "#f5faff",
          borderRadius: 2,
          mb: 3,
          '& .MuiInputBase-root': { bgcolor: "#f9fdff" },
          '& label.Mui-focused': { color: "#3e8ef7" }
        }}
      />

      {/* Table: wrap in horizontal scroll for mobile */}
      <Box
        sx={{
          bgcolor: "rgba(255,255,255,0.95)",
          borderRadius: 4,
          boxShadow: 3,
          p: { xs: 1, sm: 2 },
          mb: 2,
          overflow: "auto",
          maxWidth: "100%"
        }}
      >
        <Table stickyHeader>
          <TableHead>
            <TableRow
              sx={{
                background: "linear-gradient(90deg, #cbf1ff 0%, #e1e1f9 100%)",
                "& th": {
                  fontWeight: 700,
                  color: "#3661b6"
                }
              }}
            >
              <TableCell>Code</TableCell>
              <TableCell>Name</TableCell>
              <TableCell>Sign In</TableCell>
              <TableCell>Sign Out</TableCell>
              <TableCell>Total Hours</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filtered.map((r) => (
              <TableRow
                key={r.ID}
                sx={{
                  transition: "background 0.2s",
                  "&:hover": { background: "#f0f6ff" }
                }}
              >
                <TableCell>{r.EmpCode ?? "-"}</TableCell>
                <TableCell>{r.FullName ?? "-"}</TableCell>
                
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
                <TableCell>{r.TotalHours ?? "-"}</TableCell>
                <TableCell>
                  {!r.SignInTime ? (
                    <Button
                      size="small"
                      variant="contained"
                      sx={{
                        background: "linear-gradient(90deg,#8fd7fa 50%,#3e8ef7 110%)",
                        color: "#fff",
                        borderRadius: 2,
                        px: 2,
                        fontWeight: 600,
                        boxShadow: 2,
                        mr: 1.5
                      }}
                      onClick={() => markAttendance(r.EmpCode)}
                    >
                      Sign In
                    </Button>
                  ) : !r.SignOutTime ? (
                    <Button
                      size="small"
                      variant="contained"
                      color="secondary"
                      sx={{
                        background: "linear-gradient(90deg,#fdb4b4 50%,#f76a6a 130%)",
                        color: "#fff",
                        borderRadius: 2,
                        px: 2,
                        fontWeight: 600,
                        boxShadow: 2,
                        mr: 1.5
                      }}
                      onClick={() => markAttendance(r.EmpCode)}
                    >
                      Sign Out
                    </Button>
                  ) : (
                    <Typography variant="body2" color="success.main" fontWeight={600}>
                      Done
                    </Typography>
                  )}
                  <IconButton
                    onClick={() => openDetails(r)}
                    aria-label="details"
                    sx={{
                      bgcolor: "#f5faff",
                      ml: 1,
                      '&:hover': { bgcolor: "#bae1fd" }
                    }}
                  >
                    <InfoIcon color="primary" />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Box>

      {/* Details / Edit Dialog */}
      <Dialog
        open={!!selected}
        onClose={() => setSelected(null)}
        fullWidth
        maxWidth="lg"
        PaperProps={{
          sx: {
            bgcolor: "linear-gradient(110deg,#e8f0fe 80%,#fceffe 100%)",
            backgroundBlendMode: "lighten",
            borderRadius: { xs: 2, md: 5 },
            boxShadow: 16,
            p: { xs: 0, sm: 2 }
          }
        }}
      >
        <DialogTitle sx={{
          background: "linear-gradient(90deg,#d0ecfc 60%,#e5d3f9 120%)",
          borderRadius: "8px 8px 0 0",
          px: 3,
          pt: 3,
          pb: 2,
          color: "#3e4a75"
        }}>
          {selected?.FullName} <span style={{ color: "#5B8DEF" }}>({selected?.EmpCode})</span> — Attendance Details
        </DialogTitle>
        <DialogContent>
          <Stack spacing={3} mt={2}>
            <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
              <TextField
                label="Sign In"
                type="datetime-local"
                fullWidth
                InputLabelProps={{ shrink: true }}
                value={editSignIn}
                onChange={(e) => setEditSignIn(e.target.value)}
                sx={{
                  bgcolor: "#f5faff",
                  borderRadius: 2
                }}
              />
              <TextField
                label="Sign Out"
                type="datetime-local"
                fullWidth
                InputLabelProps={{ shrink: true }}
                value={editSignOut}
                onChange={(e) => setEditSignOut(e.target.value)}
                sx={{
                  bgcolor: "#f5faff",
                  borderRadius: 2
                }}
              />
            </Stack>
            <Stack
              direction={{ xs: "column", sm: "row" }}
              spacing={2}
              alignItems="center"
              sx={{
                bgcolor: "#f7faff",
                borderRadius: 2,
                py: 1,
                px: 2
              }}
            >
              <Typography variant="body1" color="primary.main">
                <b>Today (preview):</b> {livePreviewHours} hrs
              </Typography>
              <Typography variant="body1" color="#9c27b0">
                <b>Month total:</b> {monthlyHours} hrs
              </Typography>
            </Stack>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ pb: 2, pr: 3 }}>
          <Button onClick={() => setSelected(null)}>Close</Button>
          <Button
            variant="contained"
            disabled={saving}
            onClick={saveEdits}
            sx={{
              bgcolor: "linear-gradient(90deg,#3e8ef7 30%,#8f5de8 110%)",
              color: "#fff",
              fontWeight: 700,
              borderRadius: 2,
              px: 3,
              boxShadow: 2,
              '&:hover': { bgcolor: "#4ec6e0" }
            }}
          >
            {saving ? "Saving..." : "Save Changes"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  </Box>
);

};

export default EmployeesAttendance;
