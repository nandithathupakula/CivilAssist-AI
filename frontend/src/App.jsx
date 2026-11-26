import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import Layout from "./components/Layout";
import Dashboard from "./pages/Dashboard";
import KnowledgeAssistant from "./pages/KnowledgeAssistant";
import SkillWorkspace from "./pages/SkillWorkspace";
import KnowledgeBase from "./pages/KnowledgeBase";

export default function App() {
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