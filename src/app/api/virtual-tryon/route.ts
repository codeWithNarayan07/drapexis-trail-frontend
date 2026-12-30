import { NextResponse } from "next/server";
import { Client } from "@gradio/client";

export const maxDuration = 60;

async function toBlob(src: string): Promise<Blob> {
  const res = await fetch(src);
  if (!res.ok) throw new Error("Failed to load image for virtual try-on.");
  return res.blob();
}

export async function POST(req: Request) {
  try {
    const { userImage, productImage, productName } = await req.json();

    if (!userImage || !productImage) {
      return NextResponse.json(
        { error: "Both a user photo and a product image are required." },
        { status: 400 },
      );
    }

    const [humanBlob, garmentBlob] = await Promise.all([
      toBlob(userImage),
      toBlob(productImage),
    ]);

    const app = await Client.connect("yisol/IDM-VTON");
    const result = await app.predict("/tryon", {
      dict: { background: humanBlob, layers: [], composite: null },
      garm_img: garmentBlob,
      garment_des: productName || "clothing garment",
      is_checked: true, // auto-generate mask
      is_checked_crop: false, // auto-crop & resize to 3:4
      denoise_steps: 30,
      seed: 42,
    });

    const data = result.data as Array<{ url?: string }>;
    const generatedUrl = data?.[0]?.url;

    if (!generatedUrl) {
      return NextResponse.json(
        { error: "IDM-VTON did not return an image. Try again shortly." },
        { status: 502 },
      );
    }

    return NextResponse.json({
      mode: "live_free",
      resultImage: generatedUrl,
      productOverlay: null,
      productName: productName || "Garment",
      message:
        "Generated free via Hugging Face IDM-VTON (non-commercial demo).",
    });
  } catch (err) {
    console.error("IDM-VTON error:", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Free virtual try-on quota reached or space busy. Try again later.",
      },
      { status: 500 },
    );
  }
}
