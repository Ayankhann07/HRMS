
import React, { useEffect, useState } from "react";
import Sidebar from "../Components/Sidebar";
import styled from "styled-components";
import axios from "axios";

interface User {
  FName: string;
  Role: string;
  ID?: number; // Assuming user has ID for API calls
}

const Dashboard: React.FC = () => {
  const [time, setTime] = useState(new Date());
  const [user, setUser] = useState<User | null>(null);
  const [signInTime, setSignInTime] = useState<Date | null>(null);
  const [signOutTime, setSignOutTime] = useState<Date | null>(null);

  const [attendanceToday, setAttendanceToday] = useState<any[]>([]);
  const [salaryType, setSalaryType] = useState<"monthly" | "hourly" | "total">("monthly");
  const [monthlySalaryTotal, setMonthlySalaryTotal] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const savedUser = localStorage.getItem("user");
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  // Attendance API fetch
  useEffect(() => {
    const fetchTodayAttendance = async () => {
      try {
        const res = await axios.get("http://localhost:5000/api/attendance/today");
        setAttendanceToday(res.data);
      } catch (err) {
        console.error("Error fetching today's attendance", err);
      }
    };
    fetchTodayAttendance();
  }, []);

  // Salary API fetch
  useEffect(() => {
    const fetchSalaryHistory = async () => {
      if (!user?.ID) return;
      try {
        const res = await axios.get(`http://localhost:5000/api/salary/history`);
        const currentMonth = new Date().getMonth() + 1;
        const currentYear = new Date().getFullYear();

        // Filter to current month/year
        const thisMonthRecords = res.data.filter((rec: any) => {
          if (!rec.MonthYear) return false;
          const [m, y] = rec.MonthYear.split("-");
          return parseInt(m) === currentMonth && parseInt(y) === currentYear;
        });

        if (salaryType === "total") {
          const totalSum = thisMonthRecords.reduce((acc: number, rec: any) => acc + (rec.Paid_salary ?? 0), 0);
          setMonthlySalaryTotal(totalSum);
        } else {
          const filteredSum = thisMonthRecords
            .filter((rec: any) => rec.SalaryType === salaryType)
            .reduce((acc: number, rec: any) => acc + (rec.Paid_salary ?? 0), 0);
          setMonthlySalaryTotal(filteredSum);
        }
      } catch (err) {
        console.error("Error fetching salary history", err);
      }
    };

    fetchSalaryHistory();
  }, [salaryType, user]);

  const handleSignIn = () => {
    const now = new Date();
    setSignInTime(now);
    localStorage.setItem("signInTime", now.toISOString());
  };

  const handleSignOut = () => {
    const now = new Date();
    setSignOutTime(now);
    localStorage.setItem("signOutTime", now.toISOString());
  };

  const formattedDate = time.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    weekday: "long",
  });

  const formattedTime = time.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  const calculateWorkedHours = () => {
    if (signInTime && signOutTime) {
      const diff = signOutTime.getTime() - signInTime.getTime();
      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);
      return `${hours}:${minutes}:${seconds} Hrs`;
    }
    return "0:0:0 Hrs";
  };

  const remainingHours = () => {
    if (signInTime) {
      const diff = new Date().getTime() - signInTime.getTime();
      const hours = Math.floor(diff / (1000 * 60 * 60));
      return Math.max(0, 9 - hours);
    }
    return 9;
  };

  return (
    <Container>
      <Sidebar />
      <MainContent>
        <Content>
          <h1
            style={{
              fontSize: "2.4rem",
              fontWeight: "900",
              color: "#004a86",
              marginBottom: 8,
            }}
          >
            Dashboard
          </h1>
          <p style={{ fontSize: "1.1rem", color: "#333" }}>
            Welcome to the HRMS Dashboard!
          </p>
        </Content>

        <TopCard>
          <DateTimeBox>
            <span>{formattedDate}</span>
            <span>{formattedTime}</span>
          </DateTimeBox>
          <UserInfo>
            <h2>
              🌞 Good Morning, <span>{user?.FName || "Guest"}</span>
            </h2>
            <p>{user?.Role || "Role"}</p>
          </UserInfo>
        </TopCard>

        <SectionWrapper>
          {/* Today's Time Card */}
            {/* <Card>
              <CardTitle>Today's Time</CardTitle>
              <TimeInfo>
                <h3>{calculateWorkedHours()}</h3>
                <p>{formattedDate}</p>
                <ShiftBar>
                  <span>09:00 AM</span>
                  <ProgressLine />
                  <span>05:00 PM</span>
                </ShiftBar>
                <ShiftLabel>General Shift</ShiftLabel>
                <ButtonGroup>
                  <Button onClick={handleSignIn}>Sign In</Button>
                  <Button onClick={handleSignOut} outline>
                    Sign Out
                  </Button>
                </ButtonGroup>
                <Remaining>Remaining Hours: {remainingHours()} hrs</Remaining>
              </TimeInfo>
            </Card> */}

          {/* Today's Attendance Summary */}
          <Card>
            <CardTitle>Today's Attendance Summary</CardTitle>
            <TimeInfo>
              <p>
                Total Present: <b>{attendanceToday.length}</b>
              </p>
              <p>
                Signed In: <b>{attendanceToday.filter((a) => a.SignInTime).length}</b>
              </p>
              <p>
                Signed Out: <b>{attendanceToday.filter((a) => a.SignOutTime).length}</b>
              </p>
            </TimeInfo>
          </Card>

          {/* Current Month Salary */}
          <Card>
            <CardTitle>Current Month Salary</CardTitle>
            <TimeInfo>
              <label
                htmlFor="salaryTypeSelect"
                style={{
                  fontWeight: "600",
                  marginBottom: 8,
                  color: "#0073c6",
                  display: "block",
                }}
              >
                Select Salary Type:
              </label>
              <select
                id="salaryTypeSelect"
                value={salaryType}
                onChange={(e) => setSalaryType(e.target.value as any)}
                style={{
                  width: "100%",
                  padding: "10px",
                  borderRadius: "8px",
                  border: "1.5px solid #0073c6",
                  marginBottom: "12px",
                  fontSize: "1rem",
                  color: "#004a86",
                  fontWeight: "600",
                  cursor: "pointer",
                }}
              >
                <option value="monthly">Monthly</option>
                <option value="hourly">Hourly</option>
                <option value="total">Total (Monthly + Hourly)</option>
              </select>
              <h3 style={{ margin: 0, color: "#004a86" }}>
                ₹{" "}
                {monthlySalaryTotal.toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </h3>
            </TimeInfo>
          </Card>
        </SectionWrapper>
      </MainContent>
    </Container>
  );
};

