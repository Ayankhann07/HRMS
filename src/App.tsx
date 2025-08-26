import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Login from "./Authentication/Login";
import Dashboard from "./Dashboard/Dashboard";
import AddEmployees from "./Dashboard/Employees/AddEmployees";
import EmployeeList from "./Dashboard/Employees/EmployeeList";
import QRScannerScreen from "./Dashboard/Employees/QRScannerScreen";
import EmployeesAttendance from "./Dashboard/Employees/EmployeesAttendance";
import EmployeesSalary from "./Dashboard/Employees/EmployeesSalary";
import EmployeesReports from "./Dashboard/Employees/EmployeesReports";


function App() {
  return (
    <Router>
      <Routes>
        {/* Login page without sidebar */}
        <Route path="/" element={<Login />} />
        <Route path="/dashboard" element={<Dashboard />} />
        {/* Pages with sidebar wrapped in Layout */}
        

        <Route path="/AddEmployees"element={<AddEmployees />}/>
        <Route path="/EmployeeList" element={ <EmployeeList/>}/>
        <Route path="/QRScannerScreen" element={ <QRScannerScreen/>}/>
        <Route path="/EmployeesAttendance" element={<EmployeesAttendance/>}/>
        <Route path="/EmployeesSalary" element={<EmployeesSalary/>}/>
        <Route path="/EmployeesReports" element={<EmployeesReports/>}/>
      </Routes>
    </Router>
  );
}

export default App;
