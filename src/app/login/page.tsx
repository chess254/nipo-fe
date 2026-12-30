import { AppProviders } from "@/components/app-providers";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { LoginForm } from "@/components/auth/login-form";

export const metadata = {
  title: "Sign in — nipo",
};

export default function LoginPage() {
  return (
    <AppProviders>
      <SiteHeader />
      <main className="flex-1 flex items-center justify-center px-4 py-16 sm:py-24">
        <LoginForm />
      </main>
      <SiteFooter />
    </AppProviders>
  );
}
