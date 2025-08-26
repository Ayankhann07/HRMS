import React, { useState } from "react";
import styled from "styled-components";
import { useNavigate } from "react-router-dom";
import axios from "axios";

// ✅ Service function (with localhost + LAN fallback)
export async function login(data: any) {
  try {
    return await axios.post("http://localhost:5000/api/login", data);
  } catch (err) {
    console.warn("Localhost failed, trying LAN...");
    return await axios.post("http://localhost:5000/api/login", data);
  }
}

const Login: React.FC = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setError("");

      // ✅ Use login() helper instead of axios.post directly
      const res = await login({
        UserName: email,
        Password: password,
        UserIP: "127.0.0.1",
      });

      console.log("Login response:", res.data);

      if (res.data && res.data.Company) {
        localStorage.setItem("user", JSON.stringify(res.data));
        navigate("/dashboard");
      } else {
        setError(res.data?.error || "Invalid login credentials");
      }
    } catch (err: any) {
      setError(err.response?.data?.error || "Login failed");
    }
  };

 return (
  <Background>
    <GlassCard>
      <LeftPanel>
        <LoginBox>
          <Welcome>
            Welcome to <span>HRMS Portal</span>
          </Welcome>
          <form onSubmit={handleLogin}>
            <Label>Email</Label>
            <Input
              type="text"
              placeholder="Enter email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <Label>Password</Label>
            <Input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            {error && (
              <ErrorText>{error}</ErrorText>
            )}
            <LoginButton type="submit">LOGIN</LoginButton>
          </form>
          {/* <SignUpText>
            Don’t have an account? <a href="/signup">Sign up</a>
          </SignUpText> */}
        </LoginBox>
      </LeftPanel>
      <RightPanel>
        <Illustration>
          <img src={require("../assets/hrms.png")} alt="Illustration" style={{ maxWidth: '100%', height: 'auto' }} />
        </Illustration>
      </RightPanel>
    </GlassCard>
  </Background>
);
};

export default Login;
// ------------------ STYLES ------------------

const Background = styled.div`
  min-height: 100vh;
  width: 100vw;
  background: linear-gradient(135deg, #e9eafb 0% 60%, #f0d4fc 100%);
  display: flex;
  align-items: center;
  justify-content: center;
`;

const GlassCard = styled.div`
  display: flex;
  z-index: 2;
  width: 900px;
  min-height: 540px;
  background: #fff;
  border-radius: 36px;
  box-shadow: 0 8px 36px rgba(70, 35, 225, 0.12), 0 0 0 3px #eee;
  overflow: hidden;
  position: relative;

  @media (max-width: 900px) {
    width: 100%;
    min-height: 100vh;
    flex-direction: column;
    border-radius: 0;
  }
`;

const LeftPanel = styled.div`
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  position: relative;
  z-index: 2;
  padding: 54px 38px;

  @media (max-width: 900px) {
    padding: 36px 18px;
    justify-content: flex-start;
  }
`;

const LoginBox = styled.div`
  max-width: 340px;
  width: 100%;
  background: #fff;
  border-radius: 24px;
  box-shadow: 0px 4px 12px rgba(100, 50, 170, 0.13);
  padding: 34px 30px;
  display: flex;
  flex-direction: column;
  align-items: stretch;
  justify-content: center;
`;

const Welcome = styled.h2`
  font-size: 1.3rem;
  margin-bottom: 1.8rem;
  font-weight: 600;
  color: #23225d;
  text-align: left;

  span {
    color: #5628ee;
    font-weight: 800;
    font-size: 1.38rem;
    letter-spacing: 0.5px;
  }
`;

const Label = styled.label`
  font-weight: 600;
  font-size: 1rem;
  margin-bottom: 0.3rem;
  display: block;
  color: #5a5abf;
`;

const Input = styled.input`
  width: 100%;
  padding: 0.60rem 0.8rem;
  margin-bottom: 1.2rem;
  border: 1.5px solid #e2e2ef;
  border-radius: 8px;
  font-size: 1.05rem;
  box-sizing: border-box;
  background: #f9f7fc;
  outline: none;

  &:focus {
    border-color: #6a3adf;
    background: #f4effe;
  }
`;

const ErrorText = styled.p`
  color: #d94f53;
  font-size: 0.95rem;
  font-weight: 500;
  margin-top: -0.65rem;
  margin-bottom: 1.1rem;
`;

const LoginButton = styled.button`
  width: 100%;
  background: linear-gradient(90deg, #8e61ee 10%, #e35fbc 120%);
  color: white;
  font-weight: bold;
  letter-spacing: 0.5px;
  font-size: 1.15rem;
  padding: 0.9rem 0;
  border: none;
  border-radius: 8px;
  margin-top: 0.5rem;
  box-shadow: 0 2px 10px rgba(70, 35, 225, 0.17);
  cursor: pointer;
  transition: background 0.2s;

  &:hover {
    background: linear-gradient(90deg, #ab86fa 10%, #fc80d8 120%);
  }
`;

const SignUpText = styled.p`
  margin-top: 1.6rem;
  text-align: center;
  font-size: 1rem;
  color: #7e7eb8;

  a {
    color: #5628ee;
    font-weight: 700;
    text-decoration: underline;
    cursor: pointer;
  }
`;

const RightPanel = styled.div`
  flex: 1.08;
  background: white;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;

  @media (max-width: 900px) {
    display: none;
  }
`;

const Illustration = styled.div`
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;

  img {
    max-width: 420px;
    width: 100%;
    height: auto;
    border-radius: 28px;
    // box-shadow: 0 4px 32px 0 rgba(130,30,215,0.17);
    object-fit: cover;
    background: transparent;
  }
`;

