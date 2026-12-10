import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { badRequest, notFound, requireAdminSession, serverError } from "@/lib/auth";
import { GraduateSignup } from "@/models/GraduateSignup";

type Params = { params: Promise<{ graduateId: string }> };

export async function GET(_request: Request, { params }: Params) {
  try {
    const { error } = await requireAdminSession();
    if (error) return error;

    const { graduateId } = await params;
    if (!mongoose.Types.ObjectId.isValid(graduateId)) {
      return badRequest("Invalid graduate signup id.");
    }
    await connectDB();
    const graduate = await GraduateSignup.findById(graduateId)
      .select("cvFileName cvMimeType cvFileData")
      .lean<{
        cvFileName?: string;
        cvMimeType?: string;
        cvFileData?: Buffer;
      }>();
    if (!graduate?.cvFileData || !graduate.cvFileName) {
      return notFound("CV file not found.");
    }

    return new NextResponse(new Uint8Array(graduate.cvFileData), {
      headers: {
        "Content-Type": graduate.cvMimeType || "application/octet-stream",
        "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(graduate.cvFileName)}`,
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    console.error("Admin graduate CV download error:", error);
    return serverError();
  }
}
