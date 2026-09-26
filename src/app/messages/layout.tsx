import AppShell from "@/components/layout/AppShell";
import MessagesProviders from "./MessagesProviders";

export default function MessagesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <MessagesProviders>
      <AppShell activePage="Message" fullBleed>
        {children}
      </AppShell>
    </MessagesProviders>
  );
}
