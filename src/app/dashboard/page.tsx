"use client";

import { useCallback, useState } from "react";
import CreateProjectModal from "@/components/projects/create/CreateProjectModal";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import DashboardContent from "./DashboardContent";

export default function DashboardPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const handleNewProject = useCallback(() => {
    setIsModalOpen(true);
  }, []);

  const handleCloseModal = useCallback(() => {
    setIsModalOpen(false);
  }, []);

  const handleCreated = useCallback(() => {
    setIsModalOpen(false);
    setRefreshKey((k) => k + 1);
  }, []);

  return (
    <>
      <DashboardHeader onNewProject={handleNewProject} />
      <DashboardContent refreshKey={refreshKey} />
      <CreateProjectModal
        open={isModalOpen}
        onClose={handleCloseModal}
        onCreated={handleCreated}
      />
    </>
  );
}
