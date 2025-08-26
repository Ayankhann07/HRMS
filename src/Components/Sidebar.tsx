import React, { useState } from "react";
import styled from "styled-components";
import {
  Home as HomeIcon,
  People as PeopleIcon,
  Logout as LogoutIcon,
  ArrowDropDown as ArrowDropDownIcon,
  Menu as MenuIcon
} from "@mui/icons-material";
import { Box, IconButton } from "@mui/material";
import { useNavigate } from "react-router-dom";

const Sidebar: React.FC = () => {
  const [isOpen, setIsOpen] = useState(true);
  const [employeeMenuOpen, setEmployeeMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleNavigate = (path: string) => {
    navigate(path);
    if (window.innerWidth <= 768) setIsOpen(false);
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/", { replace: true });
  };

  return (
    <Container>
      {!isOpen && (
        <MobileMenuButton>
          <IconButton
            onClick={() => setIsOpen(true)}
            sx={{
              bgcolor: "#1890ff",
              color: "#fff",
              boxShadow: 3,
              borderRadius: 2,
              '&:hover': { bgcolor: "#40a9ff" },
              width: 48,
              height: 48,
            }}
            aria-label="Open menu"
          >
            <MenuIcon />
          </IconButton>
        </MobileMenuButton>
      )}

      <SidebarBox $isOpen={isOpen}>
        <SidebarHeader>
          <Logo>HRMS</Logo>
          <CloseButton
            onClick={() => setIsOpen(false)}
            aria-label="Close menu"
            title="Close Menu"
          >
            ✕
          </CloseButton>
        </SidebarHeader>

        <Menu>
          <MenuItem onClick={() => handleNavigate("/dashboard")}>
            <HomeIcon sx={{ color: "#40a9ff", minWidth: 28 }} />
            <span>Home</span>
          </MenuItem>

          <MenuItem
            onClick={() => setEmployeeMenuOpen(!employeeMenuOpen)}
          >
            <PeopleIcon sx={{ color: "#40a9ff", minWidth: 28 }} />
            <span>Employees</span>
            <ArrowDropDownIcon
              sx={{
                marginLeft: "auto",
                transition: "transform 0.25s ease",
                transform: employeeMenuOpen ? "rotate(180deg)" : "rotate(0deg)",
                color: "#bae7ff"
              }}
            />
          </MenuItem>

          {employeeMenuOpen && (
            <SubMenu>
              <SubMenuItem onClick={() => handleNavigate("/EmployeeList")}>
                Employee List
              </SubMenuItem>
              <SubMenuItem onClick={() => handleNavigate("/AddEmployees")}>
                Add Employee
              </SubMenuItem>
              <SubMenuItem onClick={() => handleNavigate("/EmployeesAttendance")}>
                Mark Attendance
              </SubMenuItem>
              <SubMenuItem onClick={() => handleNavigate("/EmployeesReports")}>
                Employees Attendance Report
              </SubMenuItem>
              <SubMenuItem onClick={() => handleNavigate("/EmployeesSalary")}>
                Salary
              </SubMenuItem>
            </SubMenu>
          )}

          <MenuItem onClick={handleLogout} sx={{ mt: "auto" }}>
            <LogoutIcon sx={{ color: "#ff4d4f", minWidth: 28 }} />
            <span>Logout</span>
          </MenuItem>
        </Menu>
      </SidebarBox>

      {isOpen && (
        <Overlay onClick={() => setIsOpen(false)} aria-hidden="true" tabIndex={-1} />
      )}
    </Container>
  );
};

export default Sidebar;

// Styled Components

const Container = styled.div``;

const MobileMenuButton = styled.div`
  position: fixed;
  top: 20px;
  left: 20px;
  z-index: 1200;
  @media (min-width: 769px) {
    display: none;
  }
`;

const SidebarBox = styled.div<{ $isOpen: boolean }>`
  width: 260px;
  background: linear-gradient(180deg, #001529 0%, #003366 100%);
  color: #e1e8f7;
  display: flex;
  flex-direction: column;
  padding: 20px;
  height: 100%;
  box-sizing: border-box;
  transition: transform 0.3s ease-in-out, box-shadow 0.3s ease;
  box-shadow: 4px 0 20px rgba(0, 0, 0, 0.5);
  border-right: 2px solid #0a1f44;

  @media (max-width: 768px) {
    position: fixed;
    top: 0;
    left: 0;
    transform: ${({ $isOpen }) =>
      $isOpen ? "translateX(0)" : "translateX(-100%)"};
    z-index: 1500;
    width: 240px;
    border-radius: 0 12px 12px 0;
  }
`;

const SidebarHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 8px;
  border-bottom: 1px solid #234075;
`;

const Logo = styled.h2`
  margin: 0;
  font-size: 2rem;
  font-weight: 900;
  color: #72bfff;
  letter-spacing: 2px;
  user-select: none;
`;

const CloseButton = styled.button`
  background: #1890ff;
  color: #fff;
  font-size: 1.5rem;
  font-weight: bold;
  border: none;
  cursor: pointer;
  padding: 6px 12px;
  border-radius: 6px;
  transition: background-color 0.3s ease;

  &:hover,
  &:focus {
    background-color: #40a9ff;
    outline: none;
  }
`;

const Menu = styled.nav`
  margin-top: 20px;
  display: flex;
  flex-direction: column;
  height: 100%;
  gap: 4px;
`;

const MenuItem = styled.div<{ sx?: any }>`
  display: flex;
  align-items: center;
  padding: 14px 18px;
  border-radius: 10px;
  cursor: pointer;
  gap: 14px;
  font-size: 1.05rem;
  font-weight: 600;
  color: #b3c7f9;
  user-select: none;
  transition: all 0.3s ease;
  background: linear-gradient(90deg, transparent, transparent);

  &:hover {
    background: linear-gradient(90deg, #1890ff 10%, #40a9ff 90%);
    color: #fff;
    box-shadow: 0 0 12px rgba(24, 144, 255, 0.5);
  }

  span {
    flex-grow: 1;
  }
`;

const SubMenu = styled(Box)`
  padding-left: 28px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 10px;
  border-left: 2px solid #0a1f44;
`;

const SubMenuItem = styled(MenuItem)`
  font-weight: 500;
  border-radius: 8px;
  background: linear-gradient(180deg, #001f3f, #003366);
  padding: 12px 16px;

  &:hover {
    background: linear-gradient(90deg, #1890ff 10%, #40a9ff 90%);
    color: #fff;
    box-shadow: 0 0 8px rgba(24, 144, 255, 0.4);
  }
`;

const Overlay = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.35);
  z-index: 1400;
  @media (min-width: 769px) {
    display: none;
  }
`;
