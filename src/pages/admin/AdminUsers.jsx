import { useEffect, useState } from "react";
import AppLayout from "../../layouts/AppLayout";
import { LoadingState, ErrorState, EmptyState } from "../../components/PageStates";
import { getAdminUsers, updateUserStatus } from "../../api/admin";

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [status, setStatus] = useState("loading");
  const [updatingId, setUpdatingId] = useState(null);

  const load = () => {
    setStatus("loading");
    getAdminUsers()
      .then(({ data }) => {
        setUsers(data.items || data.users || data || []);
        setStatus("ready");
      })
      .catch(() => setStatus("error"));
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- standard fetch-on-mount
    load();
  }, []);

  const handleToggleStatus = async (userRow) => {
    const nextStatus = userRow.status === "active" ? "suspended" : "active";
    setUpdatingId(userRow.id);
    try {
      await updateUserStatus(userRow.id, { status: nextStatus });
      setUsers((prev) =>
        prev.map((u) => (u.id === userRow.id ? { ...u, status: nextStatus } : u))
      );
    } catch {
      alert("Couldn't update this user's status.");
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <AppLayout eyebrow="Admin" title="Manage users">
      {status === "loading" && <LoadingState label="Loading users…" />}
      {status === "error" && (
        <ErrorState message="Couldn't load users." onRetry={load} />
      )}
      {status === "ready" && users.length === 0 && (
        <EmptyState title="No users found" />
      )}
      {status === "ready" && users.length > 0 && (
        <div className="border border-rule rounded-sm overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-paperDark/60">
              <tr>
                <th className="font-sans text-xs uppercase tracking-wide text-inkSoft px-4 py-3">User</th>
                <th className="font-sans text-xs uppercase tracking-wide text-inkSoft px-4 py-3">Email</th>
                <th className="font-sans text-xs uppercase tracking-wide text-inkSoft px-4 py-3">Status</th>
                <th className="font-sans text-xs uppercase tracking-wide text-inkSoft px-4 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-t border-rule">
                  <td className="px-4 py-3 font-body text-sm text-ink">
                    {u.fullName || u.username}
                  </td>
                  <td className="px-4 py-3 font-sans text-sm text-inkSoft">{u.email}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`font-sans text-xs px-2 py-1 rounded-sm ${
                        u.status === "active"
                          ? "bg-ribbon/10 text-ribbonDark"
                          : "bg-danger/10 text-danger"
                      }`}
                    >
                      {u.status || "active"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => handleToggleStatus(u)}
                      disabled={updatingId === u.id}
                      className="font-sans text-xs text-ribbon hover:text-ribbonDark underline underline-offset-4 decoration-rule disabled:opacity-50"
                    >
                      {updatingId === u.id
                        ? "Updating…"
                        : u.status === "active"
                        ? "Suspend"
                        : "Reactivate"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AppLayout>
  );
}
