"use client"

import { useEffect, useState, useRef } from "react"
import { useParams } from "next/navigation"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Modal } from "@/components/ui/modal"

import {
  ArrowLeft,
  Plus,
  Trash2,
  Edit2,
  Save,
  Eye,
  BookOpen,
  FileText,
  GripVertical,
  Award,
  Video,
  FileQuestion,
  X,
  Image as ImageIcon,
  Upload,
  Users,
  Mail,
  Calendar,
} from "lucide-react"

import Link from "next/link"
import Image from "next/image"

import WordEditor from "@/components/editor/WordEditor"
import { useToast } from "@/components/providers/ToastProvider"

type Quiz = {
  id: string
  title: string
  type: "QUIZ" | "EXERCISE"
}

type Exercise = {
  id: string
  title: string
}

type Lesson = {
  id: string
  title: string
  content: string
  textContent?: string
  videoUrl: string
  pdfUrl: string
  order: number
  quizzes?: Quiz[]
  exercises?: Exercise[]
}

type Course = {
  id: string
  title: string
  description: string
  status: string
  imageUrl?: string | null
  certificateTemplateId: string | null
  lessons: Lesson[]
  quizzes?: Quiz[]
  exercises?: Exercise[]
}

type StudentsData = {
  courseTitle: string
  totalEnrolled: number
  students: Array<{
    id: string
    enrolledAt: string
    status: string
    completedAt: string | null

    student: {
      id: string
      name: string
      email: string
      avatar: string | null
      createdAt: string
    }

    progress: {
      completedLessons: number
      totalLessons: number
      percentage: number
    }

    avgQuizScore: number | null
  }>
}

const ITEM_TYPE_ICON: Record<string, React.ReactNode> = {
  video: <Video className="w-3.5 h-3.5 text-[#1a237e]" />,
  text: <FileText className="w-3.5 h-3.5 text-gray-500" />,
  quiz: <FileQuestion className="w-3.5 h-3.5 text-[#6a1b9a]" />,
}

