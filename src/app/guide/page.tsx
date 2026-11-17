import type { Metadata } from "next";
import FlowtriumGuide from "./FlowtriumGuide";

export const metadata: Metadata = {
  title: "Learn Flowtrium | Workspace guide",
  description:
    "Learn to organize projects, manage tasks, review work, and collaborate in Flowtrium with role-based, step-by-step guides.",
};

export default function GuidePage() {
  return <FlowtriumGuide />;
}
