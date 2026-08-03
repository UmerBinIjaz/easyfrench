import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const courseOrder = ["A1", "A2", "B1", "B2", "C1", "C2"];

export async function GET() {
  try {
    let courses = await prisma.course.findMany({
      where: { status: "PUBLISHED" },
      select: {
        id: true,
        title: true,
        description: true,
        imageUrl: true,
        _count: {
          select: {
            enrollments: true,
            lessons: true,
          },
        },
      },
    });

    courses.sort(
      (a, b) =>
        courseOrder.indexOf(a.title) - courseOrder.indexOf(b.title)
    );

    const stats = await prisma.$transaction([
      prisma.user.count({ where: { role: "STUDENT" } }),
      prisma.certificate.count({ where: { status: "ISSUED" } }),
      prisma.course.count({ where: { status: "PUBLISHED" } }),
    ]);

    return NextResponse.json(
      {
        courses,
        stats: {
          students: stats[0],
          certificatesIssued: stats[1],
          publishedCourses: stats[2],
        },
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
        },
      }
    );
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        courses: [],
        stats: {
          students: 0,
          certificatesIssued: 0,
          publishedCourses: 0,
        },
      },
      { status: 200 }
    );
  }
}