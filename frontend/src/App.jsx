import { useState, useEffect } from "react";

import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import Layout from "./components/Layout";
import DemoAccess from "./components/DemoAccess";

import Dashboard from "./pages/Dashboard";
import KnowledgeAssistant from "./pages/KnowledgeAssistant";
import SkillWorkspace from "./pages/SkillWorkspace";
import KnowledgeBase from "./pages/KnowledgeBase";

import {
  getDemoPassword,
  clearDemoPassword,
  verifyDemoAccess,
} from "./services/api";

export default function App() {

  const requiresAccess =
    import.meta.env.VITE_REQUIRE_DEMO_ACCESS === "true";

  const [authenticated, setAuthenticated] = useState(
    !requiresAccess
  );

  const [checking, setChecking] = useState(
    requiresAccess && Boolean(getDemoPassword())
  );

  useEffect(() => {

    if (!requiresAccess) return;

    const password = getDemoPassword();

    if (!password) {
      setChecking(false);
      return;
    }

    verifyDemoAccess(password)
      .then((result) => {
        setAuthenticated(result.authenticated === true);
      })
      .catch(() => {
        clearDemoPassword();
        setAuthenticated(false);
      })
      .finally(() => {
        setChecking(false);
      });

  }, [requiresAccess]);

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100 text-slate-600">
        Verifying workspace access...
      </div>
    );
  }

  if (!authenticated) {
    return (
      <DemoAccess
        onAuthenticated={() => setAuthenticated(true)}
      />
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>

          <Route
            index
            element={<Dashboard />}
          />

          <Route
            path="assistant"
            element={<KnowledgeAssistant />}
          />

          <Route
            path="skills/:skillId"
            element={<SkillWorkspace />}
          />

          <Route
            path="knowledge"
            element={<KnowledgeBase />}
          />

          <Route
            path="*"
            element={<Navigate to="/" replace />}
          />

        </Route>
      </Routes>
    </BrowserRouter>
  );
}