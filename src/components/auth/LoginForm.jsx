import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";
import { login } from "../../utils/api"; // adjust path if your utils/api.js lives elsewhere
import { Field } from "./AuthShell";

export default function LoginForm() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "", remember: false });
  const [showPassword, setShowPassword] = useState(false);
  const [status, setStatus] = useState("idle"); // idle | loading | success | error
  const [errorMsg, setErrorMsg] = useState("");

  const update = (field) => (e) => {
    const value = field === "remember" ? e.target.checked : e.target.value;
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (status === "loading") return;

    setStatus("loading");
    setErrorMsg("");

    try {
      const response = await login({ email: form.email, password: form.password });

      // Store the JWT so ProtectedRoute recognizes the session.
      // If your utils/auth.js uses a different key/function, swap this
      // line for that helper instead (e.g. setAuthToken(response.data.token)).
      const token = response?.data?.token ?? response?.token;
      if (token) localStorage.setItem("token", token);

      setStatus("success");
      setTimeout(() => navigate("/dashboard"), 700);
    } catch (err) {
      setStatus("error");
      setErrorMsg(
        err?.response?.data?.message ||
          err?.message ||
          "Invalid email or password. Please try again."
      );
    }
  };

  const label = { idle: "Sign in", loading: "Signing in…", success: "Signed in. Opening your dashboard…", error: "Try again" }[status];
  return (
    <>
      <h2>Sign in</h2>
      {status === "error" && <p className="alert" role="alert">{errorMsg}</p>}
      <form onSubmit={handleSubmit}>
        <Field id="email" label="Email address" type="email" autoComplete="email" required value={form.email} onChange={update("email")} />
        <Field id="password" label="Password" type="password" autoComplete="current-password" required value={form.password} onChange={update("password")} aside={<a href="#">Forgot password?</a>} />
        <label className="check"><input type="checkbox" checked={form.remember} onChange={update("remember")} />Remember me for 30 days</label>
        <button type="submit" className="btn dark submit" disabled={status === "loading"}>{label}</button>
      </form>
      <div className="providers">
        <button type="button" className="btn" disabled>Google</button>
        <button type="button" className="btn" disabled>GitHub</button>
      </div>
      <p className="small">Google and GitHub sign-in are not available yet.</p>
      <p className="swap">No account yet? <Link to="/register">Create one</Link></p>
      <p className="legal"><a href="#">Privacy</a><a href="#">Terms</a><a href="#">Help</a></p>
    </>
  );
}
