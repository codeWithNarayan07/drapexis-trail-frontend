"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ResellerDashboard } from "@/components/reseller-dashboard";

export type ResellerStatus = "PENDING" | "APPROVED" | "REJECTED";

export type ResellerAccount = {
  id: string;
  fullName: string;
  email: string;
  mobile: string;
  address: string;
  password: string;
  status: ResellerStatus;
  submittedAt: string;
  rejectionReason?: string;
};

const STORAGE_KEY = "drapexis-reseller-accounts";
const ACTIVE_RESELLER_KEY = "drapexis-active-reseller";

function readResellers(): ResellerAccount[] {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch {
    return [];
  }
}

function saveResellers(list: ResellerAccount[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

function ResellerTopBar() {
  return (
    <header
      style={{
        borderBottom: "1px solid var(--line)",
        background: "#121212",
        color: "#F5F3EF",
      }}
    >
      <div
        className="wrap"
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "16px 0",
          gap: 16,
          flexWrap: "wrap",
        }}
      >
        <Link
          href="/reseller/register"
          className="brand"
          style={{ color: "#F5F3EF", fontSize: 22 }}
        >
          Drape<span>xis</span>{" "}
          <span
            style={{
              fontSize: 10,
              letterSpacing: ".18em",
              textTransform: "uppercase",
              color: "#C8A97E",
              marginLeft: 8,
            }}
          >
            Reseller Portal
          </span>
        </Link>

        <nav
          style={{
            display: "flex",
            gap: 18,
            alignItems: "center",
            fontSize: 11,
          }}
        >
          <Link href="/reseller/register" style={{ color: "#F5F3EF" }}>
            Register / Sign In
          </Link>
          <Link href="/portal/reseller" style={{ color: "#F5F3EF" }}>
            Reseller Dashboard
          </Link>
          <Link href="/reseller/approvals" style={{ color: "#C8A97E" }}>
            Admin Approval Queue
          </Link>
          <Link href="/" style={{ color: "rgba(245,243,239,.65)" }}>
            ← Storefront
          </Link>
        </nav>
      </div>
    </header>
  );
}