export default function CourseBuilderPage() {
  const params = useParams()

  const courseId = params?.courseId as string

  const { showToast } = useToast()

  const [course, setCourse] = useState<Course | null>(null)

  const [loading, setLoading] = useState(true)

  const [saving, setSaving] = useState(false)

  const [newLesson, setNewLesson] = useState({
    title: "",
    content: "",
    videoUrl: "",
    pdfUrl: "",
  })

  const [addingLesson, setAddingLesson] = useState(false)

  const [editingLessonId, setEditingLessonId] =
    useState<string | null>(null)

  const [editingLessonData, setEditingLessonData] = useState({
    title: "",
    content: "",
    videoUrl: "",
    pdfUrl: "",
  })

  /* =========================
     STUDENTS
  ========================== */

  const [studentsOpen, setStudentsOpen] = useState(false)

  const [studentsData, setStudentsData] =
    useState<StudentsData | null>(null)

  const [loadingStudents, setLoadingStudents] =
    useState(false)

  /* =========================
     METADATA
  ========================== */

  const [metaOpen, setMetaOpen] = useState(true)

  const [quickDesc, setQuickDesc] = useState("")

  const [tags, setTags] = useState<string[]>([
    "French",
    "Language",
  ])

  /* =========================
     THUMBNAIL
  ========================== */

  const thumbnailInputRef =
    useRef<HTMLInputElement>(null)

  const [uploadingThumbnail, setUploadingThumbnail] =
    useState(false)

  const [thumbnailPreview, setThumbnailPreview] =
    useState<string | null>(null)

  /* =========================
     PDF UPLOAD
  ========================== */

  const pdfInputRef = useRef<HTMLInputElement>(null)

  const [uploadingPdf, setUploadingPdf] = useState(false)

  const newLessonPdfInputRef = useRef<HTMLInputElement>(null)

  const [uploadingNewLessonPdf, setUploadingNewLessonPdf] = useState(false)

  async function handlePdfUpload(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0]
    if (!file) return

    setUploadingPdf(true)
    try {
      const body = new FormData()
      body.append("file", file)

      const response = await fetch("/api/upload/pdf", {
        method: "POST",
        body,
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error ?? "Upload failed")
      }

      setEditingLessonData((previous) => ({
        ...previous,
        pdfUrl: data.url,
      }))

      showToast("PDF uploaded successfully!", "success")
    } catch (error) {
      console.error(error)
      showToast("Failed to upload PDF. Please try again.")
    } finally {
      setUploadingPdf(false)
      // Reset so the same file can be re-selected if needed
      if (pdfInputRef.current) pdfInputRef.current.value = ""
    }
  }

  async function handleNewLessonPdfUpload(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0]
    if (!file) return

    setUploadingNewLessonPdf(true)
    try {
      const body = new FormData()
      body.append("file", file)

      const response = await fetch("/api/upload/pdf", {
        method: "POST",
        body,
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error ?? "Upload failed")
      }

      setNewLesson((previous) => ({
        ...previous,
        pdfUrl: data.url,
      }))

      showToast("PDF uploaded successfully!", "success")
    } catch (error) {
      console.error(error)
      showToast("Failed to upload PDF. Please try again.")
    } finally {
      setUploadingNewLessonPdf(false)
      if (newLessonPdfInputRef.current) newLessonPdfInputRef.current.value = ""
    }
  }

  /* =========================
     LOAD COURSE
  ========================== */

  useEffect(() => {
    async function loadCourse() {
      try {
        const response = await fetch(
          `/api/courses/${courseId}`
        )

        if (!response.ok) {
          throw new Error("Failed to load course")
        }

        const data = await response.json()

        setCourse(data)

        setQuickDesc(data.description ?? "")
      } catch (error) {
        console.error(error)

        showToast("Failed to load course.")
      } finally {
        setLoading(false)
      }
    }

    if (courseId) {
      loadCourse()
    }
  }, [courseId, showToast])

  /* =========================
     ADD LESSON
  ========================== */

  const handleAddLesson = async () => {
    if (!newLesson.title.trim()) {
      showToast("Please enter a lesson title.")
      return
    }

    setAddingLesson(true)

    try {
      const response = await fetch(
        `/api/courses/${courseId}/lessons`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            title: newLesson.title,

            textContent: newLesson.content || "",

            description: newLesson.content || "",

            videoUrl: newLesson.videoUrl || "",

            pdfUrl: newLesson.pdfUrl || "",

            order: course?.lessons.length ?? 0,
          }),
        }
      )

      if (!response.ok) {
        throw new Error("Failed to create lesson")
      }

      const created = await response.json()

      setCourse((previous) => {
        if (!previous) return previous

        return {
          ...previous,

          lessons: [
            ...previous.lessons,
            created,
          ],
        }
      })

      setNewLesson({
        title: "",
        content: "",
        videoUrl: "",
        pdfUrl: "",
      })

      showToast(
        "Lesson added successfully!",
        "success"
      )
    } catch (error) {
      console.error(error)

      showToast("Failed to add lesson.")
    } finally {
      setAddingLesson(false)
    }
  }

  /* =========================
     DELETE LESSON
  ========================== */

  const handleDeleteLesson = async (
    lessonId: string
  ) => {
    if (!confirm("Delete this lesson?")) {
      return
    }

    try {
      const response = await fetch(
        `/api/lessons/${lessonId}`,
        {
          method: "DELETE",
        }
      )

      if (!response.ok) {
        throw new Error("Failed to delete lesson")
      }

      setCourse((previous) => {
        if (!previous) return previous

        return {
          ...previous,

          lessons: previous.lessons.filter(
            (lesson) =>
              lesson.id !== lessonId
          ),
        }
      })

      showToast(
        "Lesson deleted successfully.",
        "success"
      )
    } catch (error) {
      console.error(error)

      showToast("Failed to delete lesson.")
    }
  }

  /* =========================
     EDIT LESSON
  ========================== */

  const handleEditLesson = (
    lesson: Lesson
  ) => {
    setEditingLessonId(lesson.id)

    setEditingLessonData({
      title: lesson.title,

      content:
        lesson.textContent ||
        lesson.content ||
        "",

      videoUrl:
        lesson.videoUrl || "",

      pdfUrl:
        lesson.pdfUrl || "",
    })
  }

  /* =========================
     UPDATE LESSON
  ========================== */

  const handleUpdateLesson = async () => {
    if (!editingLessonId) {
      return
    }

    if (!editingLessonData.title.trim()) {
      showToast("Please enter a lesson title.")
      return
    }

    try {
      const response = await fetch(
        `/api/lessons/${editingLessonId}`,
        {
          method: "PUT",

          headers: {
            "Content-Type":
              "application/json",
          },

          body: JSON.stringify({
            title:
              editingLessonData.title,

            content:
              editingLessonData.content || "",

            textContent:
              editingLessonData.content || "",

            videoUrl:
              editingLessonData.videoUrl || "",

            pdfUrl:
              editingLessonData.pdfUrl || "",
          }),
        }
      )

      if (!response.ok) {
        throw new Error("Failed to update lesson")
      }

      const updatedLesson =
        await response.json()

      setCourse((previous) => {
        if (!previous) return previous

        return {
          ...previous,

          lessons:
            previous.lessons.map(
              (lesson) =>
                lesson.id ===
                  editingLessonId
                  ? {
                    ...lesson,
                    ...updatedLesson,

                    content:
                      updatedLesson.textContent ??
                      updatedLesson.content ??
                      editingLessonData.content,
                  }
                  : lesson
            ),
        }
      })

      setEditingLessonId(null)

      showToast(
        "Lesson updated successfully!",
        "success"
      )
    } catch (error) {
      console.error(error)

      showToast(
        "Failed to update lesson."
      )
    }
  }

  /* =========================
     ADD QUIZ
  ========================== */

  const handleAddQuiz = async (
    targetType: "lesson" | "course",
    targetId: string
  ) => {
    const title = prompt(
      "Enter title for the quiz:"
    )

    if (!title?.trim()) {
      return
    }

    try {
      const response = await fetch(
        "/api/quizzes",
        {
          method: "POST",

          headers: {
            "Content-Type":
              "application/json",
          },

          body: JSON.stringify({
            title,
            type: "QUIZ",

            lessonId:
              targetType === "lesson"
                ? targetId
                : undefined,

            courseId:
              targetType === "course"
                ? targetId
                : undefined,
          }),
        }
      )

      if (!response.ok) {
        throw new Error("Failed to create quiz")
      }

      const newQuiz = await response.json()

      setCourse((previous) => {
        if (!previous) return previous

        if (targetType === "course") {
          return {
            ...previous,

            quizzes: [
              ...(previous.quizzes || []),
              newQuiz,
            ],
          }
        }

        return {
          ...previous,

          lessons:
            previous.lessons.map(
              (lesson) =>
                lesson.id === targetId
                  ? {
                    ...lesson,

                    quizzes: [
                      ...(lesson.quizzes ||
                        []),
                      newQuiz,
                    ],
                  }
                  : lesson
            ),
        }
      })

      showToast(
        "Quiz added successfully!",
        "success"
      )
    } catch (error) {
      console.error(error)

      showToast("Failed to add quiz.")
    }
  }

  /* =========================
     ADD EXERCISE
  ========================== */

  const handleAddExercise = async (
    targetType: "lesson" | "course",
    targetId: string
  ) => {
    const title = prompt(
      "Enter title for the exercise:"
    )

    if (!title?.trim()) {
      return
    }

    try {
      const response = await fetch(
        "/api/exercises/crud",
        {
          method: "POST",

          headers: {
            "Content-Type":
              "application/json",
          },

          body: JSON.stringify({
            title,

            lessonId:
              targetType === "lesson"
                ? targetId
                : undefined,

            courseId:
              targetType === "course"
                ? targetId
                : undefined,
          }),
        }
      )

      if (!response.ok) {
        throw new Error(
          "Failed to create exercise"
        )
      }

      const newExercise =
        await response.json()

      setCourse((previous) => {
        if (!previous) return previous

        if (targetType === "course") {
          return {
            ...previous,

            exercises: [
              ...(previous.exercises ||
                []),
              newExercise,
            ],
          }
        }

        return {
          ...previous,

          lessons:
            previous.lessons.map(
              (lesson) =>
                lesson.id === targetId
                  ? {
                    ...lesson,

                    exercises: [
                      ...(lesson.exercises ||
                        []),
                      newExercise,
                    ],
                  }
                  : lesson
            ),
        }
      })

      showToast(
        "Exercise added successfully!",
        "success"
      )
    } catch (error) {
      console.error(error)

      showToast(
        "Failed to add exercise."
      )
    }
  }

  /* =========================
     PUBLISH
  ========================== */

  const handlePublish = async () => {
    if (!course) return

    setSaving(true)

    try {
      const newStatus =
        course.status === "PUBLISHED"
          ? "DRAFT"
          : "PUBLISHED"

      const response = await fetch(
        `/api/courses/${courseId}`,
        {
          method: "PUT",

          headers: {
            "Content-Type":
              "application/json",
          },

          body: JSON.stringify({
            status: newStatus,
          }),
        }
      )

      if (!response.ok) {
        throw new Error(
          "Failed to update status"
        )
      }

      const updated =
        await response.json()

      setCourse((previous) =>
        previous
          ? {
            ...previous,
            status: updated.status,
          }
          : previous
      )

      showToast(
        `Course ${updated.status === "PUBLISHED"
          ? "published"
          : "set to draft"
        } successfully.`,
        "success"
      )
    } catch (error) {
      console.error(error)

      showToast(
        "Failed to update status."
      )
    } finally {
      setSaving(false)
    }
  }

  /* =========================
     SAVE DESCRIPTION
  ========================== */

  const handleSaveMetadata =
    async () => {
      try {
        const response = await fetch(
          `/api/courses/${courseId}`,
          {
            method: "PUT",

            headers: {
              "Content-Type":
                "application/json",
            },

            body: JSON.stringify({
              description: quickDesc,
            }),
          }
        )

        if (!response.ok) {
          throw new Error(
            "Failed to save metadata"
          )
        }

        setCourse((previous) =>
          previous
            ? {
              ...previous,
              description: quickDesc,
            }
            : previous
        )

        showToast(
          "Course description saved.",
          "success"
        )
      } catch (error) {
        console.error(error)

        showToast(
          "Failed to save description."
        )
      }
    }

  /* =========================
     THUMBNAIL
  ========================== */

  const handleThumbnailUpload =
    async (
      event: React.ChangeEvent<HTMLInputElement>
    ) => {
      const file =
        event.target.files?.[0]

      if (!file) return

      setUploadingThumbnail(true)

      try {
        const formData =
          new FormData()

        formData.append(
          "file",
          file
        )

        const response =
          await fetch(
            "/api/upload",
            {
              method: "POST",
              body: formData,
            }
          )

        const data =
          await response.json()

        if (!response.ok) {
          throw new Error(
            data.error ||
            "Upload failed"
          )
        }

        const updateResponse =
          await fetch(
            `/api/courses/${courseId}`,
            {
              method: "PUT",

              headers: {
                "Content-Type":
                  "application/json",
              },

              body: JSON.stringify({
                imageUrl: data.url,
              }),
            }
          )

        if (!updateResponse.ok) {
          throw new Error(
            "Failed to save thumbnail"
          )
        }

        setCourse((previous) =>
          previous
            ? {
              ...previous,
              imageUrl: data.url,
            }
            : previous
        )

        setThumbnailPreview(data.url)

        showToast(
          "Thumbnail uploaded successfully.",
          "success"
        )
      } catch (error: any) {
        console.error(error)

        showToast(
          error.message ||
          "Failed to upload thumbnail."
        )
      } finally {
        setUploadingThumbnail(false)

        if (thumbnailInputRef.current) {
          thumbnailInputRef.current.value =
            ""
        }
      }
    }

  /* =========================
     STUDENTS
  ========================== */

  const loadStudents =
    async () => {
      setLoadingStudents(true)

      setStudentsOpen(true)

      try {
        const response =
          await fetch(
            `/api/courses/${courseId}/students`
          )

        const data =
          await response.json()

        if (!response.ok) {
          throw new Error(
            data.error ||
            "Failed to load students"
          )
        }

        setStudentsData(data)
      } catch (error: any) {
        console.error(error)

        showToast(
          error.message ||
          "Failed to load students."
        )

        setStudentsOpen(false)
      } finally {
        setLoadingStudents(false)
      }
    }

  /* =========================
     LOADING
  ========================== */

  if (loading) {
    return (
      <div className="space-y-3 animate-pulse p-2">
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="h-14 bg-gray-200 rounded-xl"
          />
        ))}
      </div>
    )
  }

  if (!course) {
    return (
      <div className="text-center py-16 text-gray-500">
        Course not found.
      </div>
    )
  }

  return (
    <div className="animate-fade-in max-w-7xl mx-auto">
      {/* =========================
          HEADER
      ========================== */}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 pb-5 border-b border-gray-200">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href="/teacher/courses"
            className="p-2 text-gray-500 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>

          <div className="min-w-0">
            <div className="text-xs text-gray-400 font-medium mb-0.5">
              ← Course Builder
            </div>

            <h1 className="text-lg font-bold text-gray-900 truncate">
              {course.title}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          <button
            onClick={loadStudents}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border border-[#1a237e]/20 bg-[#e8eaf6] text-[#1a237e] rounded-lg hover:bg-[#c5cae9]"
          >
            <Users className="w-3.5 h-3.5" />
            View Students
          </button>

          <Link
            href={`/teacher/courses/${courseId}/preview`}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border border-gray-300 rounded-lg text-gray-600 hover:text-gray-900 hover:bg-gray-50"
          >
            <Eye className="w-3.5 h-3.5" />
            Preview
          </Link>

          <button
            onClick={handleSaveMetadata}
            disabled={saving}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50"
          >
            <Save className="w-3.5 h-3.5" />
            Save Draft
          </button>

          <button
            onClick={handlePublish}
            disabled={saving}
            className={`flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-lg text-white shadow-sm ${course.status === "PUBLISHED"
              ? "bg-gray-600 hover:bg-gray-700"
              : "bg-[#2e7d32] hover:bg-[#388e3c]"
              }`}
          >
            <BookOpen className="w-3.5 h-3.5" />

            {course.status ===
              "PUBLISHED"
              ? "Unpublish"
              : "Publish Course"}
          </button>
        </div>
      </div>

      {/* =========================
          MAIN
      ========================== */}

      <div className="flex flex-col lg:flex-row gap-6 items-start">
        {/* =========================
            LEFT
        ========================== */}

        <div className="flex-1 min-w-0 space-y-3 w-full lg:w-0">
          {/* Stats */}

          <div className="flex items-center gap-2 text-xs text-gray-500 font-medium px-1">
            <BookOpen className="w-3.5 h-3.5 text-[#1a237e]" />

            <span className="font-bold text-gray-700">
              {course.lessons.length}
            </span>

            lesson
            {course.lessons.length !== 1
              ? "s"
              : ""}
          </div>

          {/* LESSON LIST */}

          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
            {course.lessons.length ===
              0 ? (
              <div className="py-12 text-center text-gray-400">
                <BookOpen className="w-8 h-8 mx-auto mb-2 text-gray-300" />

                <p className="text-sm font-medium">
                  No lessons yet — add
                  your first lesson below.
                </p>
              </div>
            ) : (
              course.lessons.map(
                (lesson, index) =>
                  editingLessonId ===
                    lesson.id ? (
                    /* =========================
                       EDIT LESSON
                    ========================== */

                    <div
                      key={lesson.id}
                      className="px-3 sm:px-5 py-4 bg-indigo-50/50 border-b border-indigo-100 space-y-3"
                    >
                      <p className="text-xs font-bold text-[#1a237e]">
                        Edit Lesson
                      </p>

                      <Input
                        placeholder="Lesson title"
                        className="h-9 text-sm"
                        value={
                          editingLessonData.title
                        }
                        onChange={(event) =>
                          setEditingLessonData(
                            (previous) => ({
                              ...previous,
                              title:
                                event.target
                                  .value,
                            })
                          )
                        }
                      />

                      <WordEditor
                        value={
                          editingLessonData.content
                        }
                        onChange={(value) =>
                          setEditingLessonData(
                            (previous) => ({
                              ...previous,
                              content: value,
                            })
                          )
                        }
                        placeholder="Write your lesson content here..."
                        minHeight={500}
                      />

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <Input
                          placeholder="Video URL (optional)"
                          className="h-9 text-sm"
                          value={
                            editingLessonData.videoUrl
                          }
                          onChange={(event) =>
                            setEditingLessonData(
                              (previous) => ({
                                ...previous,
                                videoUrl:
                                  event.target
                                    .value,
                              })
                            )
                          }
                        />

                        {/* PDF File Upload */}
                        <div className="flex flex-col gap-1.5">
                          <input
                            ref={pdfInputRef}
                            type="file"
                            accept="application/pdf"
                            className="hidden"
                            onChange={handlePdfUpload}
                          />
                          <Button
                            type="button"
                            variant="outline"
                            className="h-9 text-sm w-full justify-start gap-2 border-dashed"
                            onClick={() =>
                              pdfInputRef.current?.click()
                            }
                            disabled={uploadingPdf}
                          >
                            <FileText className="w-4 h-4 shrink-0" />
                            {uploadingPdf
                              ? "Uploading PDF…"
                              : editingLessonData.pdfUrl
                                ? "Replace PDF"
                                : "Upload PDF (optional)"}
                          </Button>
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <Button
                          onClick={
                            handleUpdateLesson
                          }
                          className="h-9 text-xs bg-[#1a237e] hover:bg-[#283593] text-white"
                        >
                          Save Changes
                        </Button>

                        <Button
                          onClick={() =>
                            setEditingLessonId(
                              null
                            )
                          }
                          variant="outline"
                          className="h-9 text-xs"
                        >
                          Cancel
                        </Button>
                      </div>
                    </div>
                  ) : (
                    /* =========================
                       LESSON ROW
                    ========================== */

                    <div
                      key={lesson.id}
                      className="group border-b border-gray-100 last:border-0 hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex items-center gap-2 sm:gap-3 px-3 sm:px-5 pt-2.5 pb-1">
                        <GripVertical className="w-3.5 h-3.5 text-gray-300 cursor-grab shrink-0" />

                        <div className="w-7 h-7 rounded-lg bg-gray-100 flex items-center justify-center shrink-0">
                          {lesson.videoUrl
                            ? ITEM_TYPE_ICON.video
                            : ITEM_TYPE_ICON.text}
                        </div>

                        <span className="text-[10px] text-gray-400 font-bold w-8 shrink-0">
                          {index + 1}
                        </span>

                        <span className="flex-1 text-sm font-medium text-gray-800 min-w-0">
                          {lesson.title}
                        </span>

                        <div className="flex items-center gap-1 opacity-100 lg:opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                          <button
                            onClick={() =>
                              handleEditLesson(
                                lesson
                              )
                            }
                            className="p-1 text-[#1a237e] hover:bg-[#e8eaf6] rounded-md"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>

                          <button
                            onClick={() =>
                              handleDeleteLesson(
                                lesson.id
                              )
                            }
                            className="p-1 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-md"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>

                      {/* BADGES */}

                      <div className="overflow-x-auto pb-2 px-3 sm:px-5 pl-[calc(0.75rem+1.75rem+0.5rem+2rem)] sm:pl-[calc(1.25rem+1.75rem+0.75rem+2.5rem)]">
                        <div className="flex items-center gap-1.5 w-max">
                          {lesson.quizzes?.map(
                            (quiz) => (
                              <Link
                                href={`/teacher/quizzes?quizId=${quiz.id}`}
                                key={quiz.id}
                                className="text-[10px] px-2 py-0.5 rounded-full font-bold flex items-center gap-1 bg-[#ede7f6] text-[#6a1b9a]"
                              >
                                <Award className="w-2.5 h-2.5" />

                                {quiz.title}

                                <span className="text-[8px] uppercase px-1 py-[1px] rounded bg-[#d1c4e9] text-[#4a148c]">
                                  QZ
                                </span>
                              </Link>
                            )
                          )}

                          {lesson.exercises?.map(
                            (exercise) => (
                              <Link
                                href={`/teacher/exercises?exerciseId=${exercise.id}`}
                                key={
                                  exercise.id
                                }
                                className="text-[10px] px-2 py-0.5 rounded-full font-bold flex items-center gap-1 bg-[#fff3e0] text-[#e65100]"
                              >
                                <Award className="w-2.5 h-2.5" />

                                {
                                  exercise.title
                                }

                                <span className="text-[8px] uppercase px-1 py-[1px] rounded bg-[#ffe0b2] text-[#bf360c]">
                                  EX
                                </span>
                              </Link>
                            )
                          )}

                          <button
                            onClick={() =>
                              handleAddQuiz(
                                "lesson",
                                lesson.id
                              )
                            }
                            className="text-[10px] text-gray-400 hover:text-[#6a1b9a] px-1.5 py-0.5 font-bold"
                          >
                            + Quiz
                          </button>

                          <button
                            onClick={() =>
                              handleAddExercise(
                                "lesson",
                                lesson.id
                              )
                            }
                            className="text-[10px] text-gray-400 hover:text-[#e65100] px-1.5 py-0.5 font-bold"
                          >
                            + Exercise
                          </button>
                        </div>
                      </div>
                    </div>
                  )
              )
            )}
          </div>

          {/* =========================
              ADD LESSON
          ========================== */}

          <div className="bg-white rounded-xl border border-dashed border-gray-300 p-4 sm:p-6 space-y-3">
            <p className="text-xs font-bold text-gray-600 flex items-center gap-1.5">
              <Plus className="w-3.5 h-3.5 text-[#1a237e]" />

              Add Lesson
            </p>

            <Input
              placeholder="Lesson title (e.g. Bonjour et Salutations)"
              className="h-10"
              value={newLesson.title}
              onChange={(event) =>
                setNewLesson(
                  (previous) => ({
                    ...previous,
                    title:
                      event.target.value,
                  })
                )
              }
            />

            {/* =========================
                WORD EDITOR
            ========================== */}

            <WordEditor
              value={newLesson.content}
              onChange={(value) =>
                setNewLesson(
                  (previous) => ({
                    ...previous,
                    content: value,
                  })
                )
              }
              placeholder="Write your lesson content here..."
              minHeight={500}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input
                placeholder="Video URL (optional)"
                className="h-9 text-sm"
                value={newLesson.videoUrl}
                onChange={(event) =>
                  setNewLesson(
                    (previous) => ({
                      ...previous,
                      videoUrl:
                        event.target.value,
                    })
                  )
                }
              />

              {/* PDF File Upload – new lesson */}
              <div className="flex flex-col gap-1.5">
                <input
                  ref={newLessonPdfInputRef}
                  type="file"
                  accept="application/pdf"
                  className="hidden"
                  onChange={handleNewLessonPdfUpload}
                />
                <Button
                  type="button"
                  variant="outline"
                  className="h-9 text-sm w-full justify-start gap-2 border-dashed"
                  onClick={() => newLessonPdfInputRef.current?.click()}
                  disabled={uploadingNewLessonPdf}
                >
                  <FileText className="w-4 h-4 shrink-0" />
                  {uploadingNewLessonPdf
                    ? "Uploading PDF…"
                    : newLesson.pdfUrl
                      ? "Replace PDF"
                      : "Upload PDF (optional)"}
                </Button>
                {newLesson.pdfUrl && (
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <FileText className="w-3 h-3 text-red-500 shrink-0" />
                    <span className="truncate text-[#1a237e]">
                      PDF ready to save
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setNewLesson((previous) => ({
                          ...previous,
                          pdfUrl: "",
                        }))
                      }
                      className="ml-auto text-gray-400 hover:text-red-500 transition-colors"
                      title="Remove PDF"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="flex justify-end">
              <Button
                className="h-9 px-5 text-xs"
                disabled={
                  addingLesson ||
                  !newLesson.title.trim()
                }
                onClick={
                  handleAddLesson
                }
              >
                {addingLesson ? (
                  <>
                    <Save className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Plus className="w-3.5 h-3.5 mr-1.5" />
                    Add Lesson
                  </>
                )}
              </Button>
            </div>
          </div>

          {/* =========================
              FINAL ASSESSMENTS
          ========================== */}

          <div className="bg-white rounded-xl border border-gray-200 p-4 sm:p-5 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-8 rounded-lg bg-[#ede7f6] flex items-center justify-center text-[#6a1b9a]">
                <Award className="w-4 h-4" />
              </div>

              <div>
                <p className="text-sm font-bold text-gray-900">
                  Course Final Assessments
                </p>

                <p className="text-xs text-gray-500">
                  Quizzes or exercises that
                  test the entire course.
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row flex-wrap gap-2 items-start sm:items-center p-3 rounded-lg bg-gray-50 border border-gray-200">
              <div className="flex flex-wrap gap-2 items-center flex-1">
                {course.quizzes?.map(
                  (quiz) => (
                    <Link
                      href={`/teacher/quizzes?quizId=${quiz.id}`}
                      key={quiz.id}
                      className="text-xs font-bold px-3 py-1.5 rounded-full border flex items-center gap-1.5 bg-[#ede7f6] text-[#6a1b9a]"
                    >
                      <Award className="w-3 h-3" />

                      {quiz.title}

                      <span className="text-[9px] uppercase px-1 rounded bg-[#d1c4e9]">
                        QZ
                      </span>
                    </Link>
                  )
                )}

                {course.exercises?.map(
                  (exercise) => (
                    <Link
                      href={`/teacher/exercises?exerciseId=${exercise.id}`}
                      key={
                        exercise.id
                      }
                      className="text-xs font-bold px-3 py-1.5 rounded-full border flex items-center gap-1.5 bg-[#fff3e0] text-[#e65100]"
                    >
                      <Award className="w-3 h-3" />

                      {exercise.title}

                      <span className="text-[9px] uppercase px-1 rounded bg-[#ffe0b2]">
                        EX
                      </span>
                    </Link>
                  )
                )}

                {(!course.quizzes ||
                  course.quizzes.length ===
                  0) &&
                  (!course.exercises ||
                    course.exercises
                      .length === 0) && (
                    <span className="text-xs text-gray-400 italic">
                      No final assessments
                      yet.
                    </span>
                  )}
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() =>
                    handleAddQuiz(
                      "course",
                      course.id
                    )
                  }
                  className="text-xs font-bold text-[#6a1b9a] bg-[#ede7f6] px-3 py-1.5 rounded-lg"
                >
                  + Add Quiz
                </button>

                <button
                  onClick={() =>
                    handleAddExercise(
                      "course",
                      course.id
                    )
                  }
                  className="text-xs font-bold text-[#e65100] bg-[#fff3e0] px-3 py-1.5 rounded-lg"
                >
                  + Add Exercise
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* =========================
            RIGHT METADATA
        ========================== */}

        {metaOpen && (
          <div className="w-full lg:w-80 shrink-0 bg-white rounded-xl border border-gray-200 shadow-sm overflow-visible">
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
              <h3 className="text-sm font-bold text-[#1a237e]">
                Course Metadata
              </h3>

              <button
                onClick={() =>
                  setMetaOpen(false)
                }
                className="p-1 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-md"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="p-4 space-y-5">
              {/* =========================
                  THUMBNAIL
              ========================== */}

              <div>
                <p className="text-xs font-semibold text-gray-700 mb-2">
                  Course Thumbnail
                </p>

                <input
                  ref={
                    thumbnailInputRef
                  }
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={
                    handleThumbnailUpload
                  }
                />

                {thumbnailPreview ||
                  course.imageUrl ? (
                  <div className="relative aspect-video rounded-lg overflow-hidden border border-gray-200 bg-gray-50 group">
                    <Image
                      src={
                        thumbnailPreview ||
                        course.imageUrl ||
                        ""
                      }
                      alt="Course thumbnail"
                      fill
                      className="object-cover"
                    />

                    <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                      <button
                        type="button"
                        onClick={() =>
                          thumbnailInputRef.current?.click()
                        }
                        disabled={
                          uploadingThumbnail
                        }
                        className="px-3 py-1.5 bg-white text-gray-700 text-xs font-bold rounded-lg hover:bg-gray-100"
                      >
                        {uploadingThumbnail
                          ? "Uploading..."
                          : "Change"}
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      thumbnailInputRef.current?.click()
                    }
                    disabled={
                      uploadingThumbnail
                    }
                    className="w-full aspect-video rounded-lg border-2 border-dashed border-gray-200 bg-gray-50 hover:border-[#1a237e]/40 flex flex-col items-center justify-center gap-2"
                  >
                    {uploadingThumbnail ? (
                      <>
                        <div className="w-5 h-5 border-2 border-[#1a237e] border-t-transparent rounded-full animate-spin" />

                        <span className="text-xs text-gray-400">
                          Uploading...
                        </span>
                      </>
                    ) : (
                      <>
                        <Upload className="w-5 h-5 text-gray-400" />

                        <span className="text-xs text-gray-400">
                          Click to upload
                        </span>
                      </>
                    )}
                  </button>
                )}
              </div>

              {/* =========================
                  DESCRIPTION
              ========================== */}

              <div>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs font-semibold text-gray-700">
                    Quick Description
                  </p>

                  <button
                    onClick={
                      handleSaveMetadata
                    }
                    className="text-[10px] font-bold text-[#1a237e] hover:underline"
                  >
                    Save
                  </button>
                </div>

                <WordEditor
                  value={quickDesc}
                  onChange={setQuickDesc}
                  placeholder="Briefly describe the learning objectives..."
                  minHeight={220}
                />
              </div>

              {/* =========================
                  TAGS
              ========================== */}

              <div className="pt-3 border-t border-gray-100">
                <p className="text-xs font-semibold text-gray-700 mb-2">
                  Course Tags
                </p>

                <div className="flex flex-wrap gap-1.5">
                  {tags.map(
                    (tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center gap-1 bg-[#e8eaf6] text-[#1a237e] text-[10px] font-bold px-2.5 py-1 rounded-full"
                      >
                        {tag}

                        <button
                          onClick={() =>
                            setTags(
                              (previous) =>
                                previous.filter(
                                  (item) =>
                                    item !==
                                    tag
                                )
                            )
                          }
                        >
                          <X className="w-2.5 h-2.5" />
                        </button>
                      </span>
                    )
                  )}

                  <button
                    onClick={() => {
                      const tag =
                        prompt(
                          "Add tag:"
                        )

                      if (
                        tag?.trim()
                      ) {
                        setTags(
                          (previous) => [
                            ...previous,
                            tag.trim(),
                          ]
                        )
                      }
                    }}
                    className="inline-flex items-center gap-1 text-[10px] font-bold text-gray-500 border border-dashed border-gray-300 px-2.5 py-1 rounded-full hover:border-[#1a237e] hover:text-[#1a237e]"
                  >
                    <Plus className="w-2.5 h-2.5" />

                    Add Tag
                  </button>
                </div>
              </div>

              {/* =========================
                  DISCARD
              ========================== */}

              <div className="pt-3 border-t border-gray-100">
                <button
                  onClick={() => {
                    if (
                      confirm(
                        "Discard your unsaved description changes?"
                      )
                    ) {
                      setQuickDesc(
                        course.description ||
                        ""
                      )
                    }
                  }}
                  className="w-full flex items-center justify-center gap-2 py-2 rounded-lg border border-red-200 text-red-600 text-xs font-bold hover:bg-red-50"
                >
                  <Trash2 className="w-3.5 h-3.5" />

                  Discard Changes
                </button>
              </div>
            </div>
          </div>
        )}

        {!metaOpen && (
          <button
            onClick={() =>
              setMetaOpen(true)
            }
            className="shrink-0 px-3 py-2 text-xs font-bold text-[#1a237e] bg-[#e8eaf6] border border-[#c5cae9] rounded-lg w-full lg:w-auto"
          >
            Metadata ▶
          </button>
        )}
      </div>

      {/* =========================
          STUDENTS MODAL
      ========================== */}

      <Modal
        isOpen={studentsOpen}
        onClose={() => {
          setStudentsOpen(false)
          setStudentsData(null)
        }}
        title=""
        className="max-w-3xl"
      >
        {loadingStudents ? (
          <div className="flex items-center justify-center py-16">
            <div className="flex flex-col items-center gap-3">
              <div className="w-8 h-8 border-2 border-[#1a237e] border-t-transparent rounded-full animate-spin" />

              <p className="text-sm text-gray-500">
                Loading students...
              </p>
            </div>
          </div>
        ) : studentsData ? (
          <div className="space-y-4">
            <div className="pb-3 border-b border-gray-100">
              <h3 className="text-base font-bold text-gray-900">
                {
                  studentsData.courseTitle
                }
              </h3>

              <p className="text-xs text-gray-500 mt-0.5">
                <span className="font-semibold text-[#1a237e]">
                  {
                    studentsData.totalEnrolled
                  }
                </span>{" "}
                student
                {studentsData.totalEnrolled !==
                  1
                  ? "s"
                  : ""}{" "}
                enrolled
              </p>
            </div>

            {studentsData.students
              .length === 0 ? (
              <div className="text-center py-12">
                <Users className="w-12 h-12 text-gray-300 mx-auto mb-3" />

                <p className="text-sm font-medium text-gray-500">
                  No students enrolled
                  yet
                </p>
              </div>
            ) : (
              <div className="space-y-3 max-h-[60vh] overflow-y-auto">
                {studentsData.students.map(
                  (enrollment) => {
                    const initial =
                      enrollment.student.name
                        ?.charAt(0)
                        ?.toUpperCase() ||
                      "?"

                    const scoreColor =
                      enrollment.avgQuizScore !==
                        null
                        ? enrollment.avgQuizScore >=
                          80
                          ? "text-emerald-600 bg-emerald-50 border-emerald-200"
                          : enrollment.avgQuizScore >=
                            60
                            ? "text-amber-600 bg-amber-50 border-amber-200"
                            : "text-rose-600 bg-rose-50 border-rose-200"
                        : "text-gray-400 bg-gray-50 border-gray-200"

                    return (
                      <div
                        key={
                          enrollment.id
                        }
                        className="flex items-start gap-3 p-3 rounded-lg border border-gray-100 bg-white hover:bg-gray-50"
                      >
                        <div className="w-10 h-10 rounded-full bg-[#1a237e] flex items-center justify-center text-white text-sm font-bold shrink-0">
                          {initial}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-sm font-bold text-gray-900">
                              {
                                enrollment
                                  .student
                                  .name
                              }
                            </span>

                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${enrollment.status ===
                                "ACTIVE"
                                ? "text-emerald-600 bg-emerald-50 border-emerald-200"
                                : enrollment.status ===
                                  "COMPLETED"
                                  ? "text-blue-600 bg-blue-50 border-blue-200"
                                  : "text-gray-600 bg-gray-50 border-gray-200"
                                }`}
                            >
                              {
                                enrollment.status
                              }
                            </span>
                          </div>

                          <div className="flex items-center gap-3 mt-1 text-xs text-gray-500 flex-wrap">
                            <span className="flex items-center gap-1">
                              <Mail className="w-3 h-3" />

                              {
                                enrollment
                                  .student
                                  .email
                              }
                            </span>

                            <span className="flex items-center gap-1">
                              <Calendar className="w-3 h-3" />

                              Enrolled{" "}
                              {new Date(
                                enrollment.enrolledAt
                              ).toLocaleDateString()}
                            </span>
                          </div>

                          <div className="mt-3 flex items-center gap-4 flex-wrap">
                            <div className="flex items-center gap-2">
                              <div className="w-28 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                                <div
                                  className="h-full rounded-full"
                                  style={{
                                    width: `${enrollment.progress.percentage}%`,
                                    backgroundColor:
                                      enrollment
                                        .progress
                                        .percentage ===
                                        100
                                        ? "#16a34a"
                                        : "#1a237e",
                                  }}
                                />
                              </div>

                              <span className="text-[11px] font-semibold text-gray-600">
                                {
                                  enrollment
                                    .progress
                                    .completedLessons
                                }
                                /
                                {
                                  enrollment
                                    .progress
                                    .totalLessons
                                }{" "}
                                lessons
                              </span>
                            </div>

                            <div
                              className={`flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full border ${scoreColor}`}
                            >
                              <FileQuestion className="w-3 h-3" />

                              {enrollment.avgQuizScore !==
                                null
                                ? `${enrollment.avgQuizScore}%`
                                : "N/A"}
                            </div>
                          </div>
                        </div>
                      </div>
                    )
                  }
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-8 text-sm text-gray-500">
            No data available.
          </div>
        )}
      </Modal>
    </div>
  )
}