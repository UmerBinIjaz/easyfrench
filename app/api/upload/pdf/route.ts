import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { uploadToCloudinary } from "@/lib/cloudinary";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (
      !session ||
      (session.user.role !== "ADMIN" && session.user.role !== "TEACHER")
    ) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file || typeof file === "string") {
      return NextResponse.json(
        { error: "No file provided" },
        { status: 400 }
      );
    }

    // Accept by MIME type OR by file extension (some browsers send
    // "application/octet-stream" for PDFs depending on OS settings)
    const isPdf =
      file.type === "application/pdf" ||
      file.name.toLowerCase().endsWith(".pdf");

    if (!isPdf) {
      return NextResponse.json(
        { error: "Only PDF files are allowed" },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // For Cloudinary 'raw' resource_type, the extension (.pdf) MUST be part of public_id.
    // Otherwise Cloudinary saves it without an extension, and appending .pdf causes a 404.
    const cleanBaseName = file.name
      .replace(/\.pdf$/i, "")
      .replace(/[^a-zA-Z0-9_-]/g, "_");
    const uniquePublicId = `${cleanBaseName}-${Date.now()}.pdf`;

    const result = await uploadToCloudinary(buffer, {
      folder: "lacademie/pdfs",
      resource_type: "raw",
      public_id: uniquePublicId,
    });

    return NextResponse.json({ url: result.secure_url });
  } catch (error) {
    console.error("Error uploading PDF:", error);
    return NextResponse.json(
      { error: "Failed to upload PDF" },
      { status: 500 }
    );
  }
}
