"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { SellerDashboard } from "@/components/seller-dashboard";

export type SellerStatus = "PENDING" | "APPROVED" | "REJECTED";

export type SellerDocument = {
  docType: string;
  fileName: string;
  sizeKb: number;
};

export type SellerApplication = {
  id: string;
  businessName: string;
  contactPerson: string;
  email: string;
  mobile: string;
  businessAddress: string;
  gstin?: string;
  documents: SellerDocument[];
  status: SellerStatus;
  submittedAt: string;
  rejectionReason?: string;
};

const STORAGE_KEY = "drapexis-seller-applications";
const ACTIVE_SELLER_KEY = "drapexis-active-seller";

const REQUIRED_DOCS = [
  { key: "pan", label: "PAN Card (Business / Proprietor) *" },
  {
    key: "registration",
    label: "Business Registration / Incorporation Proof *",
  },
  { key: "bank", label: "Cancelled Cheque / Bank Proof *" },
  { key: "gst", label: "GST Certificate (if GSTIN provided)" },
] as const;

function readApplications(): SellerApplication[] {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch {
    return [];
  }
}

function saveApplications(list: SellerApplication[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

function SellerTopBar() {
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
          href="/seller/register"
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
            Seller Portal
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
          <Link href="/seller/register" style={{ color: "#F5F3EF" }}>
            Register / Status
          </Link>
          <Link href="/portal/seller" style={{ color: "#F5F3EF" }}>
            Seller Dashboard
          </Link>
          <Link href="/seller/approvals" style={{ color: "#C8A97E" }}>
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

export function SellerRegisterPage({ mode = "register" }: { mode?: string }) {
  if (mode === "approvals") return <AdminSellerApprovalPage />;

  const [tab, setTab] = useState<"register" | "status">(
    mode === "login" || mode === "status" ? "status" : "register",
  );

  // Registration form fields
  const [businessName, setBusinessName] = useState("");
  const [contactPerson, setContactPerson] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [businessAddress, setBusinessAddress] = useState("");
  const [gstin, setGstin] = useState("");
  const [docs, setDocs] = useState<Record<string, SellerDocument>>({});
  const [error, setError] = useState("");
  const [submittedApp, setSubmittedApp] = useState<SellerApplication | null>(
    null,
  );

  // Status / Login lookup
  const [lookupEmail, setLookupEmail] = useState("");
  const [lookupResult, setLookupResult] = useState<SellerApplication | null>(
    null,
  );
  const [lookupMsg, setLookupMsg] = useState("");

  useEffect(() => {
    const activeEmail = localStorage.getItem(ACTIVE_SELLER_KEY);
    if (activeEmail) {
      const found = readApplications().find(
        (a) => a.email.toLowerCase() === activeEmail.toLowerCase(),
      );
      if (found) setLookupResult(found);
    }
  }, []);

  const handleFileChange = (docKey: string, label: string, file?: File) => {
    if (!file) return;
    setDocs((prev) => ({
      ...prev,
      [docKey]: {
        docType: label.replace(" *", ""),
        fileName: file.name,
        sizeKb: Math.max(1, Math.round(file.size / 1024)),
      },
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (
      !businessName.trim() ||
      !contactPerson.trim() ||
      !email.trim() ||
      !businessAddress.trim()
    ) {
      setError("Please fill in all required business and contact fields.");
      return;
    }
    if (!/^\d{10}$/.test(mobile.replace(/\D/g, ""))) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }
    if (gstin.trim() && !/^[0-9A-Z]{15}$/i.test(gstin.trim())) {
      setError(
        "GSTIN must be 15 alphanumeric characters (or leave blank if not applicable).",
      );
      return;
    }
    if (!docs.pan || !docs.registration || !docs.bank) {
      setError(
        "Please upload all 3 required business documents (PAN, Business Registration, Bank Proof).",
      );
      return;
    }

    const existing = readApplications();
    const duplicate = existing.find(
      (a) => a.email.toLowerCase() === email.trim().toLowerCase(),
    );
    if (duplicate) {
      setError(
        "An application with this email already exists. Check your status in the Login / Status tab.",
      );
      return;
    }

    const newApp: SellerApplication = {
      id: `SLR-${Date.now().toString().slice(-6)}`,
      businessName: businessName.trim(),
      contactPerson: contactPerson.trim(),
      email: email.trim().toLowerCase(),
      mobile: mobile.replace(/\D/g, ""),
      businessAddress: businessAddress.trim(),
      gstin: gstin.trim().toUpperCase() || undefined,
      documents: Object.values(docs),
      status: "PENDING",
      submittedAt: new Date().toLocaleString("en-IN"),
    };

    saveApplications([newApp, ...existing]);
    localStorage.setItem(ACTIVE_SELLER_KEY, newApp.email);
    setSubmittedApp(newApp);
  };

  const handleStatusLookup = (e: React.FormEvent) => {
    e.preventDefault();
    setLookupMsg("");
    const found = readApplications().find(
      (a) => a.email.toLowerCase() === lookupEmail.trim().toLowerCase(),
    );
    if (!found) {
      setLookupResult(null);
      setLookupMsg("No seller application found for this email.");
      return;
    }
    localStorage.setItem(ACTIVE_SELLER_KEY, found.email);
    setLookupResult(found);
  };

  return (
    <>
      <SellerTopBar />
      <main className="wrap" style={{ padding: "40px 0 72px", maxWidth: 860 }}>
        <span className="eyebrow">Drapexis Seller Central</span>
        <h1
          className="serif"
          style={{ fontSize: 42, fontWeight: 400, margin: "8px 0 12px" }}
        >
          Seller Onboarding &amp; Portal Access
        </h1>
        <p className="muted" style={{ fontSize: 13, marginBottom: 24 }}>
          Register your business to sell on Drapexis. Every seller account
          remains <strong>Pending</strong> until verified and approved by our
          Admin team.
        </p>

        {/* Mode Switcher */}
        <div style={{ display: "flex", gap: 10, marginBottom: 24 }}>
          <button
            type="button"
            className={tab === "register" ? "btn" : "btn btn-outline"}
            onClick={() => {
              setTab("register");
              setSubmittedApp(null);
            }}
          >
            New Seller Registration
          </button>
          <button
            type="button"
            className={tab === "status" ? "btn" : "btn btn-outline"}
            onClick={() => setTab("status")}
          >
            Seller Login / Approval Status
          </button>
        </div>

        {/* Submitted Confirmation */}
        {tab === "register" && submittedApp ? (
          <div className="panel" style={{ padding: 28 }}>
            <span
              className="pill"
              style={{ background: "#F4ECDD", color: "#7A5B32" }}
            >
              STATUS: {submittedApp.status} ADMIN APPROVAL
            </span>
            <h2
              className="serif"
              style={{ fontSize: 28, fontWeight: 400, margin: "14px 0 8px" }}
            >
              Application #{submittedApp.id} Received
            </h2>
            <p className="muted" style={{ fontSize: 13, lineHeight: 1.6 }}>
              Thank you, <strong>{submittedApp.contactPerson}</strong>. Your
              seller account for <strong>{submittedApp.businessName}</strong> is
              currently <strong>Pending</strong> admin verification. Your Seller
              Dashboard will unlock automatically once approved.
            </p>

            <div
              style={{
                marginTop: 18,
                padding: 16,
                border: "1px solid var(--line)",
                background: "#FAF8F5",
                fontSize: 12,
                display: "grid",
                gap: 6,
              }}
            >
              <div>
                <strong>Email:</strong> {submittedApp.email}
              </div>
              <div>
                <strong>Mobile:</strong> {submittedApp.mobile}
              </div>
              <div>
                <strong>Address:</strong> {submittedApp.businessAddress}
              </div>
              <div>
                <strong>GSTIN:</strong> {submittedApp.gstin || "Not applicable"}
              </div>
              <div>
                <strong>Documents ({submittedApp.documents.length}):</strong>{" "}
                {submittedApp.documents.map((d) => d.fileName).join(", ")}
              </div>
            </div>

            <div
              style={{
                display: "flex",
                gap: 12,
                marginTop: 22,
                flexWrap: "wrap",
              }}
            >
              <Link href="/portal/seller" className="btn btn-outline">
                Try Opening Seller Dashboard
              </Link>
              <Link href="/seller/approvals" className="btn">
                Go to Admin Approval Queue →
              </Link>
            </div>
          </div>
        ) : tab === "register" ? (
          /* 4.1 Seller Registration Form */
          <form
            onSubmit={handleSubmit}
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
                gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
                gap: 16,
              }}
            >
              <div>
                <label className="field-label" style={{ marginTop: 0 }}>
                  Seller / Business Name *
                </label>
                <input
                  className="field"
                  style={{ width: "100%" }}
                  placeholder="e.g. Atelier Loom Pvt. Ltd."
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="field-label" style={{ marginTop: 0 }}>
                  Contact Person *
                </label>
                <input
                  className="field"
                  style={{ width: "100%" }}
                  placeholder="Full name"
                  value={contactPerson}
                  onChange={(e) => setContactPerson(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="field-label" style={{ marginTop: 0 }}>
                  Business Email *
                </label>
                <input
                  type="email"
                  className="field"
                  style={{ width: "100%" }}
                  placeholder="seller@brand.com"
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
            </div>

            <div style={{ marginTop: 16 }}>
              <label className="field-label" style={{ marginTop: 0 }}>
                Business Address *
              </label>
              <textarea
                className="field"
                style={{ width: "100%", minHeight: 74, resize: "vertical" }}
                placeholder="Registered street address, city, state, PIN code"
                value={businessAddress}
                onChange={(e) => setBusinessAddress(e.target.value)}
                required
              />
            </div>

            <div style={{ marginTop: 16 }}>
              <label className="field-label" style={{ marginTop: 0 }}>
                GSTIN (if applicable)
              </label>
              <input
                className="field"
                style={{ width: "100%", textTransform: "uppercase" }}
                placeholder="15-character GSTIN (optional, e.g. 29ABCDE1234F1Z5)"
                maxLength={15}
                value={gstin}
                onChange={(e) => setGstin(e.target.value)}
              />
            </div>

            {/* Required Business Documents */}
            <div
              style={{
                marginTop: 24,
                paddingTop: 20,
                borderTop: "1px solid var(--line)",
              }}
            >
              <div
                className="field-label"
                style={{ marginTop: 0, marginBottom: 12 }}
              >
                Required Business Documents (PDF, JPG, PNG)
              </div>
              <div style={{ display: "grid", gap: 12 }}>
                {REQUIRED_DOCS.map((doc) => (
                  <div
                    key={doc.key}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: 12,
                      flexWrap: "wrap",
                      padding: "12px 14px",
                      border: "1px solid var(--line)",
                      background: "#FAF8F5",
                    }}
                  >
                    <div>
                      <div style={{ fontSize: 12, fontWeight: 500 }}>
                        {doc.label}
                      </div>
                      {docs[doc.key] ? (
                        <div
                          style={{
                            fontSize: 11,
                            color: "#2A6B41",
                            marginTop: 3,
                          }}
                        >
                          ✓ Uploaded: {docs[doc.key].fileName} (
                          {docs[doc.key].sizeKb} KB)
                        </div>
                      ) : (
                        <div
                          className="muted"
                          style={{ fontSize: 11, marginTop: 3 }}
                        >
                          No file selected
                        </div>
                      )}
                    </div>
                    <input
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png"
                      onChange={(e) =>
                        handleFileChange(
                          doc.key,
                          doc.label,
                          e.target.files?.[0],
                        )
                      }
                      style={{ fontSize: 11 }}
                    />
                  </div>
                ))}
              </div>
            </div>

            <div
              style={{
                marginTop: 24,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: 12,
              }}
            >
              <span className="muted" style={{ fontSize: 11 }}>
                Account status will remain <strong>PENDING</strong> until admin
                approval.
              </span>
              <button type="submit" className="btn">
                Submit Seller Application
              </button>
            </div>
          </form>
        ) : (
          /* Status / Login Check */
          <div className="panel" style={{ padding: 28 }}>
            <form
              onSubmit={handleStatusLookup}
              style={{ display: "flex", gap: 10, flexWrap: "wrap" }}
            >
              <input
                type="email"
                className="field"
                style={{ flex: 1, minWidth: 240 }}
                placeholder="Enter your registered seller email"
                value={lookupEmail}
                onChange={(e) => setLookupEmail(e.target.value)}
                required
              />
              <button type="submit" className="btn">
                Check Status / Sign In
              </button>
            </form>

            {lookupMsg && (
              <p style={{ fontSize: 12, color: "#8E262E", marginTop: 14 }}>
                {lookupMsg}
              </p>
            )}

            {lookupResult && (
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
                    <span className="eyebrow">
                      Application #{lookupResult.id}
                    </span>
                    <div
                      style={{ fontSize: 16, fontWeight: 600, marginTop: 4 }}
                    >
                      {lookupResult.businessName}
                    </div>
                  </div>
                  <span
                    className="pill"
                    style={{
                      background:
                        lookupResult.status === "APPROVED"
                          ? "#E3F2E8"
                          : lookupResult.status === "REJECTED"
                            ? "#F6E4E4"
                            : "#F4ECDD",
                      color:
                        lookupResult.status === "APPROVED"
                          ? "#2A6B41"
                          : lookupResult.status === "REJECTED"
                            ? "#8E262E"
                            : "#7A5B32",
                    }}
                  >
                    {lookupResult.status}
                  </span>
                </div>

                {lookupResult.status === "APPROVED" ? (
                  <div style={{ marginTop: 16 }}>
                    <p
                      style={{
                        fontSize: 12,
                        color: "#2A6B41",
                        marginBottom: 12,
                      }}
                    >
                      Your seller account is approved! You can now enter your
                      Seller Dashboard.
                    </p>
                    <Link href="/portal/seller" className="btn">
                      Open Seller Dashboard →
                    </Link>
                  </div>
                ) : lookupResult.status === "REJECTED" ? (
                  <p style={{ fontSize: 12, color: "#8E262E", marginTop: 12 }}>
                    Application rejected. Reason:{" "}
                    {lookupResult.rejectionReason ||
                      "Document verification failed."}
                  </p>
                ) : (
                  <p className="muted" style={{ fontSize: 12, marginTop: 12 }}>
                    Your account is still <strong>PENDING</strong> admin
                    approval. Dashboard access is locked until approved.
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

/**
 * Gate for /portal/seller:
 * Blocks access if the active seller is still PENDING or REJECTED.
 */
export function SellerPortalGate({
  section = "overview",
}: {
  section?: string;
}) {
  const [status, setStatus] = useState<"LOADING" | "OPEN" | "LOCKED">(
    "LOADING",
  );
  const [app, setApp] = useState<SellerApplication | null>(null);

  useEffect(() => {
    const activeEmail = localStorage.getItem(ACTIVE_SELLER_KEY);
    if (!activeEmail) {
      setStatus("LOCKED");
      return;
    }
    const found = readApplications().find(
      (a) => a.email.toLowerCase() === activeEmail.toLowerCase(),
    );
    setApp(found || null);
    if (found && found.status === "APPROVED") {
      setStatus("OPEN");
    } else {
      setStatus("LOCKED");
    }
  }, []);

  if (status === "LOADING") return null;
  if (status === "OPEN" && app)
    return <SellerDashboard section={section} seller={app} />;

  return (
    <>
      <SellerTopBar />
      <main className="wrap" style={{ padding: "56px 0", maxWidth: 680 }}>
        <div className="panel" style={{ padding: 32 }}>
          <span
            className="pill"
            style={{
              background: app?.status === "REJECTED" ? "#F6E4E4" : "#F4ECDD",
              color: app?.status === "REJECTED" ? "#8E262E" : "#7A5B32",
            }}
          >
            {app ? `ACCOUNT STATUS: ${app.status}` : "SELLER ACCESS RESTRICTED"}
          </span>
          <h1
            className="serif"
            style={{ fontSize: 34, fontWeight: 400, margin: "14px 0 10px" }}
          >
            {app?.status === "PENDING"
              ? "Your Seller Account is Pending Admin Approval"
              : app?.status === "REJECTED"
                ? "Your Seller Application Was Not Approved"
                : "Register or Sign In as an Approved Seller"}
          </h1>
          <p className="muted" style={{ fontSize: 13, lineHeight: 1.6 }}>
            {app?.status === "PENDING"
              ? `${app.businessName} (#${app.id}) is awaiting verification of your business details and uploaded documents. Once an Admin approves your account, your Seller Dashboard will unlock immediately.`
              : "Only admin-approved sellers can access the Seller Dashboard."}
          </p>

          <div
            style={{
              display: "flex",
              gap: 12,
              marginTop: 22,
              flexWrap: "wrap",
            }}
          >
            <Link href="/seller/register" className="btn btn-outline">
              {app ? "View Application Status" : "Register as Seller"}
            </Link>
            <Link href="/seller/approvals" className="btn">
              Admin Approval Queue →
            </Link>
          </div>
        </div>
      </main>
    </>
  );
}

/**
 * Admin Seller Approval Queue (/seller/approvals)
 * Lets you test approving or rejecting pending seller applications.
 */
export function AdminSellerApprovalPage() {
  const [apps, setApps] = useState<SellerApplication[]>([]);

  useEffect(() => {
    setApps(readApplications());
  }, []);

  const updateStatus = (id: string, nextStatus: SellerStatus) => {
    const updated = apps.map((a) =>
      a.id === id
        ? {
            ...a,
            status: nextStatus,
            rejectionReason:
              nextStatus === "REJECTED"
                ? "Incomplete KYC / document mismatch"
                : undefined,
          }
        : a,
    );
    saveApplications(updated);
    setApps(updated);
  };

  return (
    <>
      <SellerTopBar />
      <main className="wrap" style={{ padding: "40px 0 72px", maxWidth: 960 }}>
        <span className="eyebrow">Admin Verification</span>
        <h1
          className="serif"
          style={{ fontSize: 38, fontWeight: 400, margin: "8px 0 24px" }}
        >
          Seller Approval Queue
        </h1>

        {apps.length === 0 ? (
          <div className="panel" style={{ padding: 28 }}>
            <p className="muted" style={{ fontSize: 13 }}>
              No seller applications submitted yet.
            </p>
            <Link
              href="/seller/register"
              className="btn"
              style={{ marginTop: 12 }}
            >
              Register a Seller First
            </Link>
          </div>
        ) : (
          <div style={{ display: "grid", gap: 16 }}>
            {apps.map((a) => (
              <article key={a.id} className="panel" style={{ padding: 22 }}>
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
                      {a.id} · Submitted {a.submittedAt}
                    </span>
                    <h2
                      style={{ fontSize: 18, fontWeight: 600, margin: "4px 0" }}
                    >
                      {a.businessName}
                    </h2>
                    <div className="muted" style={{ fontSize: 12 }}>
                      {a.contactPerson} · {a.email} · {a.mobile}
                    </div>
                    <div
                      className="muted"
                      style={{ fontSize: 12, marginTop: 4 }}
                    >
                      {a.businessAddress}{" "}
                      {a.gstin ? `· GSTIN: ${a.gstin}` : "· No GSTIN"}
                    </div>
                    <div style={{ fontSize: 11, marginTop: 8 }}>
                      <strong>Docs:</strong>{" "}
                      {a.documents
                        .map((d) => `${d.docType} (${d.fileName})`)
                        .join(" | ")}
                    </div>
                  </div>

                  <span
                    className="pill"
                    style={{
                      background:
                        a.status === "APPROVED"
                          ? "#E3F2E8"
                          : a.status === "REJECTED"
                            ? "#F6E4E4"
                            : "#F4ECDD",
                      color:
                        a.status === "APPROVED"
                          ? "#2A6B41"
                          : a.status === "REJECTED"
                            ? "#8E262E"
                            : "#7A5B32",
                    }}
                  >
                    {a.status}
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
                  {a.status !== "APPROVED" && (
                    <button
                      type="button"
                      className="btn"
                      style={{ padding: "8px 14px", fontSize: 10 }}
                      onClick={() => updateStatus(a.id, "APPROVED")}
                    >
                      Approve Seller
                    </button>
                  )}
                  {a.status !== "REJECTED" && (
                    <button
                      type="button"
                      className="btn btn-outline"
                      style={{ padding: "8px 14px", fontSize: 10 }}
                      onClick={() => updateStatus(a.id, "REJECTED")}
                    >
                      Reject
                    </button>
                  )}
                  {a.status === "APPROVED" && (
                    <Link
                      href="/portal/seller"
                      className="btn btn-outline"
                      style={{ padding: "8px 14px", fontSize: 10 }}
                    >
                      Open Unlocked Seller Dashboard →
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
