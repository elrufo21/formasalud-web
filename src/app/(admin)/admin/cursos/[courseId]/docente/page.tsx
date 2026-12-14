"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, BookOpen, CalendarClock, ClipboardList, Layers } from "lucide-react";
import { api, CourseEditData, CourseSyllabus } from "@/lib/api";
import { getDeliveryModeLabel } from "@/lib/labels";
import { AdminHeader } from "@/features/admin/components/AdminHeader";
import { CourseCohortsManager } from "@/features/admin/components/CourseCohortsManager";
import { CourseSyllabusEditor } from "@/features/admin/components/CourseSyllabusEditor";
import { AssessmentQuestionsManager } from "@/features/admin/components/AssessmentQuestionsManager";

export default function CourseTeacherManagePage() {
  const params = useParams<{ courseId: string }>();
  const courseId = Number(params?.courseId);

  const [course, setCourse] = useState<CourseEditData | null>(null);
  const [syllabus, setSyllabus] = useState<CourseSyllabus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"cohorts" | "syllabus" | "questions">("cohorts");

  const loadData = useCallback(async () => {
    if (!Number.isSafeInteger(courseId) || courseId <= 0) {
      setError("Identificador de curso no válido.");
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const [courseRes, syllabusRes] = await Promise.all([
        api.getCourseForEdit(courseId),
        api.getCourseSyllabus(courseId).catch(() => null),
      ]);
      setCourse(courseRes);
      setSyllabus(syllabusRes);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo cargar la gestión docente del curso.",
      );
    } finally {
      setLoading(false);
    }
  }, [courseId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const refreshSyllabus = useCallback(async () => {
    const next = await api.getCourseSyllabus(courseId);
    setSyllabus(next);
  }, [courseId]);

  if (loading) {
    return (
      <div className="flex-1 flex flex-col">
        <AdminHeader
          title="Gestión Docente"
          subtitle="Cargando información académica del curso..."
        />
        <main className="p-6 max-w-7xl w-full mx-auto">
          <div className="rounded-2xl border border-line bg-white p-10 text-center text-xs text-ink-soft">
            Cargando curso, sesiones y estructura curricular...
          </div>
        </main>
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className="flex-1 flex flex-col">
        <AdminHeader
          title="Gestión Docente"
          subtitle="No fue posible abrir el curso"
          actionButton={
            <Link
              href="/admin/cursos"
              className="px-4 py-2 rounded-xl border border-line bg-white text-xs font-semibold text-navy hover:bg-bg-alt inline-flex items-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Volver a Cursos</span>
            </Link>
          }
        />
        <main className="p-6 max-w-4xl w-full mx-auto">
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-xs text-red-700 font-medium">
            {error || "No tienes acceso a este curso."}
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col">
      <AdminHeader
        title={course.title}
        subtitle={`${getDeliveryModeLabel(course.delivery_mode)} · Gestión de sesiones, asistencias, calificaciones y temario`}
        actionButton={
          <Link
            href="/admin/cursos"
            className="px-4 py-2 rounded-xl border border-line bg-white text-xs font-semibold text-navy hover:bg-bg-alt inline-flex items-center gap-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Mis Cursos</span>
          </Link>
        }
      />

      <main className="p-4 sm:p-6 max-w-7xl w-full mx-auto space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-white p-3 sm:p-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab("cohorts")}
              className={`px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                activeTab === "cohorts"
                  ? "bg-navy text-white"
                  : "bg-bg-alt text-ink-soft hover:text-navy"
              }`}
            >
              <CalendarClock className="w-4 h-4" />
              <span>Cohortes, Sesiones, Asistencia y Notas</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("syllabus")}
              className={`px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                activeTab === "syllabus"
                  ? "bg-navy text-white"
                  : "bg-bg-alt text-ink-soft hover:text-navy"
              }`}
            >
              <Layers className="w-4 h-4" />
              <span>Temario y Evaluaciones</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("questions")}
              className={`px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                activeTab === "questions"
                  ? "bg-navy text-white"
                  : "bg-bg-alt text-ink-soft hover:text-navy"
              }`}
            >
              <ClipboardList className="w-4 h-4" />
              <span>Exámenes (Preguntas)</span>
            </button>
          </div>

          <div className="flex items-center gap-2 text-xs text-ink-soft">
            <BookOpen className="w-4 h-4 text-teal" />
            <span>
              {Number(course.total_academic_hours ?? 0)} hrs académicas
            </span>
          </div>
        </div>

        {activeTab === "cohorts" ? (
          <CourseCohortsManager courseId={courseId} teachers={[]} />
        ) : activeTab === "questions" ? (
          <AssessmentQuestionsManager courseId={courseId} syllabus={syllabus} />
        ) : syllabus ? (
          <CourseSyllabusEditor
            courseId={courseId}
            syllabus={syllabus}
            onRefresh={refreshSyllabus}
          />
        ) : (
          <div className="rounded-2xl border border-line bg-white p-8 text-center text-xs text-ink-soft">
            No se encontró el temario del curso.
          </div>
        )}
      </main>
    </div>
  );
}
