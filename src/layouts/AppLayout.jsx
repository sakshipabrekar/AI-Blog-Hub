import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const NAV_ITEMS = [
  { to: "/dashboard", label: "Dashboard", icon: "grid" },
  { to: "/blogs", label: "Feed", icon: "feed" },
  { to: "/blogs/trending", label: "Trending", icon: "trend" },
  { to: "/blogs/saved", label: "Saved", icon: "bookmark" },
  { to: "/blogs/new", label: "Write", icon: "pen" },
  { to: "/profile", label: "Profile", icon: "user" },
];

const ADMIN_ITEMS = [
  { to: "/admin", label: "Admin Overview", icon: "shield" },
  { to: "/admin/users", label: "Manage Users", icon: "users" },
  { to: "/admin/blogs/pending", label: "Pending Blogs", icon: "clock" },
];

function Icon({ name, className = "w-[18px] h-[18px]" }) {
  const paths = {
    grid: "M4 4h7v7H4V4zm9 0h7v7h-7V4zM4 13h7v7H4v-7zm9 0h7v7h-7v-7z",
    feed: "M4 6h16M4 12h16M4 18h10",
    trend: "M3 17l6-6 4 4 8-8M21 7v6h-6",
    bookmark: "M6 4h12v16l-6-4-6 4V4z",
    pen: "M12 20h9M16.5 3.5a2.1 2.1 0 113 3L7 19l-4 1 1-4 12.5-12.5z",
    user: "M12 12a4 4 0 100-8 4 4 0 000 8zM4 21a8 8 0 0116 0",
    shield: "M12 3l8 4v5c0 5-3.5 8.5-8 9-4.5-.5-8-4-8-9V7l8-4z",
    users: "M17 21v-2a4 4 0 00-4-4H7a4 4 0 00-4 4v2M11 11a4 4 0 100-8 4 4 0 000 8zM23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75",
    clock: "M12 8v4l3 3M21 12a9 9 0 11-18 0 9 9 0 0118 0z",
    logout: "M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9",
  };
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name] || ""} />
    </svg>
  );
}

export default function AppLayout({ children, title, eyebrow, actions }) {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const initials = (user?.fullName || user?.username || "U")
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="min-h-screen bg-paper flex">
      {/* Sidebar — desktop */}
      <aside className="hidden md:flex md:w-64 flex-col bg-ribbon text-paper shrink-0">
        <Link to="/dashboard" className="flex items-center gap-3 px-6 py-6">
          <span className="w-8 h-8 rounded-sm bg-paper text-ribbon font-display font-bold text-base flex items-center justify-center">
            B
          </span>
          <span className="font-display text-lg tracking-tight">
            BlogGenius <span className="italic text-gold">AI</span>
          </span>
        </Link>

        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/dashboard"}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-sm font-sans text-[14px] transition-colors ${
                  isActive
                    ? "bg-paper/15 text-paper font-medium"
                    : "text-paper/70 hover:bg-paper/10 hover:text-paper"
                }`
              }
            >
              <Icon name={item.icon} />
              {item.label}
            </NavLink>
          ))}

          {isAdmin && (
            <>
              <p className="px-3 pt-5 pb-1.5 font-sans text-[10.5px] tracking-[0.16em] uppercase text-gold/80">
                Admin
              </p>
              {ADMIN_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === "/admin"}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2.5 rounded-sm font-sans text-[14px] transition-colors ${
                      isActive
                        ? "bg-paper/15 text-paper font-medium"
                        : "text-paper/70 hover:bg-paper/10 hover:text-paper"
                    }`
                  }
                >
                  <Icon name={item.icon} />
                  {item.label}
                </NavLink>
              ))}
            </>
          )}
        </nav>

        <div className="px-3 py-4 border-t border-paper/15">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-sm font-sans text-[14px] text-paper/70 hover:bg-paper/10 hover:text-paper transition-colors"
          >
            <Icon name="logout" />
            Sign out
          </button>
        </div>
      </aside>

      {/* Mobile top bar */}
      <div className="md:hidden fixed top-0 inset-x-0 z-30 bg-ribbon text-paper flex items-center justify-between px-4 py-3.5">
        <Link to="/dashboard" className="flex items-center gap-2">
          <span className="w-7 h-7 rounded-sm bg-paper text-ribbon font-display font-bold text-sm flex items-center justify-center">
            B
          </span>
          <span className="font-display text-base">BlogGenius</span>
        </Link>
        <button
          onClick={() => setMobileNavOpen((v) => !v)}
          aria-label="Toggle navigation"
          className="p-2"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M3 6h18M3 12h18M3 18h18" strokeLinecap="round" />
          </svg>
        </button>
      </div>

      {mobileNavOpen && (
        <div className="md:hidden fixed inset-0 z-20 bg-ribbon text-paper pt-16 px-4">
          <nav className="space-y-1">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileNavOpen(false)}
                className="flex items-center gap-3 px-3 py-3 rounded-sm font-sans text-[15px] text-paper/85"
              >
                <Icon name={item.icon} />
                {item.label}
              </NavLink>
            ))}
            {isAdmin &&
              ADMIN_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileNavOpen(false)}
                  className="flex items-center gap-3 px-3 py-3 rounded-sm font-sans text-[15px] text-paper/85"
                >
                  <Icon name={item.icon} />
                  {item.label}
                </NavLink>
              ))}
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-3 py-3 rounded-sm font-sans text-[15px] text-paper/85 mt-4 border-t border-paper/15 pt-5"
            >
              <Icon name="logout" />
              Sign out
            </button>
          </nav>
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 min-w-0 flex flex-col pt-16 md:pt-0">
        <header className="hidden md:flex items-center justify-between px-8 py-5 border-b border-rule bg-paper sticky top-0 z-10">
          <div>
            {eyebrow && (
              <p className="font-sans text-[11px] tracking-[0.16em] uppercase text-gold mb-1">
                {eyebrow}
              </p>
            )}
            <h1 className="font-display text-xl text-ink">{title}</h1>
          </div>
          <div className="flex items-center gap-4">
            {actions}
            <Link
              to="/profile"
              className="w-9 h-9 rounded-full bg-ribbon text-paper font-sans text-xs font-medium flex items-center justify-center"
              title={user?.username}
            >
              {initials}
            </Link>
          </div>
        </header>

        <main className="flex-1 px-5 py-6 md:px-8 md:py-8">{children}</main>
      </div>
    </div>
  );
}
