"use client";

import { useEffect, useState } from "react";
import {
  captureResellerRefFromUrl,
  clearResellerRef,
  type ResellerRefData,
} from "@/lib/order-flow";

export function ResellerRefBanner() {
  const [refData, setRefData] = useState<ResellerRefData | null>(null);

  useEffect(() => {
    setRefData(captureResellerRefFromUrl());
  }, []);

  if (!refData) return null;

  return (
    <div
      style={{
        background: "#1A1A1A",
        color: "#F5F3EF",
        fontSize: 11,
        padding: "7px 16px",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        gap: 14,
        flexWrap: "wrap",
      }}
    >
      <span>
        Shopping via Reseller Link:{" "}
        <strong style={{ color: "#C8A97E" }}>{refData.ref}</strong>
        {refData.price
          ? ` · Reseller Price ₹${refData.price.toLocaleString("en-IN")}`
          : ""}
      </span>
      <button
        type="button"
        onClick={() => {
          clearResellerRef();
          setRefData(null);
        }}
        style={{
          border: 0,
          background: "transparent",
          color: "rgba(245,243,239,.65)",
          textDecoration: "underline",
          cursor: "pointer",
          fontSize: 10,
        }}
      >
        Clear
      </button>
    </div>
  );
}
