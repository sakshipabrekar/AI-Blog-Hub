import { useEffect, useState } from "react";
import AppLayout from "../layouts/AppLayout";
import Alert from "../components/Alert";
import FormField from "../components/FormField";
import PasswordToggle from "../components/PasswordToggle";
import { LoadingState } from "../components/PageStates";
import { useAuth } from "../context/AuthContext";
import { updateMe, updateAvatar, changePassword } from "../api/users";

export default function Profile() {
  const { user, userLoading, refreshProfile } = useAuth();

  const [form, setForm] = useState({ fullName: "", bio: "" });
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState("");
  const [profileError, setProfileError] = useState("");
  const [uploading, setUploading] = useState(false);

  const [pwForm, setPwForm] = useState({ currentPassword: "", newPassword: "" });
  const [showPw, setShowPw] = useState(false);
  const [pwError, setPwError] = useState("");
  const [pwMsg, setPwMsg] = useState("");
  const [savingPw, setSavingPw] = useState(false);

  useEffect(() => {
    if (user) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate form from auth context once user loads
      setForm({ fullName: user.fullName || "", bio: user.bio || "" });
    }
  }, [user]);

  const initials = (user?.fullName || user?.username || "U")
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileMsg("");
    setProfileError("");
    setSavingProfile(true);
    try {
      await updateMe(form);
      await refreshProfile();
      setProfileMsg("Profile updated.");
    } catch (err) {
      setProfileError(
        err.response?.data?.message || "Couldn't update your profile."
      );
    } finally {
      setSavingProfile(false);
    }
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      await updateAvatar(file);
      await refreshProfile();
    } catch {
      setProfileError("Avatar upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const handlePwChange = (e) => {
    const { name, value } = e.target;
    setPwForm((prev) => ({ ...prev, [name]: value }));
  };

  const handlePwSubmit = async (e) => {
    e.preventDefault();
    setPwError("");
    setPwMsg("");

    if (pwForm.newPassword.length < 8) {
      setPwError("New password must be at least 8 characters.");
      return;
    }

    setSavingPw(true);
    try {
      await changePassword(pwForm);
      setPwMsg("Password changed.");
      setPwForm({ currentPassword: "", newPassword: "" });
    } catch (err) {
      setPwError(
        err.response?.data?.message || "Couldn't change your password."
      );
    } finally {
      setSavingPw(false);
    }
  };

  if (userLoading && !user) {
    return (
      <AppLayout eyebrow="Account" title="Profile">
        <LoadingState />
      </AppLayout>
    );
  }

  return (
    <AppLayout eyebrow="Account" title="Your profile">
      <div className="max-w-xl space-y-12">
        {/* Avatar + basic info */}
        <section>
          <div className="flex items-center gap-4 mb-6">
            {user?.avatar ? (
              <img
                src={user.avatar}
                alt=""
                className="w-16 h-16 rounded-full object-cover border border-rule"
              />
            ) : (
              <div className="w-16 h-16 rounded-full bg-ribbon text-paper font-display text-xl flex items-center justify-center">
                {initials}
              </div>
            )}
            <div>
              <p className="font-display text-lg text-ink">
                {user?.fullName || user?.username}
              </p>
              <p className="font-sans text-sm text-inkSoft">@{user?.username}</p>
              <label className="font-sans text-xs text-ribbon hover:text-ribbonDark cursor-pointer underline underline-offset-4 decoration-rule">
                {uploading ? "Uploading…" : "Change photo"}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarUpload}
                  className="hidden"
                  disabled={uploading}
                />
              </label>
            </div>
          </div>

          {profileMsg && <Alert type="success">{profileMsg}</Alert>}
          {profileError && <Alert type="error">{profileError}</Alert>}

          <form onSubmit={handleProfileSubmit}>
            <FormField
              label="Full name"
              name="fullName"
              value={form.fullName}
              onChange={handleProfileChange}
            />
            <div className="mb-5">
              <label className="field-label">Bio</label>
              <textarea
                name="bio"
                value={form.bio}
                onChange={handleProfileChange}
                rows={3}
                placeholder="A short bio about you"
                className="w-full bg-transparent border border-rule rounded-sm p-3 font-body text-sm text-ink placeholder:text-inkSoft/40 focus:outline-none focus:border-ribbon resize-none"
              />
            </div>
            <button type="submit" disabled={savingProfile} className="btn-primary w-auto px-6">
              {savingProfile ? "Saving…" : "Save profile"}
            </button>
          </form>
        </section>

        {/* Change password */}
        <section className="border-t border-rule pt-10">
          <h2 className="font-display text-lg text-ink mb-5">Change password</h2>

          {pwMsg && <Alert type="success">{pwMsg}</Alert>}
          {pwError && <Alert type="error">{pwError}</Alert>}

          <form onSubmit={handlePwSubmit}>
            <FormField
              label="Current password"
              type={showPw ? "text" : "password"}
              name="currentPassword"
              value={pwForm.currentPassword}
              onChange={handlePwChange}
              autoComplete="current-password"
            />
            <FormField
              label="New password"
              type={showPw ? "text" : "password"}
              name="newPassword"
              value={pwForm.newPassword}
              onChange={handlePwChange}
              autoComplete="new-password"
              rightSlot={
                <PasswordToggle visible={showPw} onToggle={() => setShowPw((v) => !v)} />
              }
            />
            <button type="submit" disabled={savingPw} className="btn-primary w-auto px-6">
              {savingPw ? "Updating…" : "Update password"}
            </button>
          </form>
        </section>
      </div>
    </AppLayout>
  );
}
