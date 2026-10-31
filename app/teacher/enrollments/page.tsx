
"use client"

import { useEffect, useState, useCallback } from "react"
import { createPortal } from "react-dom"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Modal } from "@/components/ui/modal"
import {
  Search,
  Loader2,
  ShieldCheck,
  ShieldOff,
  Trophy,
  ChevronDown,
  AlertTriangle,
  CheckCircle2,
  BookOpen,
  RefreshCcw,
} from "lucide-react"

type EnrollmentStatus = "ACTIVE" | "SUSPENDED" | "COMPLETED"

interface EnrollmentRow {
  id: string
  status: EnrollmentStatus
  enrolledAt: string
  completedAt: string | null
  student: {
    id: string
    name: string
    email: string
  }
  course: {
    id: string
    title: string
  }
}

interface PendingChange {
  enrollmentId: string
  newStatus: EnrollmentStatus
  studentName: string
  courseName: string
}

interface DropdownPosition {
  top: number
  left: number
}

const STATUS_STYLES: Record<
  EnrollmentStatus,
  {
    badge: string
    label: string
    icon: React.ReactNode
  }
> = {
  ACTIVE: {
    badge: "bg-emerald-50 text-emerald-700 border border-emerald-200",
    label: "Active",
    icon: <ShieldCheck className="w-3.5 h-3.5" />,
  },
  SUSPENDED: {
    badge: "bg-rose-50 text-rose-700 border border-rose-200",
    label: "Suspended",
    icon: <ShieldOff className="w-3.5 h-3.5" />,
  },
  COMPLETED: {
    badge: "bg-blue-50 text-blue-700 border border-blue-200",
    label: "Completed",
    icon: <Trophy className="w-3.5 h-3.5" />,
  },
}

const STATUS_OPTIONS: EnrollmentStatus[] = [
  "ACTIVE",
  "SUSPENDED",
  "COMPLETED",
]

const DROPDOWN_WIDTH = 192
const DROPDOWN_HEIGHT = 132

