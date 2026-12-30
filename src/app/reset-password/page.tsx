import { AppProviders } from "@/components/app-providers";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";

export const metadata = {
  title: "Choose a new password — nipo",
};

export default function ResetPasswordPage() {
  return (
    <AppProviders>
      <SiteHeader />
      <main className="flex-1 flex items-center justify-center px-4 py-16 sm:py-24">
        <ResetPasswordForm />
      </main>
      <SiteFooter />
    </AppProviders>
  );
}
