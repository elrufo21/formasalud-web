"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { ColumnDef } from "@tanstack/react-table";
import { PlusCircle, RefreshCw, BookOpen, CheckCircle, Tag, Pencil, GraduationCap } from "lucide-react";
import { api, Course } from "@/lib/api";
import { getCourseStatusLabel } from "@/lib/labels";
import { AdminHeader } from "@/features/admin/components/AdminHeader";
import { DataTable } from "@/components/ui/table/DataTable";
import { useAuthStore } from "@/features/auth/store/useAuthStore";

const deliveryModeLabel: Record<string, string> = {
  in_person: "Presencial",
  virtual_sync: "Virtual en vivo",
  virtual_async: "Virtual asincrónico",
  hybrid: "Híbrido / Semipresencial",
};

export default function CoursesAdminPage() {
  const { user, role } = useAuthStore();
  const isTeacherOnly = role === "teacher" && !user?.roles?.includes("admin");
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCourses = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getCourses();
      setCourses(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo cargar el catálogo de cursos.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const columns = useMemo<ColumnDef<Course>[]>(
    () => [
      {
        accessorKey: "course_id",
        header: "ID",
        cell: (info) => (
          <span className="font-mono text-xs text-ink-soft">#{info.getValue<number>()}</span>
        ),
      },
      {
        accessorKey: "title",
        header: "Curso / Programa",
        cell: ({ row }) => (
          <div className="flex items-start gap-2.5 max-w-md">
            <div className="w-8 h-8 rounded-lg bg-navy/5 text-navy flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
              <BookOpen className="w-4 h-4 text-teal" />
            </div>
            <div>
              <p className="font-bold text-navy text-xs sm:text-sm leading-snug">
                {row.original.title}
              </p>
              <p className="font-mono text-[11px] text-ink-soft/70">/{row.original.slug}</p>
            </div>
          </div>
        ),
      },
      {
        id: "academic_structure",
        header: "Estructura Académica",
        cell: ({ row }) => {
          const mode = deliveryModeLabel[row.original.delivery_mode ?? ""] ?? "Virtual / Estándar";
          const hours = Number(row.original.total_academic_hours ?? 0);
          const weeks = Number(row.original.duration_weeks ?? 0);
          return (
            <div className="space-y-0.5 text-xs">
              <span className="inline-block rounded-md bg-navy/5 px-2 py-0.5 font-semibold text-navy">
                {mode}
              </span>
              <p className="font-mono text-[11px] text-ink-soft">
                {hours > 0 ? `${hours} hrs acad.` : "Sin horas def."}
                {weeks > 0 ? ` · ${weeks} sem.` : ""}
              </p>
            </div>
          );
        },
      },
      {
        accessorKey: "price",
        header: "Precio Curso",
        cell: ({ row }) => {
          const price = Number(row.original.price);
          return (
            <span className="font-mono text-xs font-bold text-navy">
              {price === 0 ? (
                <span className="text-teal font-sans">Gratis</span>
              ) : (
                `S/ ${price.toFixed(2)}`
              )}
            </span>
          );
        },
      },
      {
        accessorKey: "certificate_included",
        header: "Certificación",
        cell: ({ row }) => {
          const included = row.original.certificate_included;
          const certPrice = Number(row.original.certificate_price);

          return included ? (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-semibold border border-emerald-200">
              <CheckCircle className="w-3 h-3" />
              <span>Incluido</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 text-[11px] font-semibold border border-amber-200">
              <Tag className="w-3 h-3" />
              <span>Sep. (S/ {certPrice ? certPrice.toFixed(2) : "49.00"})</span>
            </span>
          );
        },
      },
      {
        accessorKey: "status",
        header: "Estado",
        cell: (info) => (
          <span className="px-2 py-0.5 rounded-md bg-bg-alt text-ink font-mono text-[11px] uppercase font-bold border border-line">
            {getCourseStatusLabel(info.getValue<string>())}
          </span>
        ),
      },
      {
        id: "actions",
        header: "",
        cell: ({ row }) => (
          <div className="flex items-center gap-1.5">
            <Link
              href={`/admin/cursos/${row.original.course_id}/docente`}
              aria-label={`Gestión docente de ${row.original.title}`}
              title="Sesiones, asistencia y notas"
              className="inline-flex items-center gap-1 rounded-lg border border-teal/30 bg-tealtint/60 px-2.5 py-1.5 text-[11px] font-semibold text-tealdeep hover:bg-tealtint"
            >
              <GraduationCap className="h-3.5 w-3.5" />
              <span>Docencia</span>
            </Link>
            {!isTeacherOnly && (
              <Link
                href={`/admin/cursos/${row.original.course_id}/editar`}
                aria-label={`Editar ${row.original.title}`}
                title="Editar curso"
                className="inline-flex items-center justify-center rounded-lg border border-line p-2 text-ink-soft hover:bg-bg-alt hover:text-teal"
              >
                <Pencil className="h-4 w-4" />
              </Link>
            )}
          </div>
        ),
      },
    ],
    [isTeacherOnly]
  );

  return (
    <div className="flex-1 flex flex-col">
      <AdminHeader
        title={isTeacherOnly ? "Mis Cursos Asignados" : "Catálogo de Cursos y Diplomados"}
        subtitle={
          isTeacherOnly
            ? "Gestiona tus cohortes, sesiones en vivo, asistencia y calificaciones"
            : "Configuración académica, precios y modelos de certificación"
        }
        actionButton={
          <div className="flex items-center gap-2">
            <button
              onClick={fetchCourses}
              title="Refrescar"
              className="p-2 rounded-lg border border-line bg-white hover:bg-bg-alt text-ink-soft transition-colors cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            {!isTeacherOnly && (
              <Link
                href="/admin/cursos/nuevo"
                className="px-4 py-2 rounded-xl bg-teal text-white text-xs font-semibold hover:bg-tealdeep transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>Nuevo Curso</span>
              </Link>
            )}
          </div>
        }
      />

      <main className="p-6 max-w-7xl w-full mx-auto space-y-4">
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
            {error}
          </div>
        )}
        <DataTable
          columns={columns}
          data={courses}
          searchPlaceholder="Buscar por título o slug de curso..."
          isLoading={loading}
        />
      </main>

    </div>
  );
}
