"use client";

import { useEffect } from "react";

const PROJECT_CREATED_EVENT = "flowtrium:project-created";

export function notifyProjectCreated() {
  window.dispatchEvent(new Event(PROJECT_CREATED_EVENT));
}

export function useProjectCreated(onProjectCreated: () => void) {
  useEffect(() => {
    const handler = () => onProjectCreated();
    window.addEventListener(PROJECT_CREATED_EVENT, handler);
    return () => window.removeEventListener(PROJECT_CREATED_EVENT, handler);
  }, [onProjectCreated]);
}
