import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import AuthLayout from "../layouts/AuthLayout";
import FormField from "../components/FormField";
import PasswordToggle from "../components/PasswordToggle";
import Alert from "../components/Alert";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const [form, setForm] = useState({ emailOrUsername: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  const infoMessage = location.state?.message || "";

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const validate = () => {
    const next = {};
    if (!form.emailOrUsername.trim())
      next.emailOrUsername = "Enter your email or username.";
    if (!form.password) next.password = "Enter your password.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError("");
    if (!validate()) return;

    setLoading(true);
    try {
      await login(form.emailOrUsername, form.password);
      navigate("/dashboard");
    } catch (err) {
      const status = err.response?.status;
      const msg = err.response?.data?.message || err.response?.data?.error;

      if (status === 403 && /verif/i.test(msg || "")) {
        setServerError(
          "Your email isn't verified yet. Check your inbox for the verification link."
        );
      } else if (status === 401) {
        setServerError("Incorrect email/username or password.");
      } else {
        setServerError(msg || "Couldn't sign you in. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      eyebrow="Welcome Back"
      title="Sign in to your desk"
      subtitle="Pick up the draft where you left it."
      footer={
        <p className="font-sans text-sm text-inkSoft text-center">
          New to BlogGenius AI?{" "}
          <Link to="/register" className="link-gold font-medium">
            Create an account
          </Link>
        </p>
      }
    >
      {infoMessage && <Alert type="success">{infoMessage}</Alert>}
      {serverError && <Alert type="error">{serverError}</Alert>}

      <form onSubmit={handleSubmit} noValidate>
        <FormField
          label="Email or username"
          name="emailOrUsername"
          value={form.emailOrUsername}
          onChange={handleChange}
          placeholder="ada@example.com or ada_writes"
          autoComplete="username"
          error={errors.emailOrUsername}
        />
        <FormField
          label="Password"
          type={showPassword ? "text" : "password"}
          name="password"
          value={form.password}
          onChange={handleChange}
          placeholder="Your password"
          autoComplete="current-password"
          error={errors.password}
          rightSlot={
            <PasswordToggle
              visible={showPassword}
              onToggle={() => setShowPassword((v) => !v)}
            />
          }
        />

        <div className="flex justify-end -mt-2 mb-6">
          <Link
            to="/forgot-password"
            className="font-sans text-[13px] text-inkSoft hover:text-ribbon transition-colors"
          >
            Forgot password?
          </Link>
        </div>

        <button type="submit" disabled={loading} className="btn-primary">
          {loading ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </AuthLayout>
  );
}
