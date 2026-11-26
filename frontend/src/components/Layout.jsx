import {
  useEffect,
  useState,
} from "react";

import { Outlet } from "react-router-dom";

import Sidebar from "./Sidebar";
import Header from "./Header";

import { getHealth } from "../services/api";

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] =
    useState(false);

  const [health, setHealth] = useState(null);

  useEffect(() => {
    let active = true;

    const checkHealth = async () => {
      try {
        const result = await getHealth();

        if (active) {
          setHealth(result);
        }
      } catch {
        if (active) {
          setHealth(null);
        }
      }
    };

    checkHealth();

    const interval = setInterval(
      checkHealth,
      30000
    );

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#f4f7fb]">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        healthy={health?.status === "healthy"}
      />

      <div className="min-h-screen lg:ml-64">
        <Header
          onMenuClick={() => setSidebarOpen(true)}
        />

        <main className="mx-auto max-w-[1600px] p-5 lg:p-8">
          <Outlet context={{ health }} />
        </main>
      </div>
    </div>
  );
}