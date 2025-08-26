import React, { useState, useEffect } from "react";
import {
  TextField,
  Button,
  Paper,
  Typography,
  Box,
  Avatar,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from "@mui/material";
import axios from "axios";
import Sidebar from "../../Components/Sidebar";
import { SelectChangeEvent } from "@mui/material/Select";

const AddEmployees: React.FC = () => {
  const [formData, setFormData] = useState({
    EmpCode: "",
    title: "",
    FullName: "",
    DOB: "",
    PAddress: "",
    LAddress: "",
    State: "",
    Country: "",
    City: "",
    Email: "",
    Contact1: "",
    Contact2: "",
    ImageURL: "",
    UID: "",
    PanNo: "",
    AcNo: "",
    PassportNo: "",
    PassportExpiry: "",
    VisaExpiry: "",
    RefName1: "",
    Designation: "",
    DOJ: "",
    Salary: "",
    Client_ID: "C001", // static
    Branch_ID: "B001", // static
  });

  // ✅ Country / State / City Data
  const [countries, setCountries] = useState<any[]>([]);
  const [states, setStates] = useState<any[]>([]);
  const [cities, setCities] = useState<any[]>([]);

  // ✅ Load countries on mount
  useEffect(() => {
    axios
      .get("https://countriesnow.space/api/v0.1/countries/positions")
      .then((res) => setCountries(res.data.data))
      .catch((err) => console.error(err));
  }, []);

  // ✅ Handles both TextField & Select changes
  const handleChange = (
    e:
      | React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
      | SelectChangeEvent
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // ✅ Handle Country Change
  const handleCountryChange = (e: SelectChangeEvent) => {
    const country = e.target.value;
    setFormData((prev) => ({
      ...prev,
      Country: country,
      State: "",
      City: "",
    }));
    setCities([]);

    axios
      .post("https://countriesnow.space/api/v0.1/countries/states", {
        country,
      })
      .then((res) => setStates(res.data.data.states || []))
      .catch((err) => console.error(err));
  };

  // ✅ Handle State Change
  const handleStateChange = (e: SelectChangeEvent) => {
    const state = e.target.value;
    setFormData((prev) => ({ ...prev, State: state, City: "" }));

    axios
      .post("https://countriesnow.space/api/v0.1/countries/state/cities", {
        country: formData.Country,
        state,
      })
      .then((res) => setCities(res.data.data || []))
      .catch((err) => console.error(err));
  };

  // ✅ Handle City Change
  const handleCityChange = (e: SelectChangeEvent) => {
    setFormData((prev) => ({ ...prev, City: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await axios.post(
        "http://localhost:5000/api/employees/add",
        formData
      );
      alert("✅ Employee added successfully!");
      console.log(res.data);
    } catch (err) {
      console.error(err);
      alert("❌ Error adding employee");
    }
  };

  return (
  <Box
    sx={{
      display: "flex",
      minHeight: "100vh",
      bgcolor: {
        xs: "linear-gradient(135deg,#f5f7fa 0%,#e3f0ff 100%)",
        md: "linear-gradient(120deg,#f5f7fa 0%,#ede7f6 80%)"
      },
      flexDirection: { xs: "column", md: "row" }
    }}
  >
    {/* Sidebar */}
    <Sidebar />

    {/* Main Content */}
    <Box
      component={Paper}
      elevation={4}
      sx={{
        flexGrow: 1,
        p: { xs: 2, sm: 4, md: 5 },
        overflowY: "auto",
        borderRadius: { xs: 0, md: 5 },
        bgcolor: "rgba(255,255,255,0.96)",
        boxShadow: { xs: 2, md: 8 },
        m: { xs: 0, md: 3 }
      }}
    >
      <Typography
        variant="h4"
        fontWeight={700}
        gutterBottom
        sx={{
          background: "linear-gradient(90deg,#3e8ef7 0%,#9f8bf7 100%)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          ml: { xs: 0, sm: 3 }
        }}
      >
        Add Employee
      </Typography>

      {/* Photo Section */}
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          mb: 4,
          p: { xs: 2, sm: 3 },
          borderRadius: 3,
          background: "linear-gradient(120deg,#f0f4f8 80%,#d2ecfa 100%)",
          boxShadow: 2,
        }}
      >
        <Avatar
          sx={{
            width: 110,
            height: 110,
            mb: 2,
            boxShadow: 3,
            bgcolor: "#cee8fa",
            border: "3px solid #8fa4ef"
          }}
          src={formData.ImageURL}
          alt="Profile"
        />
        <Button
          variant="contained"
          color="secondary"
          component="label"
          sx={{
            bgcolor: "linear-gradient(90deg,#42a5f5 0%,#ba68c8 110%)",
            color: "#fff",
            mt: 1,
            borderRadius: 2,
            fontWeight: 600,
            px: 3,
            '&:hover': { bgcolor: "#6b79fb" }
          }}
        >
          Upload Photo
          <input
            hidden
            type="file"
            accept="image/*"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                setFormData((prev) => ({
                  ...prev,
                  ImageURL: URL.createObjectURL(file),
                }));
              }
            }}
          />
        </Button>
      </Box>

      {/* Form */}
      <form onSubmit={handleSubmit}>
        <Box
          display="grid"
          gridTemplateColumns={{
            xs: "1fr",
            sm: "1fr 1fr"
          }}
          gap={2}
        >
          <TextField
            label="Employee Code"
            name="EmpCode"
            fullWidth
            value={formData.EmpCode}
            onChange={handleChange}
            required
            sx={{
              bgcolor: "#f5faff",
              borderRadius: 2
            }}
          />

          <FormControl fullWidth required sx={{ bgcolor: "#f5faff", borderRadius: 2 }}>
            <InputLabel id="title-label">Title</InputLabel>
            <Select
              labelId="title-label"
              id="title"
              name="title"
              value={formData.title}
              onChange={handleChange}
              sx={{ bgcolor: "#fff" }}
            >
              <MenuItem value="Mr">Mr</MenuItem>
              <MenuItem value="Mrs">Mrs</MenuItem>
              <MenuItem value="Miss">Miss</MenuItem>
            </Select>
          </FormControl>

          <TextField
            label="Full Name"
            name="FullName"
            fullWidth
            value={formData.FullName}
            onChange={handleChange}
            required
            sx={{ bgcolor: "#f5faff", borderRadius: 2 }}
          />

          <TextField
            type="date"
            label="Date of Birth"
            name="DOB"
            fullWidth
            InputLabelProps={{ shrink: true }}
            value={formData.DOB}
            onChange={handleChange}
            sx={{ bgcolor: "#f5faff", borderRadius: 2 }}
          />

          <TextField
            label="Permanent Address"
            name="PAddress"
            fullWidth
            multiline
            rows={2}
            value={formData.PAddress}
            onChange={handleChange}
            sx={{ bgcolor: "#f9fdff", borderRadius: 2 }}
          />
          <TextField
            label="Local Address"
            name="LAddress"
            fullWidth
            multiline
            rows={2}
            value={formData.LAddress}
            onChange={handleChange}
            sx={{ bgcolor: "#f9fdff", borderRadius: 2 }}
          />

          <FormControl fullWidth sx={{ bgcolor: "#f5faff", borderRadius: 2 }}>
            <InputLabel>Country</InputLabel>
            <Select
              name="Country"
              value={formData.Country}
              onChange={handleCountryChange}
            >
              {countries.map((c) => (
                <MenuItem key={c.name} value={c.name}>{c.name}</MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl fullWidth disabled={!states.length} sx={{ bgcolor: "#f5faff", borderRadius: 2 }}>
            <InputLabel>State</InputLabel>
            <Select
              name="State"
              value={formData.State}
              onChange={handleStateChange}
            >
              {states.map((s) => (
                <MenuItem key={s.name} value={s.name}>{s.name}</MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl fullWidth disabled={!cities.length} sx={{ bgcolor: "#f5faff", borderRadius: 2 }}>
            <InputLabel>City</InputLabel>
            <Select
              name="City"
              value={formData.City}
              onChange={handleCityChange}
            >
              {cities.map((city, i) => (
                <MenuItem key={i} value={city}>{city}</MenuItem>
              ))}
            </Select>
          </FormControl>

          {/* Rest of fields: grouped with similar accent and spacing */}
          <TextField
            type="email"
            label="Email"
            name="Email"
            fullWidth
            value={formData.Email}
            onChange={handleChange}
            sx={{ bgcolor: "#f9fdff", borderRadius: 2 }}
          />
          <TextField
            label="Primary Contact"
            name="Contact1"
            fullWidth
            value={formData.Contact1}
            onChange={handleChange}
            sx={{ bgcolor: "#f9fdff", borderRadius: 2 }}
          />
          <TextField
            label="Secondary Contact"
            name="Contact2"
            fullWidth
            value={formData.Contact2}
            onChange={handleChange}
            sx={{ bgcolor: "#f9fdff", borderRadius: 2 }}
          />
          <TextField
            label="UID"
            name="UID"
            fullWidth
            value={formData.UID}
            onChange={handleChange}
            sx={{ bgcolor: "#f9fdff", borderRadius: 2 }}
          />
          <TextField
            label="Pan No"
            name="PanNo"
            fullWidth
            value={formData.PanNo}
            onChange={handleChange}
            sx={{ bgcolor: "#f9fdff", borderRadius: 2 }}
          />
          <TextField
            label="Account No"
            name="AcNo"
            fullWidth
            value={formData.AcNo}
            onChange={handleChange}
            sx={{ bgcolor: "#f9fdff", borderRadius: 2 }}
          />
          <TextField
            label="Passport No"
            name="PassportNo"
            fullWidth
            value={formData.PassportNo}
            onChange={handleChange}
            sx={{ bgcolor: "#f9fdff", borderRadius: 2 }}
          />
          <TextField
            type="date"
            label="Passport Expiry"
            name="PassportExpiry"
            fullWidth
            InputLabelProps={{ shrink: true }}
            value={formData.PassportExpiry}
            onChange={handleChange}
            sx={{ bgcolor: "#f9fdff", borderRadius: 2 }}
          />
          <TextField
            type="date"
            label="Visa Expiry"
            name="VisaExpiry"
            fullWidth
            InputLabelProps={{ shrink: true }}
            value={formData.VisaExpiry}
            onChange={handleChange}
            sx={{ bgcolor: "#f9fdff", borderRadius: 2 }}
          />
          <TextField
            label="Reference Name"
            name="RefName1"
            fullWidth
            value={formData.RefName1}
            onChange={handleChange}
            sx={{ bgcolor: "#f9fdff", borderRadius: 2 }}
          />
          <TextField
            label="Designation"
            name="Designation"
            fullWidth
            value={formData.Designation}
            onChange={handleChange}
            sx={{ bgcolor: "#f9fdff", borderRadius: 2 }}
          />
          <TextField
            type="date"
            label="Date of Joining"
            name="DOJ"
            fullWidth
            InputLabelProps={{ shrink: true }}
            value={formData.DOJ}
            onChange={handleChange}
            sx={{ bgcolor: "#f9fdff", borderRadius: 2 }}
          />
          <TextField
            type="number"
            label="Salary"
            name="Salary"
            fullWidth
            value={formData.Salary}
            onChange={handleChange}
            inputProps={{ min: 0 }}
            sx={{ bgcolor: "#f9fdff", borderRadius: 2 }}
          />
        </Box>

        <Box textAlign="right" mt={4}>
          <Button
            variant="contained"
            color="primary"
            type="submit"
            size="large"
            sx={{
              px: 4,
              py: 1.5,
              fontWeight: 700,
              borderRadius: 2,
              boxShadow: 3,
              bgcolor: "linear-gradient(90deg,#3e8ef7 0%,#8f5de8 130%)",
              color: "#fff",
              '&:hover': { bgcolor: "#6b79fb" }
            }}
          >
            Save Employee
          </Button>
        </Box>
      </form>
    </Box>
  </Box>
);

};

export default AddEmployees;
