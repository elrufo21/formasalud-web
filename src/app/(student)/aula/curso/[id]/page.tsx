"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  BookOpen,
  Clock,
  FileText,
  CheckCircle2,
  PlayCircle,
  Lock,
  ExternalLink,
  Video,
  Link2,
  Award,
  ShieldCheck,
  AlertCircle,
} from "lucide-react";
import {
  api,
  CourseLessonItem,
  getPublicAssetUrl,
  StudentCourseMaterialResponse,
} from "@/lib/api";
import { getDeliveryModeLabel } from "@/lib/labels";
import { StudentHeader } from "@/features/student/components/StudentHeader";
import { StudentAssessmentsPanel } from "@/features/student/components/StudentAssessmentsPanel";

function resolveResourceUrl(url?: string | null) {
  if (!url) return "#";
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  return getPublicAssetUrl(url) ?? url;
}

export default function CourseDetailPage() {
  const params = useParams<{ id: string }>();
  const courseId = Number(params?.id);

  const [material, setMaterial] =
    useState<StudentCourseMaterialResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedLesson, setSelectedLesson] = useState<{
    moduleNumber: number;
    lesson: CourseLessonItem;
  } | null>(null);
  const [claimingCert, setClaimingCert] = useState(false);
  const [certCode, setCertCode] = useState("");
  const [redeemingCert, setRedeemingCert] = useState(false);
  const [completedLessonIds, setCompletedLessonIds] = useState<number[]>([]);
  const [togglingLesson, setTogglingLesson] = useState(false);
  const [certFeedback, setCertFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const loadMaterial = useCallback(async () => {
    if (!Number.isFinite(courseId) || courseId <= 0) {
      setError("Curso no válido.");
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await api.getStudentCourseMaterial(courseId);
      setMaterial(data);
      setCompletedLessonIds(
        Array.isArray(data.completed_lesson_ids) ? data.completed_lesson_ids : [],
      );
      const firstMod = data.syllabus?.modules?.[0];
      const firstLesson = firstMod?.lessons?.[0];
      if (firstMod && firstLesson) {
        setSelectedLesson({
          moduleNumber: firstMod.module_number,
          lesson: firstLesson,
        });
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo cargar el material del curso.",
      );
    } finally {
      setLoading(false);
    }
  }, [courseId]);

  useEffect(() => {
    loadMaterial();
  }, [loadMaterial]);

  const handleClaimFreeCertificate = async () => {
    if (!material) return;
    setClaimingCert(true);
    setCertFeedback(null);
    try {
      const cert = await api.claimCertificate(material.course.course_id);
      setCertFeedback({
        type: "success",
        text: `¡Certificado emitido correctamente (${cert.certificate_code})!`,
      });
      await loadMaterial();
    } catch (err) {
      setCertFeedback({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : "No se pudo emitir el certificado.",
      });
    } finally {
      setClaimingCert(false);
    }
  };

  const handleToggleLessonCompleted = async (lessonId: number) => {
    if (!material) return;
    const isDone = completedLessonIds.includes(lessonId);
    setTogglingLesson(true);
    try {
      const res = await api.toggleLessonCompletion(
        material.course.course_id,
        lessonId,
        !isDone,
      );
      setCompletedLessonIds(
        Array.isArray(res.completed_lesson_ids) ? res.completed_lesson_ids : [],
      );
    } catch {
      // ignore transient toggle error
    } finally {
      setTogglingLesson(false);
    }
  };

  const handleRedeemCertificateCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!material) return;
    const trimmed = certCode.trim();
    if (!trimmed) {
      setCertFeedback({
        type: "error",
        text: "Ingresa el código de pago proporcionado.",
      });
      return;
    }
    setRedeemingCert(true);
    setCertFeedback(null);
    try {
      await api.redeemPaymentVoucher({
        code: trimmed,
        course_id: material.course.course_id,
        payment_type: "certificate",
      });
      setCertCode("");
      setCertFeedback({
        type: "success",
        text: "¡Pago validado correctamente! Ya puedes emitir tu certificado.",
      });
      await loadMaterial();
    } catch (err) {
      setCertFeedback({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : "No se pudo validar el código de pago.",
      });
    } finally {
      setRedeemingCert(false);
    }
  };

  if (loading) {
    return (
      <div className="flex-1 flex flex-col bg-slate-50 min-h-screen">
        <StudentHeader
          title="Aula Virtual"
          subtitle="Cargando el material del curso..."
        />
        <main className="p-6 max-w-6xl w-full mx-auto">
          <div className="rounded-2xl border border-line bg-white p-12 text-center text-xs text-ink-soft">
            Cargando contenido del curso...
          </div>
        </main>
      </div>
    );
  }

  if (error || !material) {
    return (
      <div className="flex-1 flex flex-col bg-slate-50 min-h-screen">
        <StudentHeader
          title="Aula Virtual"
          subtitle="Acceso al material del programa"
          actionButton={
            <Link
              href="/aula"
              className="px-4 py-2 rounded-xl bg-navy text-white text-xs font-semibold hover:bg-navyink transition-all flex items-center gap-1.5 shadow-xs"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Regresar a Mis Cursos</span>
            </Link>
          }
        />
        <main className="p-6 max-w-3xl w-full mx-auto">
          <div className="rounded-2xl border border-red-200 bg-white p-8 text-center space-y-3 shadow-xs">
            <AlertCircle className="w-10 h-10 text-red-500 mx-auto" />
            <h2 className="font-serif text-lg font-bold text-navy">
              Acceso restringido o no disponible
            </h2>
            <p className="text-xs text-ink-soft">
              {error || "No tienes acceso al material de este curso."}
            </p>
            <div className="pt-2 flex justify-center gap-3">
              <Link
                href="/aula/catalogo"
                className="px-4 py-2 rounded-xl bg-teal text-white text-xs font-semibold hover:bg-tealdeep transition-colors"
              >
                Ir al Catálogo
              </Link>
              <Link
                href="/aula"
                className="px-4 py-2 rounded-xl border border-line text-ink-soft text-xs font-semibold hover:bg-bg-alt transition-colors"
              >
                Mis Cursos
              </Link>
            </div>
          </div>
        </main>
      </div>
    );
  }

  const { course, syllabus, enrollment } = material;
  const resources = course.resources ?? [];
  const modules = syllabus?.modules ?? [];
  const totalLessonsCount = modules.reduce(
    (acc, m) => acc + (m.lessons?.length ?? 0),
    0,
  );
  const completedLessonsCount = completedLessonIds.length;
  const progressPercent =
    totalLessonsCount > 0
      ? Math.min(100, Math.round((completedLessonsCount / totalLessonsCount) * 100))
      : 0;
  const certPrice = Number(course.certificate_price ?? 0);
  const isCertificateFree = Boolean(course.certificate_included) || certPrice === 0;
  const isCertificateUnlocked =
    isCertificateFree || Boolean(material.certificate_paid);
  const issuedCertificateCode = enrollment?.certificate_code;

  return (
    <div className="flex-1 flex flex-col bg-slate-50 min-h-screen">
      <StudentHeader
        title="Aula Virtual"
        subtitle="Material de estudio, temario y estado de certificación"
        actionButton={
          <Link
            href="/aula"
            className="px-4 py-2 rounded-xl bg-navy text-white text-xs font-semibold hover:bg-navyink transition-all flex items-center gap-1.5 shadow-xs"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Regresar a Mis Cursos</span>
          </Link>
        }
      />

      <main className="p-4 sm:p-6 max-w-7xl w-full mx-auto space-y-6">
        {/* Banner Principal del Curso */}
        <div className="p-6 sm:p-8 rounded-2xl bg-gradient-to-r from-navy via-navyink to-teal text-white shadow-md relative overflow-hidden">
          <div className="space-y-3 max-w-3xl relative z-10">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-gold/20 text-gold border border-gold/30 text-[11px] font-mono font-bold uppercase tracking-wider">
                {getDeliveryModeLabel(course.delivery_mode)}
              </span>
              <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[11px] font-mono font-bold uppercase tracking-wider">
                Matrícula Activa
              </span>
            </div>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-white">
              {course.title}
            </h1>
            {course.short_description && (
              <p className="text-xs sm:text-sm text-white/80 leading-relaxed">
                {course.short_description}
              </p>
            )}

            <div className="flex flex-wrap gap-3 pt-2 text-xs text-white/90 font-medium">
              <span className="flex items-center gap-1.5 bg-white/10 px-3 py-1.5 rounded-lg border border-white/10">
                <BookOpen className="w-4 h-4 text-gold" />
                {modules.length} Módulo(s)
              </span>
              <span className="flex items-center gap-1.5 bg-white/10 px-3 py-1.5 rounded-lg border border-white/10">
                <Video className="w-4 h-4 text-gold" />
                {totalLessonsCount} Clase(s)
              </span>
              {Number(course.total_academic_hours ?? 0) > 0 && (
                <span className="flex items-center gap-1.5 bg-white/10 px-3 py-1.5 rounded-lg border border-white/10">
                  <Clock className="w-4 h-4 text-gold" />
                  {course.total_academic_hours} Horas Académicas
                </span>
              )}
              <span className="flex items-center gap-1.5 bg-white/10 px-3 py-1.5 rounded-lg border border-white/10">
                <FileText className="w-4 h-4 text-gold" />
                {resources.length} Recurso(s)
              </span>
            </div>
          </div>
        </div>

        {/* Layout Principal */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* COLUMNA IZQUIERDA: Módulos y Clases */}
          <div className="lg:col-span-4 space-y-4">
            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-serif font-bold text-base text-navy">
                    Contenido del Programa
                  </h2>
                  {totalLessonsCount > 0 && (
                    <span className="text-[11px] font-mono font-bold text-teal">
                      {progressPercent}%
                    </span>
                  )}
                </div>
                {totalLessonsCount > 0 && (
                  <div className="space-y-1">
                    <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full bg-teal transition-all duration-300"
                        style={{ width: `${progressPercent}%` }}
                      />
                    </div>
                    <p className="text-[11px] text-slate-400">
                      {completedLessonsCount} de {totalLessonsCount} clase(s) completada(s)
                    </p>
                  </div>
                )}
                {totalLessonsCount === 0 && (
                  <p className="text-[11px] text-slate-400">
                    Selecciona una clase para ver su detalle
                  </p>
                )}
              </div>

              {modules.length === 0 ? (
                <p className="text-xs text-slate-500 py-4">
                  Este programa no tiene módulos estructurados aún. Revisa los
                  recursos del curso en el panel central.
                </p>
              ) : (
                <div className="space-y-3">
                  {modules.map((mod) => (
                    <div
                      key={mod.module_id}
                      className="rounded-xl border border-slate-200 overflow-hidden"
                    >
                      <div className="px-3.5 py-2.5 bg-slate-50 border-b border-slate-200">
                        <span className="text-[10px] font-mono uppercase text-teal font-bold">
                          Módulo {mod.module_number}
                        </span>
                        <h3 className="text-xs font-bold text-navy">
                          {mod.title}
                        </h3>
                      </div>
                      <div className="divide-y divide-slate-100">
                        {(mod.lessons ?? []).map((lesson) => {
                          const isSelected =
                            selectedLesson?.lesson.lesson_id ===
                            lesson.lesson_id;
                          const isDone = completedLessonIds.includes(
                            lesson.lesson_id,
                          );
                          return (
                            <button
                              key={lesson.lesson_id}
                              type="button"
                              onClick={() =>
                                setSelectedLesson({
                                  moduleNumber: mod.module_number,
                                  lesson,
                                })
                              }
                              className={`w-full text-left px-3.5 py-2.5 text-xs flex items-start gap-2 transition-colors cursor-pointer ${
                                isSelected
                                  ? "bg-teal/10 text-tealdeep font-semibold"
                                  : "hover:bg-slate-50 text-slate-700"
                              }`}
                            >
                              {isDone ? (
                                <CheckCircle2 className="w-3.5 h-3.5 mt-0.5 shrink-0 text-emerald-600" />
                              ) : (
                                <PlayCircle className="w-3.5 h-3.5 mt-0.5 shrink-0 text-teal" />
                              )}
                              <span>
                                {lesson.lesson_number}. {lesson.title}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* COLUMNA CENTRAL: Material y Detalle de Clase */}
          <div className="lg:col-span-5 space-y-4">
            {/* Recursos / Material del Curso */}
            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
              <div>
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-teal block">
                  MATERIAL DEL CURSO
                </span>
                <h2 className="font-serif font-bold text-lg text-navy">
                  Recursos y Documentos
                </h2>
                <p className="text-xs text-slate-500">
                  Material habilitado para tu matrícula en este curso.
                </p>
              </div>

              {resources.length === 0 ? (
                <div className="p-6 rounded-xl bg-slate-50 border border-slate-200 text-center text-xs text-slate-500">
                  No hay archivos o enlaces cargados aún en este curso.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {resources.map((res, index) => {
                    const href = resolveResourceUrl(res.file_url);
                    return (
                      <a
                        key={`${res.title}-${index}`}
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-white hover:border-teal/40 transition-all flex items-center justify-between gap-3 group"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-8 h-8 rounded-lg bg-teal/10 text-teal flex items-center justify-center shrink-0">
                            {res.resource_type === "video" ? (
                              <Video className="w-4 h-4" />
                            ) : res.resource_type === "link" ? (
                              <Link2 className="w-4 h-4" />
                            ) : (
                              <FileText className="w-4 h-4" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-navy truncate group-hover:text-teal">
                              {res.title}
                            </p>
                            <span className="text-[10px] font-mono uppercase text-slate-400">
                              {res.resource_type}
                            </span>
                          </div>
                        </div>
                        <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-teal shrink-0" />
                      </a>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Detalle de Clase Seleccionada */}
            {selectedLesson && (
              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-[10px] font-mono font-bold uppercase text-teal">
                      Módulo {selectedLesson.moduleNumber} · Clase{" "}
                      {selectedLesson.lesson.lesson_number}
                    </span>
                    <h3 className="font-serif font-bold text-base text-navy mt-0.5">
                      {selectedLesson.lesson.title}
                    </h3>
                  </div>
                  <button
                    type="button"
                    disabled={togglingLesson}
                    onClick={() =>
                      handleToggleLessonCompleted(selectedLesson.lesson.lesson_id)
                    }
                    className={`px-3 py-1.5 rounded-xl text-[11px] font-bold inline-flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors disabled:opacity-50 ${
                      completedLessonIds.includes(selectedLesson.lesson.lesson_id)
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100"
                        : "bg-slate-100 text-navy border border-slate-200 hover:bg-teal/10 hover:text-tealdeep"
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>
                      {completedLessonIds.includes(selectedLesson.lesson.lesson_id)
                        ? "Completada"
                        : "Marcar completada"}
                    </span>
                  </button>
                </div>
                {selectedLesson.lesson.summary && (
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {selectedLesson.lesson.summary}
                  </p>
                )}
                {selectedLesson.lesson.syllabus_topics &&
                  selectedLesson.lesson.syllabus_topics.length > 0 && (
                    <div className="space-y-1.5 pt-1">
                      <span className="text-[11px] font-bold text-navy block">
                        Temas de la sesión:
                      </span>
                      <ul className="list-disc list-inside text-xs text-slate-600 space-y-1">
                        {selectedLesson.lesson.syllabus_topics.map(
                          (topic, idx) => (
                            <li key={idx}>{topic}</li>
                          ),
                        )}
                      </ul>
                    </div>
                  )}
                {selectedLesson.lesson.required_materials && (
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600">
                    <strong className="text-navy block mb-0.5">
                      Materiales requeridos:
                    </strong>
                    {selectedLesson.lesson.required_materials}
                  </div>
                )}
              </div>
            )}

            {/* Evaluaciones / Exámenes */}
            <StudentAssessmentsPanel courseId={course.course_id} />
          </div>

          {/* COLUMNA DERECHA: Certificación */}
          <div className="lg:col-span-3 space-y-4">
            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-3">
              <div
                className={`w-9 h-9 rounded-lg flex items-center justify-center ${
                  issuedCertificateCode
                    ? "bg-emerald-50 text-emerald-600"
                    : isCertificateFree
                      ? "bg-teal/10 text-teal"
                      : "bg-amber-50 text-amber-600"
                }`}
              >
                {issuedCertificateCode ? (
                  <CheckCircle2 className="w-5 h-5" />
                ) : isCertificateUnlocked ? (
                  <Award className="w-5 h-5" />
                ) : (
                  <Lock className="w-5 h-5" />
                )}
              </div>

              <div>
                <span className="text-[10px] font-bold text-amber-600 uppercase tracking-widest block">
                  CERTIFICACIÓN ACADÉMICA
                </span>
                <h4 className="font-serif font-bold text-sm text-navy">
                  {issuedCertificateCode
                    ? "Certificado emitido"
                    : isCertificateFree
                      ? "Certificado gratuito"
                      : isCertificateUnlocked
                        ? "Certificado pagado"
                        : "Certificado bloqueado"}
                </h4>
              </div>

              {certFeedback && (
                <div
                  className={`rounded-xl border px-3 py-2 text-[11px] font-medium ${
                    certFeedback.type === "success"
                      ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                      : "border-red-200 bg-red-50 text-red-700"
                  }`}
                >
                  {certFeedback.text}
                </div>
              )}

              {issuedCertificateCode ? (
                <>
                  <p className="text-[11px] text-slate-600 leading-normal">
                    Tu certificado oficial ya fue emitido con el código{" "}
                    <strong className="font-mono text-navy">
                      {issuedCertificateCode}
                    </strong>
                    .
                  </p>
                  <Link
                    href="/aula/mis-certificados"
                    className="w-full py-2.5 rounded-xl bg-navy hover:bg-navyink text-white font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Award className="w-3.5 h-3.5 text-gold" />
                    <span>Ver / Descargar Certificado</span>
                  </Link>
                </>
              ) : isCertificateUnlocked ? (
                <>
                  <p className="text-[11px] text-slate-600 leading-normal">
                    {isCertificateFree
                      ? "El certificado de este curso es gratuito. Podrás obtenerlo una vez cumplas con los requisitos académicos del programa."
                      : "Tu pago del certificado ya fue validado. Puedes emitir tu certificado oficial."}
                  </p>
                  <button
                    type="button"
                    onClick={handleClaimFreeCertificate}
                    disabled={claimingCert}
                    className="w-full py-2.5 rounded-xl bg-teal hover:bg-tealdeep text-white font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60"
                  >
                    <Award className="w-3.5 h-3.5" />
                    <span>
                      {claimingCert ? "Verificando..." : "Obtener Certificado"}
                    </span>
                  </button>
                </>
              ) : (
                <form onSubmit={handleRedeemCertificateCode} className="space-y-2.5">
                  <p className="text-[11px] text-slate-600 leading-normal">
                    El certificado oficial tiene un costo de{" "}
                    <strong className="text-navy">
                      S/ {certPrice.toFixed(2)}
                    </strong>
                    . Si ya pagaste por Yape, ingresa el código proporcionado
                    para desbloquearlo al instante.
                  </p>
                  <input
                    type="text"
                    value={certCode}
                    onChange={(e) => setCertCode(e.target.value.toUpperCase())}
                    placeholder="Código ej: FS-CERT-A1B2-C3D4"
                    disabled={redeemingCert}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-mono uppercase text-navy placeholder:text-slate-400 focus:border-teal focus:bg-white focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={redeemingCert}
                    className="w-full py-2.5 rounded-xl bg-teal hover:bg-tealdeep text-white font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>
                      {redeemingCert
                        ? "Validando código..."
                        : `Validar Pago (S/ ${certPrice.toFixed(2)})`}
                    </span>
                  </button>
                </form>
              )}
            </div>

            <div className="flex items-start gap-2.5 px-2 text-[11px] text-slate-500 leading-relaxed">
              <ShieldCheck className="w-4 h-4 text-teal shrink-0 mt-0.5" />
              <p>
                Acceso al material habilitado para alumnos matriculados en
                FormaSalud.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
