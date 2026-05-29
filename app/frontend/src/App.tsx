import { useEffect, useState } from "react";
import { apiClient } from "./api/client";
import type { Health } from "./api/types";
import { Layout } from "./components/Layout";
import { MemberUpdates } from "./pages/MemberUpdates";
import { Outputs } from "./pages/Outputs";
import { Overview } from "./pages/Overview";
import { Policies } from "./pages/Policies";
import { Projects } from "./pages/Projects";
import { Reports } from "./pages/Reports";
import { ReviewCenter } from "./pages/ReviewCenter";
import { Settings } from "./pages/Settings";
import { SourceCenter } from "./pages/SourceCenter";
import { Tasks } from "./pages/Tasks";
import { Weekly } from "./pages/Weekly";

const validPaths = new Set(["/", "/sources", "/weekly", "/review", "/members", "/policies", "/projects", "/reports", "/tasks", "/outputs", "/settings"]);

function readHashPath() {
  const value = window.location.hash.replace(/^#/, "") || "/";
  return validPaths.has(value) ? value : "/";
}

export default function App() {
  const [currentPath, setCurrentPath] = useState(readHashPath);
  const [health, setHealth] = useState<Health | undefined>();

  useEffect(() => {
    const onHashChange = () => setCurrentPath(readHashPath());
    window.addEventListener("hashchange", onHashChange);
    void apiClient.getHealth().then(setHealth);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  const navigate = (path: string) => {
    window.location.hash = path;
    setCurrentPath(path);
  };

  const page = (() => {
    switch (currentPath) {
      case "/sources": return <SourceCenter />;
      case "/weekly": return <Weekly />;
      case "/review": return <ReviewCenter />;
      case "/members": return <MemberUpdates />;
      case "/policies": return <Policies />;
      case "/projects": return <Projects />;
      case "/reports": return <Reports />;
      case "/tasks": return <Tasks />;
      case "/outputs": return <Outputs />;
      case "/settings": return <Settings />;
      default: return <Overview onNavigate={navigate} />;
    }
  })();

  return (
    <Layout currentPath={currentPath} onNavigate={navigate} health={health}>
      {page}
    </Layout>
  );
}
