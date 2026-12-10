import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import { badRequest, serverError } from "@/lib/auth";
import { GraduateSignup } from "@/models/GraduateSignup";
import { getMaintenanceResponse } from "@/lib/platform-settings";

export const runtime = "nodejs";

const signupSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(254),
  phone: z.string().trim().max(40).optional(),
  degree: z.string().trim().max(160).optional(),
  graduationYear: z.string().regex(/^\d{4}$/).optional(),
});

const MAX_CV_SIZE = 4 * 1024 * 1024;
const WORD_MIME_TYPES = {
  doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
};

function isValidCvFile(extension: string, data: Buffer) {
  if (extension === "pdf") return data.subarray(0, 5).toString() === "%PDF-";
  if (extension === "docx") return data[0] === 0x50 && data[1] === 0x4b;
  return extension === "doc" && data.subarray(0, 8).equals(
    Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]),
  );
}

export async function POST(request: NextRequest) {
  try {
    await connectDB();
    const maintenanceResponse = await getMaintenanceResponse();
    if (maintenanceResponse) return maintenanceResponse;

    const form = await request.formData();
    const parsed = signupSchema.safeParse({
      fullName: form.get("fullName"),
      email: form.get("email"),
      phone: form.get("phone") || undefined,
      degree: form.get("degree") || undefined,
      graduationYear: form.get("graduationYear") || undefined,
    });
    if (!parsed.success) {
      return badRequest(parsed.error.issues[0]?.message || "Please check your details.");
    }

    const cvFile = form.get("cvFile");
    if (!(cvFile instanceof File)) return badRequest("Please upload your CV.");
    if (cvFile.size === 0 || cvFile.size > MAX_CV_SIZE) {
      return badRequest("CV must be a non-empty file no larger than 4 MB.");
    }
    const extension = cvFile.name.split(".").pop()?.toLowerCase() || "";
    if (!["pdf", "doc", "docx"].includes(extension)) {
      return badRequest("CV must be a PDF or Word document (.pdf, .doc, or .docx).");
    }
    const data = Buffer.from(await cvFile.arrayBuffer());
    if (!isValidCvFile(extension, data)) {
      return badRequest("The uploaded file does not match its file type.");
    }

    const email = parsed.data.email.toLowerCase();
    if (await GraduateSignup.exists({ email })) {
      return NextResponse.json(
        { error: "A graduate signup with this email already exists. Please contact Hirzo if you need to update your CV." },
        { status: 409 },
      );
    }

    const safeFileName = cvFile.name
      .split(/[\\/]/)
      .pop()!
      .replace(/[\u0000-\u001f\u007f]/g, "")
      .slice(0, 255);
    const cvMimeType = extension === "pdf"
      ? "application/pdf"
      : WORD_MIME_TYPES[extension as keyof typeof WORD_MIME_TYPES];

    try {
      await GraduateSignup.create({
        ...parsed.data,
        email,
        graduationYear: parsed.data.graduationYear
          ? Number(parsed.data.graduationYear)
          : undefined,
        cvFileName: safeFileName,
        cvMimeType,
        cvFileData: data,
      });
    } catch (error) {
      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        (error as { code: number }).code === 11000
      ) {
        return NextResponse.json(
          { error: "A graduate signup with this email already exists." },
          { status: 409 },
        );
      }
      throw error;
    }

    return NextResponse.json({ success: true }, { status: 201 });
  } catch (error) {
    console.error("Graduate signup error:", error);
    return serverError();
  }
}
