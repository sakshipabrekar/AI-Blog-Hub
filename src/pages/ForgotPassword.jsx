import { useState } from "react";
import { Link } from "react-router-dom";
import AuthLayout from "../layouts/AuthLayout";
import FormField from "../components/FormField";
import Alert from "../components/Alert";
import { forgotPassword } from "../api/auth";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleChange = (e) => {
    setEmail(e.target.value);
    if (error) setError("");
  };

  const validate = () => {
    if (!email.trim()) {
      setError("Enter the email on your account.");
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("That email doesn't look right.");
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError("");
    if (!validate()) return;

    setLoading(true);
    try {
      await forgotPassword(email);
      setSent(true);
    } catch {
      // Avoid confirming/denying account existence — generic success-style message
      setSent(true);
    } finally {
      setLoading(false);
    }
  };

  if (sent) {
    return (
      <AuthLayout
        eyebrow="Check Your Inbox"
        title="Reset link on its way"
        subtitle=""
        footer={
          <p className="font-sans text-sm text-inkSoft text-center">
            Back to{" "}
            <Link to="/login" className="link-gold font-medium">
              sign in
            </Link>
          </p>
        }
      >
        <Alert type="success">
          If an account exists for <strong>{email}</strong>, a password reset
          link has been sent. It expires shortly, so use it soon.
        </Alert>
        <button
          type="button"
          onClick={() => setSent(false)}
          className="font-sans text-[13px] text-inkSoft hover:text-ribbon transition-colors underline underline-offset-4 decoration-rule"
        >
          Didn't get it? Try another email
        </button>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      eyebrow="Locked Out"
      title="Reset your password"
      subtitle="Enter your email and we'll send a link to get you back in."
      footer={
        <p className="font-sans text-sm text-inkSoft text-center">
          Remembered it after all?{" "}
          <Link to="/login" className="link-gold font-medium">
            Sign in
          </Link>
        </p>
      }
    >
      {serverError && <Alert type="error">{serverError}</Alert>}

      <form onSubmit={handleSubmit} noValidate>
        <FormField
          label="Email"
          type="email"
          name="email"
          value={email}
          onChange={handleChange}
          placeholder="ada@example.com"
          autoComplete="email"
          error={error}
        />

        <button type="submit" disabled={loading} className="btn-primary">
          {loading ? "Sending link…" : "Send reset link"}
        </button>
      </form>
    </AuthLayout>
  );
}
