import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "../layouts/AuthLayout";
import FormField from "../components/FormField";
import PasswordToggle from "../components/PasswordToggle";
import Alert from "../components/Alert";
import { useAuth } from "../context/AuthContext";

const initialForm = {
  fullName: "",
  username: "",
  email: "",
  password: "",
};

export default function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [form, setForm] = useState(initialForm);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const validate = () => {
    const next = {};
    if (!form.fullName.trim()) next.fullName = "Tell us your name.";
    if (!form.username.trim()) next.username = "Pick a username.";
    else if (!/^[a-zA-Z0-9_]{3,20}$/.test(form.username))
      next.username = "3-20 characters, letters, numbers, underscores only.";
    if (!form.email.trim()) next.email = "Enter your email.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      next.email = "That email doesn't look right.";
    if (!form.password) next.password = "Create a password.";
    else if (form.password.length < 8)
      next.password = "At least 8 characters.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError("");
    if (!validate()) return;

    setLoading(true);
    try {
      await register(form);
      navigate("/verify-email", {
        state: { email: form.email, justRegistered: true },
      });
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Something went wrong while creating your account. Please try again.";
      setServerError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      eyebrow="Begin Writing"
      title="Create your account"
      subtitle="A few details, and your desk is ready."
      footer={
        <p className="font-sans text-sm text-inkSoft text-center">
          Already have an account?{" "}
          <Link to="/login" className="link-gold font-medium">
            Sign in
          </Link>
        </p>
      }
    >
      {serverError && <Alert type="error">{serverError}</Alert>}

      <form onSubmit={handleSubmit} noValidate>
        <FormField
          label="Full name"
          name="fullName"
          value={form.fullName}
          onChange={handleChange}
          placeholder="Ada Lovelace"
          autoComplete="name"
          error={errors.fullName}
        />
        <FormField
          label="Username"
          name="username"
          value={form.username}
          onChange={handleChange}
          placeholder="ada_writes"
          autoComplete="username"
          error={errors.username}
        />
        <FormField
          label="Email"
          type="email"
          name="email"
          value={form.email}
          onChange={handleChange}
          placeholder="ada@example.com"
          autoComplete="email"
          error={errors.email}
        />
        <FormField
          label="Password"
          type={showPassword ? "text" : "password"}
          name="password"
          value={form.password}
          onChange={handleChange}
          placeholder="At least 8 characters"
          autoComplete="new-password"
          error={errors.password}
          rightSlot={
            <PasswordToggle
              visible={showPassword}
              onToggle={() => setShowPassword((v) => !v)}
            />
          }
        />

        <button type="submit" disabled={loading} className="btn-primary mt-3">
          {loading ? "Creating your account…" : "Create account"}
        </button>

        <p className="font-sans text-[12px] text-inkSoft/60 text-center mt-5 leading-relaxed">
          By continuing, you agree to BlogGenius AI's Terms of Service and
          Privacy Policy.
        </p>
      </form>
    </AuthLayout>
  );
}
