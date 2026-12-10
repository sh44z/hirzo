import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { requireAdminSession, serverError } from "@/lib/auth";
import { GraduateSignup } from "@/models/GraduateSignup";

export async function GET() {
  try {
    const { error } = await requireAdminSession();
    if (error) return error;
    await connectDB();

    const graduates = await GraduateSignup.find()
      .select("-cvFileData")
      .sort({ createdAt: -1 })
      .limit(500)
      .lean();

    return NextResponse.json({
      graduates: graduates.map((graduate) => ({
        id: String(graduate._id),
        fullName: graduate.fullName,
        email: graduate.email,
        phone: graduate.phone || "",
        degree: graduate.degree || "",
        graduationYear: graduate.graduationYear,
        createdAt: graduate.createdAt,
        cvDownloadUrl: `/api/admin/graduates/${String(graduate._id)}/cv`,
      })),
    });
  } catch (error) {
    console.error("Admin graduates error:", error);
    return serverError();
  }
}
