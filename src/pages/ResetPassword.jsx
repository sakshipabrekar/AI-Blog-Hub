import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import AuthLayout from "../layouts/AuthLayout";
import FormField from "../components/FormField";
import PasswordToggle from "../components/PasswordToggle";
import Alert from "../components/Alert";
import { resetPassword } from "../api/auth";

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get("token") || "";

  const [form, setForm] = useState({ newPassword: "", confirmPassword: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const validate = () => {
    const next = {};
    if (!form.newPassword) next.newPassword = "Enter a new password.";
    else if (form.newPassword.length < 8)
      next.newPassword = "At least 8 characters.";
    if (form.confirmPassword !== form.newPassword)
      next.confirmPassword = "Passwords don't match.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError("");

    if (!token) {
      setServerError(
        "This reset link is missing its token. Request a new link to continue."
      );
      return;
    }
    if (!validate()) return;

    setLoading(true);
    try {
      await resetPassword({ token, newPassword: form.newPassword });
      setSuccess(true);
      setTimeout(() => {
        navigate("/login", {
          state: { message: "Password reset. Sign in with your new password." },
        });
      }, 2200);
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data?.error;
      if (err.response?.status === 400 || /expired|invalid/i.test(msg || "")) {
        setServerError(
          "This reset link has expired or is invalid. Request a new one."
        );
      } else {
        setServerError(msg || "Couldn't reset your password. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  if (!token) {
    return (
      <AuthLayout eyebrow="Reset Password" title="Link incomplete" subtitle="">
        <Alert type="error">
          This page needs a reset token from your email link. Please use the
          link from your email, or request a new one.
        </Alert>
        <Link to="/forgot-password" className="btn-primary inline-flex">
          Request new link
        </Link>
      </AuthLayout>
    );
  }

  if (success) {
    return (
      <AuthLayout eyebrow="All Set" title="Password updated" subtitle="">
        <Alert type="success">
          Your password has been changed. Taking you to sign in…
        </Alert>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      eyebrow="New Password"
      title="Set a new password"
      subtitle="Make it something only you would remember."
      footer={
        <p className="font-sans text-sm text-inkSoft text-center">
          Back to{" "}
          <Link to="/login" className="link-gold font-medium">
            sign in
          </Link>
        </p>
      }
    >
      {serverError && <Alert type="error">{serverError}</Alert>}

      <form onSubmit={handleSubmit} noValidate>
        <FormField
          label="New password"
          type={showPassword ? "text" : "password"}
          name="newPassword"
          value={form.newPassword}
          onChange={handleChange}
          placeholder="At least 8 characters"
          autoComplete="new-password"
          error={errors.newPassword}
          rightSlot={
            <PasswordToggle
              visible={showPassword}
              onToggle={() => setShowPassword((v) => !v)}
            />
          }
        />
        <FormField
          label="Confirm new password"
          type={showPassword ? "text" : "password"}
          name="confirmPassword"
          value={form.confirmPassword}
          onChange={handleChange}
          placeholder="Type it again"
          autoComplete="new-password"
          error={errors.confirmPassword}
        />

        <button type="submit" disabled={loading} className="btn-primary">
          {loading ? "Updating password…" : "Update password"}
        </button>
      </form>
    </AuthLayout>
  );
}
