import { AppProviders } from "@/components/app-providers";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";

export const metadata = {
  title: "Reset password — nipo",
};

export default function ForgotPasswordPage() {
  return (
    <AppProviders>
      <SiteHeader />
      <main className="flex-1 flex items-center justify-center px-4 py-16 sm:py-24">
        <ForgotPasswordForm />
      </main>
      <SiteFooter />
    </AppProviders>
  );
}
