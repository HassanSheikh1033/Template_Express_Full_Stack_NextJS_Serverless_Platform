import { downloadImage } from "@/lib/utils/download-image";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { imageUrl } = body;

    if (!imageUrl) {
      return NextResponse.json(
        { success: false, message: "Image URL is required" },
        { status: 400 }
      );
    }

    const savedPath = await downloadImage(imageUrl);
    return NextResponse.json({ success: true, path: savedPath });
  } catch (error) {
    console.error("Error processing image download:", error);
    return NextResponse.json(
      { success: false, message: "Failed to download image" },
      { status: 500 }
    );
  }
}
