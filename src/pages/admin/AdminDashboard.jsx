import { useEffect, useState } from "react";
import AppLayout from "../../layouts/AppLayout";
import { LoadingState, ErrorState } from "../../components/PageStates";
import { getAdminDashboard } from "../../api/admin";

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [status, setStatus] = useState("loading");

  const load = () => {
    setStatus("loading");
    getAdminDashboard()
      .then(({ data }) => {
        setStats(data);
        setStatus("ready");
      })
      .catch(() => setStatus("error"));
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- standard fetch-on-mount
    load();
  }, []);

  const cards = stats
    ? [
        { label: "Total users", value: stats.totalUsers ?? stats.usersCount ?? "—" },
        { label: "Total blogs", value: stats.totalBlogs ?? stats.blogsCount ?? "—" },
        { label: "Pending blogs", value: stats.pendingBlogs ?? stats.pendingCount ?? "—" },
        { label: "AI generations", value: stats.aiUsageCount ?? stats.aiGenerations ?? "—" },
      ]
    : [];

  return (
    <AppLayout eyebrow="Admin" title="Platform overview">
      {status === "loading" && <LoadingState label="Loading admin stats…" />}
      {status === "error" && (
        <ErrorState message="Couldn't load the dashboard." onRetry={load} />
      )}
      {status === "ready" && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {cards.map((c) => (
            <div key={c.label} className="border border-rule rounded-sm p-5">
              <p className="font-display text-3xl text-ink mb-1">{c.value}</p>
              <p className="font-sans text-xs text-inkSoft uppercase tracking-wide">
                {c.label}
              </p>
            </div>
          ))}
        </div>
      )}
    </AppLayout>
  );
}
