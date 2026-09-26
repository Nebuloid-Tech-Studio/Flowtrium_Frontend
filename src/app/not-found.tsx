import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#F8F9FC] px-4 text-center">
      <p className="text-sm font-medium text-[#6B7280]">404</p>
      <h1 className="text-2xl font-semibold text-[#111827]">Page not found</h1>
      <p className="max-w-md text-sm text-[#6B7280]">
        The page you are looking for doesn&apos;t exist or may have been moved.
      </p>
      <Link
        href="/"
        className="mt-2 inline-flex items-center gap-2 rounded-lg bg-[#030526] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#1a1d30]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to home
      </Link>
    </div>
  );
}
