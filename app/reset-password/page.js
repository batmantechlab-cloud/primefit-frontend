import { Suspense } from "react";
import { ResetPasswordForm } from "../../components/PasswordReset";

export const metadata = {
  alternates: { canonical: "/reset-password" },
  title: "Choose a new password",
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <section className="page-shell auth-page">
      <div className="auth-layout">
        <div className="page-intro">
          <p className="eyebrow"><span className="eyebrow-line" /> ACCOUNT HELP</p>
          <h1 className="split-heading">Choose a new <em>password.</em></h1>
          <p>Pick a new password for your PrimeFit account. You'll be signed in straight after.</p>
        </div>
        <Suspense fallback={<div className="auth-card auth-card-loading"><span className="loading-orb" /></div>}>
          <ResetPasswordForm />
        </Suspense>
      </div>
    </section>
  );
}
