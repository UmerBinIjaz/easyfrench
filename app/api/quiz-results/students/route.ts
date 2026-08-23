import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";

/**
 * GET /api/quiz-results/students?quizId=…
 * Teacher/admin only. Returns all students who have a result for the given quiz.
 */
export async function GET(req: Request) {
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

    if (!quizId) {
      return NextResponse.json({ error: "quizId is required" }, { status: 400 });
    }

    const results = await prisma.quizResult.findMany({
      where: { quizId },
      orderBy: { completedAt: "desc" },
      include: {
        student: {
          select: { id: true, name: true, email: true },
        },
      },
    });

    return NextResponse.json(
      results.map((r) => ({
        resultId: r.id,
        studentId: r.studentId,
        studentName: r.student.name,
        studentEmail: r.student.email,
        score: r.score,
        passed: r.passed,
        correctAnswers: r.correctAnswers,
        totalQuestions: r.totalQuestions,
        completedAt: r.completedAt,
      }))
    );
  } catch (error) {
    console.error("Error fetching quiz student results:", error);
    return NextResponse.json(
      { error: "Failed to fetch student results" },
      { status: 500 }
    );
  }
}
