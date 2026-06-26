import Image from "next/image";
import type { ReactNode } from "react";

interface AuthLayoutProps {
  children: ReactNode;
}

export default function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      {/* Left Section */}
      <section className="relative flex flex-1 items-center justify-center overflow-hidden bg-[#D7D9FB] md:basis-1/2">
        <div className="relative z-10 max-w-md px-8">
          <h1 className="text-5xl font-bold tracking-tight text-purple-900">
            Flowtrium
          </h1>

          <div className="mt-8 space-y-1">
            <p className="text-3xl font-light text-purple-800/80">
              Streamline.
            </p>
            <p className="text-3xl font-light text-purple-800/80">Automate.</p>
            <p className="text-3xl font-light text-purple-800/80">Elevate.</p>
          </div>

          <p className="mt-6 max-w-sm text-base leading-relaxed text-purple-700/70">
            Flowtrium helps teams design, automate, and optimize workflows—so
            work flows better, every day.
          </p>
        </div>

        <div className="pointer-events-none absolute bottom-0 left-0 w-full">
          <Image
            src="/main.png"
            alt="Flowtrium Background"
            width={1920}
            height={1080}
            priority
            className="block w-full h-auto object-bottom"
          />
        </div>
      </section>

      {/* Right Section */}
      <section className="flex flex-1 items-center justify-center bg-[#050505] p-8 md:basis-1/2">
        {children}
      </section>
    </div>
  );
}
