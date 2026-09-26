export default function WelcomeSection({ name }: { name: string | null }) {
  return (
    <div className="mt-4 mb-4">
      <h2 className="text-[18px] font-bold text-[#080D69]">
        Welcome back, {name || "team member"}!
      </h2>
    </div>
  );
}
