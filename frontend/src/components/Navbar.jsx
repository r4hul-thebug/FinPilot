import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";

const navClassName = ({ isActive }) =>
  [
    "rounded-full px-4 py-2 text-sm font-medium transition",
    isActive
      ? "bg-white/10 text-white"
      : "text-slate-300 hover:bg-white/10 hover:text-white",
  ].join(" ");

function Navbar() {
  const location = useLocation();
  const [userId, setUserId] = useState(window.localStorage.getItem("finpilotUserId"));

  useEffect(() => {
    setUserId(window.localStorage.getItem("finpilotUserId"));
  }, [location.pathname]);

  const dashboardPath = userId ? `/dashboard/${userId}` : "/onboarding";
  const advisorPath = userId ? `/advisor/${userId}` : "/onboarding";
  const firePath = userId ? `/fire/${userId}` : "/onboarding";
  const profilePath = userId ? `/profile/${userId}` : "/onboarding";
  const quickLinks = [
    { label: "Dashboard", to: dashboardPath },
    { label: "Advisor", to: advisorPath },
    { label: "FIRE Planner", to: firePath },
    { label: "Portfolio", to: "/portfolio" },
    { label: "Net Worth", to: "/networth" },
    { label: "Life Events", to: "/life-events" },
    { label: "Profile", to: profilePath },
  ];

  return (
    <header className="fixed inset-x-0 top-0 z-20 border-b border-white/10 bg-ink/70 backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-teal via-coral to-sand font-display text-xl font-bold text-ink">
              F
            </div>
            <div>
              <p className="font-display text-xl font-bold tracking-tight text-white">FinPilot</p>
              <p className="text-xs uppercase tracking-[0.24em] text-slate-400">AI Money Mentor</p>
            </div>
          </Link>

          <nav className="hidden items-center gap-2 lg:flex">
            <NavLink to="/" className={navClassName}>
              Home
            </NavLink>
            <NavLink to="/onboarding" className={navClassName}>
              Checkup
            </NavLink>
            <NavLink to={dashboardPath} className={navClassName}>
              Dashboard
            </NavLink>
            <NavLink to={advisorPath} className={navClassName}>
              Advisor
            </NavLink>
          </nav>

          <div className="rounded-full border border-teal/30 bg-teal/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.24em] text-teal">
            {userId ? `User #${userId}` : "No user yet"}
          </div>
        </div>

        <div className="mt-4 overflow-x-auto pb-1">
          <div className="flex min-w-max items-center gap-2">
            {quickLinks.map((link) => (
              <NavLink
                key={link.label}
                to={link.to}
                className={({ isActive }) =>
                  [
                    "rounded-full border px-4 py-2 text-sm font-medium transition whitespace-nowrap",
                    isActive
                      ? "border-teal/40 bg-teal/10 text-white"
                      : "border-white/10 bg-white/5 text-slate-300 hover:border-white/20 hover:bg-white/10 hover:text-white",
                  ].join(" ")
                }
              >
                {link.label}
              </NavLink>
            ))}
          </div>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
