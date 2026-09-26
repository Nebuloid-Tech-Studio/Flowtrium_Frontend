"use client";

import { useCallback, useState } from "react";
import { useProjectCreated } from "@/hooks/use-project-created";
import DashboardContent from "./DashboardContent";

export default function DashboardPage() {
  const [refreshKey, setRefreshKey] = useState(0);

  const handleProjectCreated = useCallback(() => {
    setRefreshKey((k) => k + 1);
  }, []);

  useProjectCreated(handleProjectCreated);

  return <DashboardContent refreshKey={refreshKey} />;
}