export function ResellerRegisterPage({ mode = "register" }: { mode?: string }) {
  if (mode === "approvals") return <AdminResellerApprovalPage />;

  const [tab, setTab] = useState<"register" | "login">(
    mode === "login" || mode === "status" ? "login" : "register",
  );

  // 5.1 Registration fields
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [address, setAddress] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState<ResellerAccount | null>(null);

  // Login / Status
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginResult, setLoginResult] = useState<ResellerAccount | null>(null);
  const [loginError, setLoginError] = useState("");

  useEffect(() => {
    const activeEmail = localStorage.getItem(ACTIVE_RESELLER_KEY);
    if (activeEmail) {
      const found = readResellers().find(
        (r) => r.email.toLowerCase() === activeEmail.toLowerCase(),
      );
      if (found) setLoginResult(found);
    }
  }, []);

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!fullName.trim() || !email.trim() || !address.trim()) {
      setError("Please fill in all required fields.");
      return;
    }
    if (!/^\d{10}$/.test(mobile.replace(/\D/g, ""))) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    const existing = readResellers();
    if (
      existing.some((r) => r.email.toLowerCase() === email.trim().toLowerCase())
    ) {
      setError(
        "A reseller account with this email already exists. Use Sign In to check status.",
      );
      return;
    }

    const nextAccount: ResellerAccount = {
      id: `RSL-${Date.now().toString().slice(-6)}`,
      fullName: fullName.trim(),
      email: email.trim().toLowerCase(),
      mobile: mobile.replace(/\D/g, ""),
      address: address.trim(),
      password,
      status: "PENDING",
      submittedAt: new Date().toLocaleString("en-IN"),
    };

    saveResellers([nextAccount, ...existing]);
    localStorage.setItem(ACTIVE_RESELLER_KEY, nextAccount.email);
    setSubmitted(nextAccount);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    const found = readResellers().find(
      (r) =>
        r.email.toLowerCase() === loginEmail.trim().toLowerCase() &&
        r.password === loginPassword,
    );
    if (!found) {
      setLoginResult(null);
      setLoginError("Invalid email or password.");
      return;
    }
    localStorage.setItem(ACTIVE_RESELLER_KEY, found.email);
    setLoginResult(found);
  };

  return (
    <>
      <ResellerTopBar />
      <main className="wrap" style={{ padding: "40px 0 72px", maxWidth: 820 }}>
        <span className="eyebrow">Drapexis Reseller Network</span>
        <h1
          className="serif"
          style={{ fontSize: 42, fontWeight: 400, margin: "8px 0 12px" }}
        >
          Reseller Onboarding &amp; Access
        </h1>
        <p className="muted" style={{ fontSize: 13, marginBottom: 24 }}>
          Share curated Drapexis products with your network, set your own
          selling price, and track estimated gross margins. All reseller
          accounts require <strong>Admin approval</strong> before activation.
        </p>

        <div style={{ display: "flex", gap: 10, marginBottom: 24 }}>
          <button
            type="button"
            className={tab === "register" ? "btn" : "btn btn-outline"}
            onClick={() => {
              setTab("register");
              setSubmitted(null);
            }}
          >
            New Reseller Registration
          </button>
          <button
            type="button"
            className={tab === "login" ? "btn" : "btn btn-outline"}
            onClick={() => setTab("login")}
          >
            Reseller Sign In / Status
          </button>
        </div>

        {tab === "register" && submitted ? (
          <div className="panel" style={{ padding: 28 }}>
            <span
              className="pill"
              style={{ background: "#F4ECDD", color: "#7A5B32" }}
            >
              STATUS: {submitted.status} ADMIN APPROVAL
            </span>
            <h2
              className="serif"
              style={{ fontSize: 28, fontWeight: 400, margin: "14px 0 8px" }}
            >
              Reseller Application #{submitted.id} Submitted
            </h2>
            <p className="muted" style={{ fontSize: 13, lineHeight: 1.6 }}>
              Welcome, <strong>{submitted.fullName}</strong>. Your reseller
              account is currently <strong>Pending</strong> admin approval. Once
              approved, you can browse the reseller catalogue, set your own
              prices, and share links via WhatsApp.
            </p>
            <div
              style={{
                display: "flex",
                gap: 12,
                marginTop: 22,
                flexWrap: "wrap",
              }}
            >
              <Link href="/portal/reseller" className="btn btn-outline">
                Try Opening Reseller Dashboard
              </Link>
              <Link href="/reseller/approvals" className="btn">
                Go to Admin Approval Queue →
              </Link>
            </div>
          </div>
        ) : tab === "register" ? (
          <form
            onSubmit={handleRegister}
            className="panel"
            style={{ padding: 28 }}
          >
            {error && (
              <div
                style={{
                  padding: "12px 14px",
                  marginBottom: 18,
                  background: "#F6E4E4",
                  color: "#8E262E",
                  fontSize: 12,
                }}
              >
                {error}
              </div>
            )}

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
                gap: 16,
              }}
            >
              <div>
                <label className="field-label" style={{ marginTop: 0 }}>
                  Full Name *
                </label>
                <input
                  className="field"
                  style={{ width: "100%" }}
                  placeholder="Your full name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="field-label" style={{ marginTop: 0 }}>
                  Email *
                </label>
                <input
                  type="email"
                  className="field"
                  style={{ width: "100%" }}
                  placeholder="reseller@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="field-label" style={{ marginTop: 0 }}>
                  Mobile Number *
                </label>
                <input
                  type="tel"
                  className="field"
                  style={{ width: "100%" }}
                  placeholder="10-digit mobile number"
                  maxLength={10}
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="field-label" style={{ marginTop: 0 }}>
                  Password *
                </label>
                <input
                  type="password"
                  className="field"
                  style={{ width: "100%" }}
                  placeholder="Minimum 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            <div style={{ marginTop: 16 }}>
              <label className="field-label" style={{ marginTop: 0 }}>
                Address *
              </label>
              <textarea
                className="field"
                style={{ width: "100%", minHeight: 74, resize: "vertical" }}
                placeholder="Street address, city, state, PIN code"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                required
              />
            </div>

            <div
              style={{
                marginTop: 22,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: 12,
              }}
            >
              <span className="muted" style={{ fontSize: 11 }}>
                Reseller accounts remain <strong>PENDING</strong> until approved
                by Admin.
              </span>
              <button type="submit" className="btn">
                Register as Reseller
              </button>
            </div>
          </form>
        ) : (
          <div className="panel" style={{ padding: 28 }}>
            <form
              onSubmit={handleLogin}
              style={{ display: "grid", gap: 14, maxWidth: 420 }}
            >
              <div>
                <label className="field-label" style={{ marginTop: 0 }}>
                  Email
                </label>
                <input
                  type="email"
                  className="field"
                  style={{ width: "100%" }}
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="field-label" style={{ marginTop: 0 }}>
                  Password
                </label>
                <input
                  type="password"
                  className="field"
                  style={{ width: "100%" }}
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  required
                />
              </div>
              {loginError && (
                <p style={{ fontSize: 12, color: "#8E262E", margin: 0 }}>
                  {loginError}
                </p>
              )}
              <button
                type="submit"
                className="btn"
                style={{ width: "fit-content" }}
              >
                Sign In / Check Status
              </button>
            </form>

            {loginResult && (
              <div
                style={{
                  marginTop: 20,
                  padding: 18,
                  border: "1px solid var(--line)",
                  background: "#FAF8F5",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: 10,
                  }}
                >
                  <div>
                    <span className="eyebrow">{loginResult.id}</span>
                    <div
                      style={{ fontSize: 16, fontWeight: 600, marginTop: 4 }}
                    >
                      {loginResult.fullName}
                    </div>
                  </div>
                  <span
                    className="pill"
                    style={{
                      background:
                        loginResult.status === "APPROVED"
                          ? "#E3F2E8"
                          : loginResult.status === "REJECTED"
                            ? "#F6E4E4"
                            : "#F4ECDD",
                      color:
                        loginResult.status === "APPROVED"
                          ? "#2A6B41"
                          : loginResult.status === "REJECTED"
                            ? "#8E262E"
                            : "#7A5B32",
                    }}
                  >
                    {loginResult.status}
                  </span>
                </div>

                {loginResult.status === "APPROVED" ? (
                  <div style={{ marginTop: 14 }}>
                    <Link href="/portal/reseller" className="btn">
                      Open Reseller Dashboard →
                    </Link>
                  </div>
                ) : (
                  <p className="muted" style={{ fontSize: 12, marginTop: 12 }}>
                    {loginResult.status === "PENDING"
                      ? "Your reseller account is pending admin approval."
                      : `Rejected: ${loginResult.rejectionReason || "Verification failed."}`}
                  </p>
                )}
              </div>
            )}
          </div>
        )}
      </main>
    </>
  );
}

