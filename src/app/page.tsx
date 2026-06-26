import AuthPage from "@/app/auth/page";
import AuthLayout from "@/components/AuthLayout";

export default function Home() {
  return (
    <AuthLayout>
      <AuthPage />
    </AuthLayout>
  );
}
