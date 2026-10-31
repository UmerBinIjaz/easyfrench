import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";

/**
 * GET /api/teacher/enrollments
 * Returns all enrollments for courses created by the authenticated teacher.
 * Admins get all enrollments across all courses.
 */
export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (session.user.role !== "TEACHER" && session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const whereClause =
      session.user.role === "TEACHER"
        ? { course: { createdById: session.user.id } }
        : {};

    const enrollments = await prisma.enrollment.findMany({
      where: whereClause,
      include: {
        student: { select: { id: true, name: true, email: true } },
        course: { select: { id: true, title: true } },
      },
      orderBy: [{ course: { title: "asc" } }, { enrolledAt: "asc" }],
    });

    return NextResponse.json(enrollments);
  } catch (error) {
    console.error("Error fetching teacher enrollments:", error);
    return NextResponse.json(
      { error: "Failed to fetch enrollments" },
      { status: 500 }
    );
  }
}

