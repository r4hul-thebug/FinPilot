import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar";
import ChatAdvisor from "./pages/ChatAdvisor";
import Dashboard from "./pages/Dashboard";
import FirePlanner from "./pages/FirePlanner";
import Landing from "./pages/Landing";
import LifeEventAdvisor from "./pages/LifeEventAdvisor";
import NetWorthSimulator from "./pages/NetWorthSimulator";
import Onboarding from "./pages/Onboarding";
import PortfolioXRay from "./pages/PortfolioXRay";
import Profile from "./pages/Profile";

function StoredUserRedirect({ target }) {
  const userId = window.localStorage.getItem("finpilotUserId");

  if (!userId) {
    return <Navigate to="/onboarding" replace />;
  }

  return <Navigate to={`/${target}/${userId}`} replace />;
}

function AppShell() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-ink text-white">
      <div className="pointer-events-none absolute inset-0 bg-hero-grid opacity-90" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-gradient-to-b from-teal/10 via-transparent to-transparent" />
      <BrowserRouter>
        <Navbar />
        <main className="relative mx-auto max-w-7xl px-4 pb-12 pt-36 sm:px-6 lg:px-8">
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/onboarding" element={<Onboarding />} />
            <Route path="/dashboard" element={<StoredUserRedirect target="dashboard" />} />
            <Route path="/dashboard/:userId" element={<Dashboard />} />
            <Route path="/advisor" element={<StoredUserRedirect target="advisor" />} />
            <Route path="/advisor/:userId" element={<ChatAdvisor />} />
            <Route path="/fire" element={<StoredUserRedirect target="fire" />} />
            <Route path="/fire/:userId" element={<FirePlanner />} />
            <Route path="/portfolio" element={<PortfolioXRay />} />
            <Route path="/networth" element={<NetWorthSimulator />} />
            <Route path="/life-events" element={<LifeEventAdvisor />} />
            <Route path="/profile" element={<StoredUserRedirect target="profile" />} />
            <Route path="/profile/:userId" element={<Profile />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </BrowserRouter>
    </div>
  );
}

export default AppShell;