export function ResellerPortalGate({
  section = "overview",
}: {
  section?: string;
}) {
  const [status, setStatus] = useState<"LOADING" | "OPEN" | "LOCKED">(
    "LOADING",
  );
  const [account, setAccount] = useState<ResellerAccount | null>(null);

  useEffect(() => {
    const activeEmail = localStorage.getItem(ACTIVE_RESELLER_KEY);
    if (!activeEmail) {
      setStatus("LOCKED");
      return;
    }
    const found = readResellers().find(
      (r) => r.email.toLowerCase() === activeEmail.toLowerCase(),
    );
    setAccount(found || null);
    setStatus(found && found.status === "APPROVED" ? "OPEN" : "LOCKED");
  }, []);

  if (status === "LOADING") return null;
  if (status === "OPEN" && account)
    return <ResellerDashboard section={section} reseller={account} />;

  return (
    <>
      <ResellerTopBar />
      <main className="wrap" style={{ padding: "56px 0", maxWidth: 680 }}>
        <div className="panel" style={{ padding: 32 }}>
          <span
            className="pill"
            style={{
              background:
                account?.status === "REJECTED" ? "#F6E4E4" : "#F4ECDD",
              color: account?.status === "REJECTED" ? "#8E262E" : "#7A5B32",
            }}
          >
            {account
              ? `ACCOUNT STATUS: ${account.status}`
              : "RESELLER ACCESS RESTRICTED"}
          </span>
          <h1
            className="serif"
            style={{ fontSize: 34, fontWeight: 400, margin: "14px 0 10px" }}
          >
            {account?.status === "PENDING"
              ? "Your Reseller Account is Pending Admin Approval"
              : "Register or Sign In as an Approved Reseller"}
          </h1>
          <p className="muted" style={{ fontSize: 13, lineHeight: 1.6 }}>
            {account?.status === "PENDING"
              ? `${account.fullName} (${account.id}) is awaiting admin approval. Your Reseller Dashboard and product sharing tools will unlock once approved.`
              : "Only admin-approved resellers can access the Reseller Portal."}
          </p>
          <div
            style={{
              display: "flex",
              gap: 12,
              marginTop: 22,
              flexWrap: "wrap",
            }}
          >
            <Link href="/reseller/register" className="btn btn-outline">
              Register / Sign In
            </Link>
            <Link href="/reseller/approvals" className="btn">
              Admin Approval Queue →
            </Link>
          </div>
        </div>
      </main>
    </>
  );
}

