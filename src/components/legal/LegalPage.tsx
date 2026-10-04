import Link from "next/link";
import type { ReactNode } from "react";

export default function LegalPage({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-[#F6F7FB]">
      <header className="border-b border-[#d9dbea] bg-white">
        <div className="mx-auto flex h-14 w-full max-w-4xl items-center px-5 sm:px-10">
          <Link
            href="/"
            className="text-lg font-bold tracking-tight text-[#030526] transition-colors hover:text-[#4F46E5]"
          >
            Flowtrium
          </Link>
        </div>
      </header>
      <main className="mx-auto w-full max-w-4xl px-5 py-8 sm:px-10 sm:py-12">
        <article className="rounded-2xl border border-[#d9dbea] bg-white px-5 py-8 shadow-sm sm:px-10 sm:py-12">
          {children}
        </article>
      </main>
    </div>
  );
}

export function LegalEyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#8b5cf6]">
      {children}
    </p>
  );
}

export function LegalTitle({ children }: { children: ReactNode }) {
  return (
    <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#030526]">
      {children}
    </h1>
  );
}

export function LegalMeta({ children }: { children: ReactNode }) {
  return <p className="mt-3 text-sm text-[#5f6799]">{children}</p>;
}

export function LegalH2({ children }: { children: ReactNode }) {
  return (
    <h2 className="text-xl font-semibold tracking-tight text-[#030526]">
      {children}
    </h2>
  );
}

export function LegalH3({ children }: { children: ReactNode }) {
  return <h3 className="text-base font-semibold text-[#030526]">{children}</h3>;
}

export function LegalP({ children }: { children: ReactNode }) {
  return <p className="leading-relaxed text-[#5f6799]">{children}</p>;
}

export function LegalUl({ children }: { children: ReactNode }) {
  return (
    <ul className="list-disc space-y-1.5 pl-6 leading-relaxed text-[#5f6799] marker:text-[#8b5cf6]">
      {children}
    </ul>
  );
}

export function LegalSection({ children }: { children: ReactNode }) {
  return <section className="mt-10 space-y-4">{children}</section>;
}

export function LegalRule() {
  return <hr className="my-8 border-t border-[#d9dbea]" />;
}