export default function TeacherEnrollmentsPage() {
  const [enrollments, setEnrollments] = useState<EnrollmentRow[]>([])
  const [loading, setLoading] = useState(true)

  const [searchQuery, setSearchQuery] = useState("")
  const [courseFilter, setCourseFilter] = useState("")
  const [statusFilter, setStatusFilter] = useState<
    EnrollmentStatus | ""
  >("")

  // Dropdown state
  const [openDropdown, setOpenDropdown] = useState<string | null>(null)
  const [dropdownPosition, setDropdownPosition] =
    useState<DropdownPosition | null>(null)

  const [mounted, setMounted] = useState(false)

  // Confirmation modal
  const [pendingChange, setPendingChange] =
    useState<PendingChange | null>(null)

  const [updating, setUpdating] = useState(false)

  // Toast
  const [toast, setToast] = useState<{
    message: string
    type: "success" | "error"
  } | null>(null)

  // Client-side mounting for Portal
  useEffect(() => {
    setMounted(true)
  }, [])

  // Toast notification
  const showToast = useCallback(
    (message: string, type: "success" | "error") => {
      setToast({ message, type })
    },
    []
  )

  // Fetch enrollments
  const fetchEnrollments = useCallback(async () => {
    try {
      setLoading(true)

      const res = await fetch("/api/teacher/enrollments", {
        method: "GET",
        cache: "no-store",
      })

      const data = await res.json().catch(() => null)

      if (!res.ok) {
        throw new Error(
          data?.error || "Failed to load enrollments"
        )
      }

      if (!Array.isArray(data)) {
        throw new Error("Invalid enrollment response")
      }

      setEnrollments(data)
    } catch (error) {
      console.error("Fetch enrollments error:", error)

      showToast(
        error instanceof Error
          ? error.message
          : "Failed to load enrollments",
        "error"
      )
    } finally {
      setLoading(false)
    }
  }, [showToast])

  useEffect(() => {
    fetchEnrollments()
  }, [fetchEnrollments])

  // Auto-dismiss toast
  useEffect(() => {
    if (!toast) return

    const timer = setTimeout(() => {
      setToast(null)
    }, 3500)

    return () => clearTimeout(timer)
  }, [toast])

  // Close dropdown on outside click
  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement

      if (
        !target.closest("[data-enrollment-dropdown]") &&
        !target.closest("[data-enrollment-portal]")
      ) {
        setOpenDropdown(null)
        setDropdownPosition(null)
      }
    }

    document.addEventListener("mousedown", handleOutsideClick)

    return () => {
      document.removeEventListener(
        "mousedown",
        handleOutsideClick
      )
    }
  }, [])

  // Close dropdown when scrolling or resizing
  useEffect(() => {
    if (!openDropdown) return

    const closeDropdown = () => {
      setOpenDropdown(null)
      setDropdownPosition(null)
    }

    window.addEventListener("scroll", closeDropdown, true)
    window.addEventListener("resize", closeDropdown)

    return () => {
      window.removeEventListener("scroll", closeDropdown, true)
      window.removeEventListener("resize", closeDropdown)
    }
  }, [openDropdown])

  // Toggle dropdown and calculate position
  const toggleDropdown = (
    enrollmentId: string,
    event: React.MouseEvent<HTMLButtonElement>
  ) => {
    if (openDropdown === enrollmentId) {
      setOpenDropdown(null)
      setDropdownPosition(null)
      return
    }

    const rect = event.currentTarget.getBoundingClientRect()

    const left = Math.max(
      8,
      Math.min(
        rect.right - DROPDOWN_WIDTH,
        window.innerWidth - DROPDOWN_WIDTH - 8
      )
    )

    // Position dropdown above the Change button
    const top = Math.max(
      8,
      rect.top - DROPDOWN_HEIGHT - 6
    )

    setDropdownPosition({ top, left })
    setOpenDropdown(enrollmentId)
  }

  // Handle status selection
  const handleStatusChange = (
    enrollment: EnrollmentRow,
    newStatus: EnrollmentStatus
  ) => {
    if (newStatus === enrollment.status || updating) return

    setOpenDropdown(null)
    setDropdownPosition(null)

    setPendingChange({
      enrollmentId: enrollment.id,
      newStatus,
      studentName: enrollment.student.name,
      courseName: enrollment.course.title,
    })
  }

  // Confirm status change
  const confirmStatusChange = async () => {
    if (!pendingChange || updating) return

    setUpdating(true)

    try {
      const enrollmentId = pendingChange.enrollmentId
      const newStatus = pendingChange.newStatus

      const res = await fetch(
        `/api/enrollments/${encodeURIComponent(enrollmentId)}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            status: newStatus,
          }),
        }
      )

      const data = await res.json().catch(() => null)

      console.log("Enrollment API response:", {
        status: res.status,
        ok: res.ok,
        data,
      })

      if (!res.ok) {
        throw new Error(
          data?.error ||
          data?.message ||
          `Failed to update enrollment (${res.status})`
        )
      }

      // Update only the selected enrollment.
      // Existing student progress remains untouched.
      setEnrollments((previous) =>
        previous.map((enrollment) =>
          enrollment.id === enrollmentId
            ? {
              ...enrollment,
              status: newStatus,
            }
            : enrollment
        )
      )

      showToast(
        `${pendingChange.studentName}'s enrollment in "${pendingChange.courseName}" is now ${STATUS_STYLES[newStatus].label}.`,
        "success"
      )

      setPendingChange(null)
    } catch (error) {
      console.error("Enrollment update error:", error)

      showToast(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.",
        "error"
      )
    } finally {
      setUpdating(false)
    }
  }

  // Unique courses
  const uniqueCourses = Array.from(
    new Map(
      enrollments.map((enrollment) => [
        enrollment.course.id,
        enrollment.course.title,
      ])
    ).entries()
  )

  // Filter enrollments
  const filtered = enrollments.filter((enrollment) => {
    const query = searchQuery.toLowerCase().trim()

    const matchesSearch =
      enrollment.student.name.toLowerCase().includes(query) ||
      enrollment.student.email.toLowerCase().includes(query) ||
      enrollment.course.title.toLowerCase().includes(query)

    const matchesCourse = courseFilter
      ? enrollment.course.id === courseFilter
      : true

    const matchesStatus = statusFilter
      ? enrollment.status === statusFilter
      : true

    return matchesSearch && matchesCourse && matchesStatus
  })

  // Find currently selected dropdown enrollment
  const activeDropdownEnrollment = enrollments.find(
    (enrollment) => enrollment.id === openDropdown
  )

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">

      {/* Toast notification */}
      {toast && (
        <div
          role="alert"
          className={`fixed top-5 right-5 z-[10000] flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-lg text-sm font-semibold border max-w-sm animate-in slide-in-from-top-2 duration-300 ${toast.type === "success"
              ? "bg-emerald-50 text-emerald-800 border-emerald-200"
              : "bg-rose-50 text-rose-800 border-rose-200"
            }`}
        >
          {toast.type === "success" ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertTriangle className="w-4 h-4 shrink-0" />
          )}

          {toast.message}
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-black text-gray-900 tracking-tight mb-2">
            Enrollment Management
          </h1>

          <p className="text-gray-600 font-medium">
            Control student access to each course independently.
          </p>
        </div>

        <Button
          variant="outline"
          onClick={fetchEnrollments}
          disabled={loading}
          className="shrink-0"
        >
          <RefreshCcw
            className={`w-4 h-4 mr-2 ${loading ? "animate-spin" : ""
              }`}
          />
          Refresh
        </Button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {STATUS_OPTIONS.map((status) => {
          const count = enrollments.filter(
            (enrollment) => enrollment.status === status
          ).length

          const style = STATUS_STYLES[status]

          return (
            <Card
              key={status}
              className={`p-4 flex items-center gap-3 cursor-pointer hover:shadow-md transition-shadow ${statusFilter === status
                  ? "ring-2 ring-indigo-500"
                  : ""
                }`}
              onClick={() =>
                setStatusFilter((previous) =>
                  previous === status ? "" : status
                )
              }
            >
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center ${style.badge}`}
              >
                {style.icon}
              </div>

              <div>
                <div className="text-2xl font-black text-gray-900">
                  {count}
                </div>

                <div className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                  {style.label}
                </div>
              </div>
            </Card>
          )
        })}
      </div>

      {/* Filters and Table */}
      <Card className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">

        {/* Filters */}
        <div className="p-6 border-b border-gray-100 flex flex-wrap gap-3">

          {/* Search */}
          <div className="relative flex-1 min-w-[220px]">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />

            <input
              type="text"
              placeholder="Search by student, email or course..."
              value={searchQuery}
              onChange={(event) =>
                setSearchQuery(event.target.value)
              }
              className="w-full pl-11 pr-4 py-2.5 bg-white border border-gray-300 rounded-xl text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#1a237e]/20 focus:border-[#1a237e] transition-all"
            />
          </div>

          {/* Course filter */}
          <select
            value={courseFilter}
            onChange={(event) =>
              setCourseFilter(event.target.value)
            }
            className="pl-3 pr-8 py-2.5 bg-white border border-gray-300 rounded-xl text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#1a237e]/20 focus:border-[#1a237e]"
          >
            <option value="">All Courses</option>

            {uniqueCourses.map(([id, title]) => (
              <option key={id} value={id}>
                {title}
              </option>
            ))}
          </select>

          {/* Status filter */}
          <select
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(
                event.target.value as EnrollmentStatus | ""
              )
            }
            className="pl-3 pr-8 py-2.5 bg-white border border-gray-300 rounded-xl text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#1a237e]/20 focus:border-[#1a237e]"
          >
            <option value="">All Statuses</option>

            {STATUS_OPTIONS.map((status) => (
              <option key={status} value={status}>
                {STATUS_STYLES[status].label}
              </option>
            ))}
          </select>
        </div>

        {/* Enrollment Table */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">

              <thead className="text-xs text-gray-500 uppercase bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-5 font-bold tracking-wider">
                    Student
                  </th>

                  <th className="px-6 py-5 font-bold tracking-wider">
                    Course
                  </th>

                  <th className="px-6 py-5 font-bold tracking-wider">
                    Enrolled On
                  </th>

                  <th className="px-6 py-5 font-bold tracking-wider">
                    Status
                  </th>

                  <th className="px-6 py-5 font-bold tracking-wider text-right">
                    Change Status
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filtered.map((enrollment) => {
                  const style = STATUS_STYLES[enrollment.status]

                  const isOpen =
                    openDropdown === enrollment.id

                  return (
                    <tr
                      key={enrollment.id}
                      className="hover:bg-gray-50 transition-colors"
                    >

                      {/* Student */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-[#1a237e] flex items-center justify-center text-white text-xs font-bold shrink-0">
                            {enrollment.student.name
                              .charAt(0)
                              .toUpperCase()}
                          </div>

                          <div>
                            <div className="font-bold text-gray-900 text-sm">
                              {enrollment.student.name}
                            </div>

                            <div className="text-xs text-gray-500">
                              {enrollment.student.email}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Course */}
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center gap-1.5 px-2 py-1 bg-indigo-50 text-indigo-700 rounded-md text-xs font-semibold border border-indigo-100">
                          <BookOpen className="w-3 h-3" />
                          {enrollment.course.title}
                        </span>
                      </td>

                      {/* Enrolled On */}
                      <td className="px-6 py-4 text-gray-500 font-medium text-xs">
                        {new Date(
                          enrollment.enrolledAt
                        ).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}
                      </td>

                      {/* Current Status */}
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${style.badge}`}
                        >
                          {style.icon}
                          {style.label}
                        </span>
                      </td>

                      {/* Change Status */}
                      <td className="px-6 py-4 text-right">
                        <div
                          className="relative inline-block"
                          data-enrollment-dropdown
                        >
                          <button
                            type="button"
                            disabled={updating}
                            aria-expanded={isOpen}
                            aria-haspopup="menu"
                            onClick={(event) =>
                              toggleDropdown(
                                enrollment.id,
                                event
                              )
                            }
                            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 hover:border-gray-400 transition-all disabled:opacity-50"
                          >
                            Change

                            <ChevronDown
                              className={`w-3.5 h-3.5 transition-transform ${isOpen ? "rotate-180" : ""
                                }`}
                            />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}

                {/* Empty state */}
                {filtered.length === 0 && (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-6 py-16 text-center text-gray-400 font-medium"
                    >
                      {searchQuery ||
                        courseFilter ||
                        statusFilter
                        ? "No enrollments match your filters."
                        : "No enrollments found."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Dropdown Portal */}
      {mounted &&
        openDropdown &&
        dropdownPosition &&
        activeDropdownEnrollment &&
        createPortal(
          <div
            data-enrollment-portal
            role="menu"
            className="fixed w-48 bg-white border border-gray-200 rounded-xl shadow-2xl z-[9999] overflow-hidden animate-in fade-in zoom-in-95 duration-150"
            style={{
              top: dropdownPosition.top,
              left: dropdownPosition.left,
            }}
          >
            {STATUS_OPTIONS.map((status) => {
              const option = STATUS_STYLES[status]

              const isCurrent =
                activeDropdownEnrollment.status === status

              return (
                <button
                  key={status}
                  type="button"
                  role="menuitem"
                  disabled={isCurrent || updating}
                  onClick={() =>
                    handleStatusChange(
                      activeDropdownEnrollment,
                      status
                    )
                  }
                  className={`w-full flex items-center gap-2.5 px-3 py-3 text-xs font-semibold transition-colors ${isCurrent
                      ? "opacity-50 cursor-not-allowed bg-gray-50"
                      : "hover:bg-gray-50 cursor-pointer"
                    }`}
                >
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-1 rounded-full ${option.badge}`}
                  >
                    {option.icon}
                    {option.label}
                  </span>

                  {isCurrent && (
                    <span className="ml-auto text-[10px] text-gray-400">
                      Current
                    </span>
                  )}
                </button>
              )
            })}
          </div>,
          document.body
        )}

      {/* Confirmation Modal */}
      <Modal
        isOpen={!!pendingChange}
        onClose={() =>
          !updating && setPendingChange(null)
        }
        title="Confirm Status Change"
      >
        {pendingChange && (
          <div className="space-y-4">

            {/* Suspension Warning */}
            {pendingChange.newStatus === "SUSPENDED" && (
              <div className="flex items-start gap-3 p-3 rounded-lg bg-rose-50 border border-rose-200">
                <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />

                <p className="text-sm text-rose-700 font-medium">
                  Suspending this enrollment will immediately
                  block the student from accessing this course.
                  Their existing progress will be preserved.
                </p>
              </div>
            )}

            {/* Confirmation Message */}
            <p className="text-sm text-gray-700">
              You are about to change{" "}

              <span className="font-bold">
                {pendingChange.studentName}
              </span>

              's enrollment in{" "}

              <span className="font-bold">
                "{pendingChange.courseName}"
              </span>

              {" "}to{" "}

              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold ${STATUS_STYLES[
                    pendingChange.newStatus
                  ].badge
                  }`}
              >
                {
                  STATUS_STYLES[
                    pendingChange.newStatus
                  ].icon
                }

                {
                  STATUS_STYLES[
                    pendingChange.newStatus
                  ].label
                }
              </span>.
            </p>

            {/* Active Information */}
            {pendingChange.newStatus === "ACTIVE" && (
              <p className="text-sm text-gray-500">
                The student will regain access to this course
                and can continue from where they left off.
              </p>
            )}

            {/* Completed Information */}
            {pendingChange.newStatus === "COMPLETED" && (
              <p className="text-sm text-gray-500">
                The course will be marked as completed. The
                student can still access and review the
                course content.
              </p>
            )}

            {/* Modal Actions */}
            <div className="flex items-center justify-end gap-3 pt-2">

              <Button
                variant="outline"
                onClick={() => setPendingChange(null)}
                disabled={updating}
              >
                Cancel
              </Button>

              <Button
                variant={
                  pendingChange.newStatus === "SUSPENDED"
                    ? "destructive"
                    : "primary"
                }
                onClick={confirmStatusChange}
                disabled={updating}
                className="min-w-[130px]"
              >
                {updating ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Updating...
                  </>
                ) : (
                  <>
                    {pendingChange.newStatus === "SUSPENDED" && (
                      <ShieldOff className="w-4 h-4 mr-2" />
                    )}

                    {pendingChange.newStatus === "ACTIVE" && (
                      <ShieldCheck className="w-4 h-4 mr-2" />
                    )}

                    {pendingChange.newStatus === "COMPLETED" && (
                      <Trophy className="w-4 h-4 mr-2" />
                    )}

                    Confirm
                  </>
                )}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
