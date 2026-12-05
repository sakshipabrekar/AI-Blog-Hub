import { Link } from "react-router-dom";
import AppLayout from "../layouts/AppLayout";
import { useAuth } from "../context/AuthContext";

const QUICK_LINKS = [
  { to: "/blogs/new", label: "Write a post", desc: "Start a new draft with AI assist" },
  { to: "/blogs", label: "Browse the feed", desc: "See the latest from writers you follow" },
  { to: "/blogs/trending", label: "Trending", desc: "What's getting attention right now" },
  { to: "/blogs/saved", label: "Saved posts", desc: "Pick up where you left off" },
];

export default function Dashboard() {
  const { user } = useAuth();

  return (
    <AppLayout eyebrow="The Desk" title="Dashboard">
      <div className="max-w-2xl">
        <h2 className="font-display text-2xl text-ink mb-2">
          Welcome back{user?.fullName ? `, ${user.fullName.split(" ")[0]}` : ""}.
        </h2>
        <p className="font-body text-inkSoft mb-10">
          Here's where you left off — pick a place to begin.
        </p>

        <div className="grid sm:grid-cols-2 gap-4">
          {QUICK_LINKS.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="border border-rule rounded-sm p-5 hover:border-ribbon transition-colors"
            >
              <h3 className="font-display text-lg text-ink mb-1">{item.label}</h3>
              <p className="font-body text-sm text-inkSoft">{item.desc}</p>
            </Link>
          ))}
        </div>
      </div>
    </AppLayout>
  );
}
