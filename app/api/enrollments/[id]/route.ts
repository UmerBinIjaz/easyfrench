import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";

const VALID_STATUSES = ["ACTIVE", "SUSPENDED", "COMPLETED"] as const;
type EnrollmentStatus = (typeof VALID_STATUSES)[number];

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Only TEACHER or ADMIN can change enrollment status
    if (session.user.role !== "TEACHER" && session.user.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Forbidden: only teachers or admins can update enrollment status" },
        { status: 403 }
      );
    }

    const { id } = await params;
    const body = await req.json();
    const { status } = body;

    // Validate the requested status against the enum
    if (!status || !VALID_STATUSES.includes(status as EnrollmentStatus)) {
      return NextResponse.json(
        { error: `Invalid status. Must be one of: ${VALID_STATUSES.join(", ")}` },
        { status: 400 }
      );
    }

    // Verify the enrollment exists
    const enrollment = await prisma.enrollment.findUnique({
      where: { id },
      include: {
        course: { select: { id: true, createdById: true } },
        student: { select: { id: true, name: true, email: true } },
      },
    });

    if (!enrollment) {
      return NextResponse.json({ error: "Enrollment not found" }, { status: 404 });
    }

    // TEACHER authorization: verify they own the course (admins can update any)
    if (session.user.role === "TEACHER") {
      if (enrollment.course.createdById !== session.user.id) {
        return NextResponse.json(
          { error: "Forbidden: you can only manage enrollments for your own courses" },
          { status: 403 }
        );
      }
    }

    // Update enrollment status only — no other fields changed
    const updated = await prisma.enrollment.update({
      where: { id },
      data: {
        status: status as EnrollmentStatus,
        // Set completedAt when status is COMPLETED
        ...(status === "COMPLETED" && !enrollment.completedAt
          ? { completedAt: new Date() }
          : {}),
        // Clear completedAt if reverting from COMPLETED
        ...(status !== "COMPLETED" && enrollment.status === "COMPLETED"
          ? { completedAt: null }
          : {}),
      },
      include: {
        course: { select: { id: true, title: true } },
        student: { select: { id: true, name: true, email: true } },
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Error updating enrollment status:", error);
    return NextResponse.json(
      { error: "Failed to update enrollment status" },
      { status: 500 }
    );
  }
}

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    const enrollment = await prisma.enrollment.findUnique({
      where: { id },
      include: {
        course: { select: { id: true, title: true } },
        student: { select: { id: true, name: true, email: true } },
      },
    });

    if (!enrollment) {
      return NextResponse.json({ error: "Enrollment not found" }, { status: 404 });
    }

    // Students can only see their own enrollments
    if (session.user.role === "STUDENT" && enrollment.studentId !== session.user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    return NextResponse.json(enrollment);
  } catch (error) {
    console.error("Error fetching enrollment:", error);
    return NextResponse.json({ error: "Failed to fetch enrollment" }, { status: 500 });
  }
}

