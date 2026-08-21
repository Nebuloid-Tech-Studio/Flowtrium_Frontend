export default function WelcomeSection({ name }: { name: string | null }) {
  return (
    <div className="mb-4">
      <h1 className="text-[18px] font-bold text-[#080D69]">
        Welcome back, {name || "team member"}!
      </h1>
      <p className="mt-0.5 text-[12px] text-[#5F6799]">
        Here&apos;s what&apos;s happening with your organization today.
      </p>
    </div>
  );
}