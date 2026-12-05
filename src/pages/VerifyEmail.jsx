import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import AuthLayout from "../layouts/AuthLayout";
import Alert from "../components/Alert";
import { verifyEmail } from "../api/auth";

export default function VerifyEmail() {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const token = searchParams.get("token");

  const emailFromState = location.state?.email || "";
  const justRegistered = location.state?.justRegistered || false;

  const [status, setStatus] = useState(token ? "verifying" : "pending");
  const [errorMsg, setErrorMsg] = useState("");
  const hasRun = useRef(false);

  useEffect(() => {
    if (!token || hasRun.current) return;
    hasRun.current = true;

    verifyEmail(token)
      .then(() => setStatus("success"))
      .catch((err) => {
        const msg = err.response?.data?.message || err.response?.data?.error;
        setErrorMsg(
          msg || "This verification link is invalid or has expired."
        );
        setStatus("error");
      });
  }, [token]);

  // Case 1: verifying via token from email link
  if (status === "verifying") {
    return (
      <AuthLayout eyebrow="One Moment" title="Verifying your email" subtitle="">
        <div className="flex items-center gap-3 font-sans text-sm text-inkSoft">
          <span className="w-4 h-4 border-2 border-ribbon border-t-transparent rounded-full animate-spin" />
          Confirming your link…
        </div>
      </AuthLayout>
    );
  }

  if (status === "success") {
    return (
      <AuthLayout
        eyebrow="Verified"
        title="Email confirmed"
        subtitle="Your account is ready. You can sign in now."
      >
        <Alert type="success">
          Your email has been verified successfully.
        </Alert>
        <Link to="/login" className="btn-primary inline-flex">
          Continue to sign in
        </Link>
      </AuthLayout>
    );
  }

  if (status === "error") {
    return (
      <AuthLayout eyebrow="Link Issue" title="Couldn't verify email" subtitle="">
        <Alert type="error">{errorMsg}</Alert>
        <p className="font-sans text-sm text-inkSoft mb-5">
          The link may have expired. You can request a new one from the sign
          in page after attempting to log in, or contact support if this
          keeps happening.
        </p>
        <Link to="/login" className="btn-primary inline-flex">
          Back to sign in
        </Link>
      </AuthLayout>
    );
  }

  // Case 2: pending — just registered, waiting for them to click the email link
  return (
    <AuthLayout
      eyebrow="Almost There"
      title="Check your inbox"
      subtitle=""
      footer={
        <p className="font-sans text-sm text-inkSoft text-center">
          Wrong email?{" "}
          <Link to="/register" className="link-gold font-medium">
            Register again
          </Link>
        </p>
      }
    >
      {justRegistered && (
        <Alert type="success">Your account was created successfully.</Alert>
      )}
      <p className="font-body text-[15px] text-inkSoft leading-relaxed mb-6">
        We've sent a verification link to{" "}
        {emailFromState ? (
          <strong className="text-ink">{emailFromState}</strong>
        ) : (
          "your email address"
        )}
        . Click the link to activate your account, then sign in.
      </p>
      <Link to="/login" className="btn-primary inline-flex">
        Go to sign in
      </Link>
    </AuthLayout>
  );
}
