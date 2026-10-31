import Link from "next/link"
import { CheckCircle2, Lock, ShieldOff, Trophy } from "lucide-react"
import { Card } from "@/components/ui/card"
import { ProgressBar } from "@/components/ui/progress-bar"

interface CourseCardProps {
  course: any
  enrollment?: any
  isLocked?: boolean
  href: string
}

export function CourseCard({ course, enrollment, isLocked, href }: CourseCardProps) {
  const enrollmentStatus = enrollment?.status
  const isCompleted = enrollmentStatus === "COMPLETED"
  const isSuspended = enrollmentStatus === "SUSPENDED"
  const progress = enrollment?.progress || 0

  const content = (
    <Card
      className={`h-full flex flex-col transition-all ${
        isLocked
          ? "opacity-50 bg-[#0f172a]/20 border-white/5"
          : isSuspended
          ? "border-rose-200 bg-rose-50/30"
          : "hover:border-blue-500/30 hover:bg-white/5"
      }`}
    >
      <div className="p-4 sm:p-6 flex-1 flex flex-col">
        <div className="flex justify-between items-start mb-3 sm:mb-4">
          {isCompleted ? (
            <Trophy className="w-4 h-4 sm:w-5 sm:h-5 text-blue-500 shrink-0" />
          ) : isSuspended ? (
            <ShieldOff className="w-4 h-4 sm:w-5 sm:h-5 text-rose-500 shrink-0" />
          ) : isLocked ? (
            <Lock className="w-4 h-4 sm:w-5 sm:h-5 text-gray-500 shrink-0" />
          ) : null}
        </div>

        <h3 className="text-base sm:text-lg font-bold text-gray-900 mb-1 sm:mb-2 line-clamp-2">
          {course.title}
        </h3>
        <p className="text-xs sm:text-sm text-gray-400 mb-4 sm:mb-6 flex-1 line-clamp-3 sm:line-clamp-none">
          {course.description}
        </p>

        {/* SUSPENDED banner */}
        {isSuspended && (
          <div className="mt-auto flex items-center gap-2 text-xs font-semibold text-rose-700 bg-rose-100 border border-rose-200 rounded-lg px-3 py-2">
            <ShieldOff className="w-3.5 h-3.5 shrink-0" />
            Access Suspended
          </div>
        )}

        {/* COMPLETED banner */}
        {isCompleted && (
          <div className="mt-auto flex justify-between items-center text-xs font-medium border-t border-blue-100 pt-4 text-blue-600">
            <span className="font-bold">Completed</span>
            <span className="flex items-center gap-1">
              <Trophy className="w-4 h-4" />
            </span>
          </div>
        )}

        {/* In-progress bar */}
        {enrollment && !isCompleted && !isSuspended && !isLocked && (
          <div className="mt-auto">
            <div className="flex justify-between text-xs font-medium text-gray-400 mb-2">
              <span>PROGRESS</span>
              <span className="text-blue-400 font-bold">{progress}%</span>
            </div>
            <ProgressBar value={progress} />
          </div>
        )}

        {!enrollment && !isLocked && (
          <div className="mt-auto flex justify-between items-center text-xs font-medium border-t border-white/5 pt-4 mt-4">
            <span className="text-blue-400 hover:text-blue-300 font-bold">Enroll Now</span>
          </div>
        )}
      </div>
    </Card>
  )

  // Suspended courses: render card but NOT clickable (or link to a suspended notice)
  if (isSuspended) {
    return <div className="block h-full cursor-not-allowed">{content}</div>
  }

  if (isLocked) {
    return content
  }

  return <Link href={href} className="block h-full">{content}</Link>
}
