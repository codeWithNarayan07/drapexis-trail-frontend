import { NextResponse } from "next/server";
import crypto from "crypto";

export async function POST(req: Request) {
  try {
    const { amount, currency = "INR", receipt } = await req.json();

    if (!amount || Number(amount) <= 0) {
      return NextResponse.json(
        { error: "Invalid order amount" },
        { status: 400 },
      );
    }

    const amountInPaise = Math.round(Number(amount) * 100);
    const keyId =
      process.env.RAZORPAY_KEY_ID || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    // Live Razorpay Test/Sandbox API call if keys are present in .env.local
    if (keyId && keySecret) {
      const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
      const res = await fetch("https://api.razorpay.com/v1/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Basic ${auth}`,
        },
        body: JSON.stringify({
          amount: amountInPaise,
          currency,
          receipt: receipt || `rcpt_${Date.now()}`,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        return NextResponse.json(
          {
            error: data?.error?.description || "Razorpay order creation failed",
          },
          { status: 502 },
        );
      }

      return NextResponse.json({
        mode: "razorpay_sandbox",
        keyId,
        orderId: data.id,
        amount: data.amount,
        currency: data.currency,
      });
    }

    // Fallback: Signed Demo Sandbox Order when .env.local keys aren't set yet
    const demoOrderId = `order_demo_${Date.now()}`;
    const demoPaymentId = `pay_demo_${Date.now().toString().slice(-6)}`;
    const demoSecret = "drapexis_demo_sandbox_secret";
    const demoSignature = crypto
      .createHmac("sha256", demoSecret)
      .update(`${demoOrderId}|${demoPaymentId}`)
      .digest("hex");

    return NextResponse.json({
      mode: "demo_sandbox",
      orderId: demoOrderId,
      amount: amountInPaise,
      currency,
      demoPaymentId,
      demoSignature,
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to create payment order" },
      { status: 500 },
    );
  }
}
