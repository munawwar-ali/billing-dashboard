import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, useAnimationControls } from "framer-motion";
import { register } from "../../utils/api"; // adjust path if your utils/api.js lives elsewhere
import { Field } from "./AuthShell";

const STRENGTH_LABELS = ["too short", "weak", "fair", "good", "strong"];
// the fourth point also strikes the tally through
const STROKES = ["M12 9v30", "M20 9v30", "M28 9v30", "M36 9v30"];

function calcStrength(value) {
  let strength = 0;
  if (value.length > 5) strength++;
  if (/[A-Z]/.test(value)) strength++;
  if (/[0-9]/.test(value)) strength++;
  if (/[^A-Za-z0-9]/.test(value)) strength++;
  return strength;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function RegisterForm() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    orgName: "",
    email: "",
    password: "",
    confirmPassword: "",
    tos: false,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [emailTouched, setEmailTouched] = useState(false);
  const [status, setStatus] = useState("idle"); // idle | loading | success | error
  const [errorMsg, setErrorMsg] = useState("");

  const strength = calcStrength(form.password);
  const emailError =
    emailTouched && form.email.length > 0 && !EMAIL_REGEX.test(form.email);
  const matchError =
    form.confirmPassword.length > 0 && form.confirmPassword !== form.password;

  const emailControls = useAnimationControls();
  const confirmControls = useAnimationControls();

  useEffect(() => {
    if (emailError) {
      emailControls.start({ x: [0, -6, 6, -6, 6, 0], transition: { duration: 0.4 } });
    }
  }, [emailError]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (matchError) {
      confirmControls.start({ x: [0, -6, 6, -6, 6, 0], transition: { duration: 0.4 } });
    }
  }, [matchError]); // eslint-disable-line react-hooks/exhaustive-deps

  const update = (field) => (e) => {
    const value = field === "tos" ? e.target.checked : e.target.value;
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (emailError || matchError || status === "loading") return;

    setStatus("loading");
    setErrorMsg("");

    try {
      // NOTE: adjust these field names to match what your backend's
      // POST /api/auth/register actually expects (README says it creates
      // a tenant + admin user — your payload shape may use
      // `organizationName` instead of `orgName`, `name` instead of
      // firstName/lastName, etc.)
      const response = await register({
        firstName: form.firstName,
        lastName: form.lastName,
        organizationName: form.orgName,
        email: form.email,
        password: form.password,
      });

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
          "Something went wrong. Please try again."
      );
    }
  };

  const label = { idle: "Create account", loading: "Creating your account…", success: "Created. Opening your dashboard…", error: "Try again" }[status];
  return (
    <>
      <h2>Create account</h2>
      {status === "error" && <p className="alert" role="alert">{errorMsg}</p>}
      <form onSubmit={handleSubmit}>
        <div className="pair">
          <Field id="firstName" label="First name" autoComplete="given-name" required value={form.firstName} onChange={update("firstName")} />
          <Field id="lastName" label="Last name" autoComplete="family-name" required value={form.lastName} onChange={update("lastName")} />
        </div>
        <Field id="orgName" label="Organization name" autoComplete="organization" required value={form.orgName} onChange={update("orgName")} />
        <motion.div animate={emailControls}>
          <Field id="email" label="Work email" type="email" autoComplete="email" required value={form.email} onChange={update("email")} onBlur={() => setEmailTouched(true)} error={emailError && "Enter a valid work email."} />
        </motion.div>
        <Field id="password" label="Password" type="password" autoComplete="new-password" required value={form.password} onChange={update("password")} />
        <p className="strength" aria-live="polite">
          <svg viewBox="0 0 48 48" width="34" height="34" aria-hidden="true">
            {STROKES.map((d, i) => <path key={d} d={d} className={i < strength ? "on" : ""} />)}
            <path d="M5 33 43 15" className={strength === 4 ? "on" : ""} />
          </svg>
          Password strength: {form.password ? STRENGTH_LABELS[strength] : "none yet"}
        </p>
        <motion.div animate={confirmControls}>
          <Field id="confirmPassword" label="Confirm password" type="password" autoComplete="new-password" required value={form.confirmPassword} onChange={update("confirmPassword")} error={matchError && "Passwords do not match."} />
        </motion.div>
        <label className="check">
          <input type="checkbox" required checked={form.tos} onChange={update("tos")} />
          <span>I agree to the <a href="#">Terms of Service</a> and <a href="#">Privacy Policy</a>.</span>
        </label>
        <button type="submit" className="btn dark submit" disabled={status === "loading"}>{label}</button>
      </form>
      <p className="swap">Already have an account? <Link to="/login">Sign in</Link></p>
    </>
  );
}
