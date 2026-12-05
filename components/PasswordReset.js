"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { API_ROUTES, apiRequest } from "../lib/api";
import { useAuth } from "./AuthProvider";

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState("");
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    setBusy(true); setError("");
    try {
      const result = await apiRequest(API_ROUTES.forgotPassword, { method: "POST", body: JSON.stringify({ email }) });
      setDone(result.message);
    } catch (e) {
      setError(e.message || "Could not send the link. Please try again.");
    } finally { setBusy(false); }
  }

  if (done) return <div className="auth-card">
    <p className="form-note" role="status">{done}</p>
    <p className="auth-optional">The link works for 30 minutes. <Link href="/login">Back to sign in →</Link></p>
  </div>;

  return <div className="auth-card">
    <form onSubmit={submit} className="auth-form">
      <label className="float-field">
        <input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder=" " required />
        <span>Email address</span>
      </label>
      <button className="button button-dark auth-submit" disabled={busy}>{busy ? <span className="button-spinner" /> : "Send reset link"} <span>↗</span></button>
    </form>
    {error && <p className="form-error" role="alert">{error}</p>}
    <p className="auth-optional">Remembered it? <Link href="/login">Sign in →</Link></p>
  </div>;
}

export function ResetPasswordForm() {
  const router = useRouter();
  const params = useSearchParams();
  const { setUser } = useAuth();
  const token = params.get("token") || "";
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    setBusy(true); setError("");
    try {
      const result = await apiRequest(API_ROUTES.resetPassword, { method: "POST", body: JSON.stringify({ token, password }) });
      setUser(result.user);
      router.replace(result.user.role === "admin" ? "/admin" : "/discover");
    } catch (e) {
      setError(e.message || "Could not reset your password. Please try again.");
      setBusy(false);
    }
  }

  if (!token) return <div className="auth-card">
    <p className="form-error" role="alert">This reset link is incomplete.</p>
    <p className="auth-optional"><Link href="/forgot-password">Request a new link →</Link></p>
  </div>;

  return <div className="auth-card">
    <form onSubmit={submit} className="auth-form">
      <label className="float-field">
        <input type={show ? "text" : "password"} autoComplete="new-password" minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} placeholder=" " required />
        <span>New password</span>
        <button type="button" className="password-toggle" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"}>{show ? "Hide" : "Show"}</button>
      </label>
      <span className="field-help">Use at least 8 characters.</span>
      <button className="button button-dark auth-submit" disabled={busy}>{busy ? <span className="button-spinner" /> : "Save new password"} <span>↗</span></button>
    </form>
    {error && <p className="form-error" role="alert">{error} {/expired|invalid/i.test(error) && <Link href="/forgot-password">Get a new link →</Link>}</p>}
  </div>;
}
