"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  BookOpen,
  CheckCircle,
  ArrowRight,
  Clock,
  Award,
  Lock,
} from "lucide-react";
import { api, Certificate, StudentEnrollmentItem } from "@/lib/api";
import { getDeliveryModeLabel } from "@/lib/labels";
import { useAuthStore } from "@/features/auth/store/useAuthStore";
import { StudentHeader } from "@/features/student/components/StudentHeader";

export default function StudentDashboardPage() {
  const { user } = useAuthStore();
  const [enrollments, setEnrollments] = useState<StudentEnrollmentItem[]>([]);
  const [myCertificates, setMyCertificates] = useState<Certificate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadStudentData() {
      setLoading(true);
      setError(null);
      try {
        const [enrolledList, certs] = await Promise.all([
          api.getMyEnrollments(),
          api.getMyCertificates().catch(() => [] as Certificate[]),
        ]);
        setEnrollments(Array.isArray(enrolledList) ? enrolledList : []);
        setMyCertificates(Array.isArray(certs) ? certs : []);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "No se pudieron cargar tus cursos matriculados.",
        );
      } finally {
        setLoading(false);
      }
    }
    loadStudentData();
  }, [user]);

  return (
    <div className="flex-1 flex flex-col">
      <StudentHeader
        title="Mi Aula Virtual"
        subtitle={`Bienvenido(a), ${user?.name || "Estudiante"}. Continúa tu formación profesional.`}
        actionButton={
          <Link
            href="/aula/catalogo"
            className="px-4 py-2 rounded-xl bg-teal text-white text-xs font-semibold hover:bg-tealdeep transition-all flex items-center gap-1.5 shadow-xs"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Explorar Más Cursos</span>
          </Link>
        }
      />

      <main className="p-6 max-w-6xl w-full mx-auto space-y-6">
        {/* Student Welcome Banner */}
        <div className="p-6 rounded-2xl bg-gradient-to-r from-navy to-teal text-white shadow-md relative overflow-hidden">
          <div className="relative z-10 max-w-xl space-y-2">
            <span className="inline-block px-2.5 py-0.5 rounded-full bg-gold text-navy text-[10px] font-mono font-bold uppercase tracking-wider">
              Portal del Alumno
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold">
              {user?.name} {user?.last_name}
            </h2>
            <p className="text-xs sm:text-sm text-white/80 leading-relaxed">
              Tienes <b>{enrollments.length}</b> curso(s) matriculado(s) y{" "}
              <b>{myCertificates.length}</b> certificado(s) oficial(es) emitido(s).
            </p>
          </div>
          <div className="absolute -right-10 -bottom-10 w-48 h-48 bg-white/5 rounded-full blur-2xl pointer-events-none" />
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
            {error}
          </div>
        )}

        {/* My Enrolled Courses */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-serif font-bold text-lg text-navy">
                Mis Cursos y Programas
              </h3>
              <p className="text-xs text-ink-soft">
                Acceso al material de estudio y estado de certificación
              </p>
            </div>
            <Link
              href="/aula/catalogo"
              className="text-xs font-semibold text-teal hover:text-tealdeep flex items-center gap-1"
            >
              <span>Ver catálogo completo</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {loading ? (
            <div className="rounded-2xl border border-line bg-white p-12 text-center text-xs text-ink-soft">
              Cargando tus cursos matriculados...
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {enrollments.map((enrollment) => {
                const hasCertificate = Boolean(enrollment.certificate_code);
                const isCertPaidBlocked =
                  enrollment.certificate_status === "not_purchased";

                return (
                  <div
                    key={enrollment.enrollment_id}
                    className="p-5 rounded-2xl bg-white border border-line shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold font-mono uppercase border border-emerald-200">
                          <CheckCircle className="w-3 h-3" />
                          <span>Matrícula Activa</span>
                        </span>
                        <span className="font-mono text-[10px] text-ink-soft uppercase">
                          {getDeliveryModeLabel(enrollment.delivery_mode)}
                        </span>
                      </div>

                      <h4 className="font-serif font-bold text-base text-navy leading-snug">
                        {enrollment.course_title}
                      </h4>

                      <p className="text-xs text-ink-soft flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-teal shrink-0" />
                        <span>
                          {enrollment.cohort_name
                            ? `${enrollment.cohort_name}${enrollment.schedule_summary ? ` · ${enrollment.schedule_summary}` : ""}`
                            : "Acceso disponible al material del curso"}
                        </span>
                      </p>

                      {hasCertificate ? (
                        <p className="text-[11px] font-semibold text-emerald-700 flex items-center gap-1.5">
                          <Award className="w-3.5 h-3.5 shrink-0" />
                          <span>
                            Certificado emitido ({enrollment.certificate_code})
                          </span>
                        </p>
                      ) : isCertPaidBlocked ? (
                        <p className="text-[11px] font-medium text-amber-800 flex items-center gap-1.5">
                          <Lock className="w-3.5 h-3.5 shrink-0" />
                          <span>
                            Acceso al material · Certificado bloqueado (requiere pago)
                          </span>
                        </p>
                      ) : (
                        <p className="text-[11px] font-medium text-tealdeep flex items-center gap-1.5">
                          <Award className="w-3.5 h-3.5 shrink-0" />
                          <span>
                            Certificado gratuito disponible al completar el curso
                          </span>
                        </p>
                      )}
                    </div>

                    <div className="pt-4 mt-4 border-t border-line flex items-center justify-between gap-2">
                      <Link
                        href={`/aula/curso/${enrollment.course_id}`}
                        className="px-4 py-1.5 rounded-lg bg-teal text-white text-xs font-semibold hover:bg-tealdeep transition-colors flex items-center gap-1"
                      >
                        <span>Acceder al Material</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>

                      {hasCertificate && (
                        <Link
                          href="/aula/mis-certificados"
                          className="px-3 py-1.5 rounded-lg bg-navy text-white text-xs font-semibold hover:bg-navyink transition-colors"
                        >
                          Ver Diploma
                        </Link>
                      )}
                    </div>
                  </div>
                );
              })}

              {enrollments.length === 0 && !error && (
                <div className="col-span-2 p-12 text-center bg-white rounded-2xl border border-line">
                  <BookOpen className="w-10 h-10 text-ink-soft/40 mx-auto mb-2" />
                  <p className="text-sm font-bold text-navy">
                    Aún no estás matriculado en ningún curso
                  </p>
                  <p className="text-xs text-ink-soft mt-1">
                    Explora nuestro catálogo; en los cursos gratuitos puedes matricularte al instante.
                  </p>
                  <Link
                    href="/aula/catalogo"
                    className="mt-4 inline-block px-4 py-2 rounded-xl bg-teal text-white text-xs font-semibold"
                  >
                    Explorar Catálogo
                  </Link>
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