export default Dashboard;

// ----------------- STYLES -----------------
const Container = styled.div`
  display: flex;
  flex-direction: column;
  height: 100vh;

  @media (min-width: 768px) {
    flex-direction: row;
  }
`;

const MainContent = styled.main`
  flex: 1;
  padding: 16px 20px;
  background: #f9fbfd;
  overflow-y: auto;

  @media (min-width: 768px) {
    padding: 24px 40px;
  }
`;

const Content = styled.section`
  margin-top: 12px;

  h1 {
    margin: 0;
  }

  p {
    margin-top: 4px;
  }
`;

const TopCard = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  background: white;
  border-radius: 20px;
  padding: 24px 30px;
  margin: 24px 0 32px;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.1);

  @media (max-width: 480px) {
    flex-direction: column;
    gap: 16px;
    text-align: center;
  }
`;

const DateTimeBox = styled.div`
  background: #e0f0ff;
  padding: 14px 22px;
  border-radius: 14px;
  font-size: 15px;
  font-weight: 700;
  color: #0073c6;
  min-width: 160px;
  text-align: center;

  span {
    display: block;
  }
`;

const UserInfo = styled.div`
  text-align: right;
  min-width: 200px;

  h2 {
    font-size: 22px;
    font-weight: 700;
    color: #0073c6;
    margin: 0;

    span {
      color: #222;
    }
  }

  p {
    margin: 4px 0 0;
    font-size: 15px;
    color: #555;
    border-bottom: 3px solid #0073c6;
    display: inline-block;
    padding-bottom: 3px;
  }

  @media (max-width: 480px) {
    text-align: center;
    min-width: auto;
  }
`;

const SectionWrapper = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 28px;
`;

const Card = styled.section`
  background: white;
  border-radius: 22px;
  padding: 28px 30px;
  box-shadow: 0 8px 28px rgba(0, 0, 0, 0.07);

  h3 {
    margin-bottom: 16px;
    color: #0073c6;
    font-size: 20px;
    font-weight: 700;
  }
`;

const CardTitle = styled.h3``;

const TimeInfo = styled.div`
  h3 {
    font-size: 28px;
    margin: 0 0 6px 0;
    color: #222;
  }

  p {
    margin: 0 0 20px 0;
    color: #666;
    font-size: 15px;
  }
`;

const ShiftBar = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-weight: 600;
  color: #0073c6;
  font-size: 14px;
  margin-bottom: 6px;
`;

const ProgressLine = styled.div`
  flex-grow: 1;
  height: 8px;
  margin: 0 16px;
  background: linear-gradient(90deg, #1c7ee0 0%, #4eb2f6 100%);
  border-radius: 10px;
`;

const ShiftLabel = styled.p`
  color: #0073c6;
  text-align: center;
  font-weight: 600;
  font-size: 14px;
  margin-top: 10px;
`;

const ButtonGroup = styled.div`
  margin-top: 24px;
  display: flex;
  gap: 14px;

  @media (max-width: 420px) {
    flex-direction: column;
    gap: 12px;
  }
`;

const Button = styled.button<{ outline?: boolean }>`
  padding: 12px 28px;
  font-weight: 700;
  font-size: 15px;
  border-radius: 14px;
  cursor: pointer;
  border: none;
  background: ${({ outline }) => (outline ? "transparent" : "#0073c6")};
  color: ${({ outline }) => (outline ? "#0073c6" : "#fff")};
  box-shadow: ${({ outline }) =>
    outline
      ? "inset 0 0 0 2px #0073c6"
      : "0 6px 15px rgba(0, 115, 198, 0.4)"};
  transition: all 0.3s ease;

  &:hover,
  &:focus {
    background: ${({ outline }) => (outline ? "#0073c6" : "#005a9c")};
    color: #fff;
    box-shadow: 0 8px 22px rgba(0, 90, 156, 0.6);
    outline: none;
  }
`;

const Remaining = styled.p`
  margin-top: 18px;
  font-size: 15px;
  color: #0073c6;
  font-weight: 600;
`;