export function AdminResellerApprovalPage() {
  const [list, setList] = useState<ResellerAccount[]>([]);

  useEffect(() => {
    setList(readResellers());
  }, []);

  const updateStatus = (id: string, nextStatus: ResellerStatus) => {
    const updated = list.map((r) =>
      r.id === id
        ? {
            ...r,
            status: nextStatus,
            rejectionReason:
              nextStatus === "REJECTED"
                ? "Profile verification failed"
                : undefined,
          }
        : r,
    );
    saveResellers(updated);
    setList(updated);
  };

  return (
    <>
      <ResellerTopBar />
      <main className="wrap" style={{ padding: "40px 0 72px", maxWidth: 920 }}>
        <span className="eyebrow">Admin Verification</span>
        <h1
          className="serif"
          style={{ fontSize: 38, fontWeight: 400, margin: "8px 0 24px" }}
        >
          Reseller Approval Queue
        </h1>

        {list.length === 0 ? (
          <div className="panel" style={{ padding: 28 }}>
            <p className="muted" style={{ fontSize: 13 }}>
              No reseller applications yet.
            </p>
            <Link
              href="/reseller/register"
              className="btn"
              style={{ marginTop: 12 }}
            >
              Register a Reseller First
            </Link>
          </div>
        ) : (
          <div style={{ display: "grid", gap: 16 }}>
            {list.map((r) => (
              <article key={r.id} className="panel" style={{ padding: 22 }}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    gap: 12,
                    flexWrap: "wrap",
                  }}
                >
                  <div>
                    <span className="eyebrow">
                      {r.id} · Submitted {r.submittedAt}
                    </span>
                    <h2
                      style={{ fontSize: 18, fontWeight: 600, margin: "4px 0" }}
                    >
                      {r.fullName}
                    </h2>
                    <div className="muted" style={{ fontSize: 12 }}>
                      {r.email} · {r.mobile}
                    </div>
                    <div
                      className="muted"
                      style={{ fontSize: 12, marginTop: 4 }}
                    >
                      {r.address}
                    </div>
                  </div>
                  <span
                    className="pill"
                    style={{
                      background:
                        r.status === "APPROVED"
                          ? "#E3F2E8"
                          : r.status === "REJECTED"
                            ? "#F6E4E4"
                            : "#F4ECDD",
                      color:
                        r.status === "APPROVED"
                          ? "#2A6B41"
                          : r.status === "REJECTED"
                            ? "#8E262E"
                            : "#7A5B32",
                    }}
                  >
                    {r.status}
                  </span>
                </div>

                <div
                  style={{
                    display: "flex",
                    gap: 10,
                    marginTop: 16,
                    flexWrap: "wrap",
                  }}
                >
                  {r.status !== "APPROVED" && (
                    <button
                      type="button"
                      className="btn"
                      style={{ padding: "8px 14px", fontSize: 10 }}
                      onClick={() => updateStatus(r.id, "APPROVED")}
                    >
                      Approve Reseller
                    </button>
                  )}
                  {r.status !== "REJECTED" && (
                    <button
                      type="button"
                      className="btn btn-outline"
                      style={{ padding: "8px 14px", fontSize: 10 }}
                      onClick={() => updateStatus(r.id, "REJECTED")}
                    >
                      Reject
                    </button>
                  )}
                  {r.status === "APPROVED" && (
                    <Link
                      href="/portal/reseller"
                      className="btn btn-outline"
                      style={{ padding: "8px 14px", fontSize: 10 }}
                    >
                      Open Unlocked Reseller Dashboard →
                    </Link>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </>
  );
}
