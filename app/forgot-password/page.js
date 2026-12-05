import { Suspense } from "react";
import { ForgotPasswordForm } from "../../components/PasswordReset";

export const metadata = {
  alternates: { canonical: "/forgot-password" },
  title: "Forgot your password",
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <section className="page-shell auth-page">
      <div className="auth-layout">
        <div className="page-intro">
          <p className="eyebrow"><span className="eyebrow-line" /> ACCOUNT HELP</p>
          <h1 className="split-heading">Forgot your <em>password?</em></h1>
          <p>Enter the email you signed up with and we'll send you a link to choose a new one.</p>
        </div>
        <Suspense fallback={<div className="auth-card auth-card-loading"><span className="loading-orb" /></div>}>
          <ForgotPasswordForm />
        </Suspense>
      </div>
    </section>
  );
}
