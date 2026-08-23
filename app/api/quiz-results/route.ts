import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Support optional quizId filter to get result for a specific quiz
    const { searchParams } = new URL(req.url);
    const quizId = searchParams.get("quizId");

    const where: any = { studentId: session.user.id };
    if (quizId) {
      where.quizId = quizId;
    }

    const results = await prisma.quizResult.findMany({
      where,
      orderBy: { completedAt: "desc" },
    });

    return NextResponse.json(results);
  } catch (error) {
    console.error("Error fetching quiz results:", error);
    return NextResponse.json({ error: "Failed to fetch quiz results" }, { status: 500 });
  }
}

/**
 * DELETE /api/quiz-results?quizId=…&studentId=…
 * Teacher/admin only. Deletes a student's quiz result, granting them a retake.
 */
export async function DELETE(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (
      !session ||
      (session.user.role !== "ADMIN" && session.user.role !== "TEACHER")
    ) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const quizId = searchParams.get("quizId");
    const studentId = searchParams.get("studentId");

    if (!quizId || !studentId) {
      return NextResponse.json(
        { error: "quizId and studentId are required" },
        { status: 400 }
      );
    }

    await prisma.quizResult.deleteMany({
      where: { quizId, studentId },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error granting quiz retake:", error);
    return NextResponse.json(
      { error: "Failed to grant retake" },
      { status: 500 }
    );
  }
}
