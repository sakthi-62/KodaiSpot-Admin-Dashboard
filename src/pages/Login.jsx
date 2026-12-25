import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ShieldCheck, Mail, KeyRound } from "lucide-react";
import "./Login.css";

export default function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await fetch(
        "http://localhost:8081/api/admin/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: email.trim(),
            password,
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Invalid email or password");
      }

      if (!data.token || data.role !== "ADMIN") {
        throw new Error("Invalid admin login response");
      }

      // Store token and admin details in the same storage
      // that the protected dashboard pages will read.
      sessionStorage.setItem("adminToken", data.token);
      sessionStorage.setItem("adminEmail", data.email);
      sessionStorage.setItem("adminRole", data.role);

      navigate("/overview", { replace: true });
    } catch (err) {
      setError(err.message || "Unable to connect to Spring Boot server");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login">
      <div className="login-art">
        <div>
          <h1>Welcome Back</h1>
          <p>
            Access your estate dashboard to manage reservations, monitor
            revenue, and maintain the sanctuary.
          </p>
        </div>
      </div>

      <form className="login-form" onSubmit={handleLogin}>
        <div className="login-box">
          <h2 className="logo-text">Misty Mountains</h2>
          <small className="muted">RESORT KODAIKANAL</small>

          <h2 className="login-title">
            <ShieldCheck size={20} /> Owner Login
          </h2>

          <label>
            EMAIL ADDRESS
            <span className="field">
              <Mail size={16} />
              <input
                type="email"
                placeholder="owner@mistymountains.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </span>
          </label>

          <label>
            PASSWORD
            <span className="field">
              <KeyRound size={16} />
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </span>
          </label>

          {error && <p style={{ color: "red", fontSize: "13px" }}>{error}</p>}

          <div className="row between small">
            <label className="check">
              <input type="checkbox" />
              Remember Me
            </label>

            <a href="#forgot" className="gold">
              Forgot Password?
            </a>
          </div>

          <button type="submit" className="btn dark block" disabled={loading}>
            {loading ? "PLEASE WAIT..." : "LOGIN TO PORTAL"}
          </button>

          <p className="muted center small">
            Secure Portal. Authorized Access Only.
          </p>
        </div>
      </form>
    </div>
  );
}
