"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  ShieldCheck,
  MessageCircle,
  CheckCircle2,
  Lock,
  TicketCheck,
} from "lucide-react";
import { api, PublicCourse } from "@/lib/api";
import { Modal } from "@/components/ui/Modal";
import { useAuthStore } from "@/features/auth/store/useAuthStore";

interface EnrollModalProps {
  course: PublicCourse | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export function EnrollModal({
  course,
  isOpen,
  onClose,
  onSuccess,
}: EnrollModalProps) {
  const router = useRouter();
  const { user } = useAuthStore();
  const [enrolling, setEnrolling] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [paymentCode, setPaymentCode] = useState("");

  if (!course) return null;

  const price = Number(course.price ?? 0);
  const isFreeCourse = price === 0;
  const certPrice = Number(course.certificate_price ?? 0);
  const isCertificateFree = Boolean(course.certificate_included) || certPrice === 0;

  const studentInfo = user
    ? `Soy ${user.name} ${user.last_name} (${(user.document_type || "DNI").toUpperCase()}: ${user.document_number || "registrado"}, correo: ${user.email}). `
    : "";
  const whatsappMessage = encodeURIComponent(
    `Hola FORMASALUD, ${studentInfo}deseo confirmar mi inscripción en el curso "${course.title}".`,
  );
  const whatsappUrl = `https://wa.me/51939584395?text=${whatsappMessage}`;

  const handleFreeEnroll = async () => {
    setEnrolling(true);
    setError(null);
    try {
      await api.enrollFreeCourse(course.course_id);
      onSuccess?.();
      onClose();
      router.push(`/aula/curso/${course.course_id}`);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo completar tu matrícula gratuita.",
      );
    } finally {
      setEnrolling(false);
    }
  };

  const handleRedeemCourseCode = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = paymentCode.trim();
    if (!trimmed) {
      setError("Ingresa el código de pago proporcionado.");
      return;
    }
    setEnrolling(true);
    setError(null);
    try {
      await api.redeemPaymentVoucher({
        code: trimmed,
        course_id: course.course_id,
        payment_type: "course",
      });
      setPaymentCode("");
      onSuccess?.();
      onClose();
      router.push(`/aula/curso/${course.course_id}`);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo validar el código de pago.",
      );
    } finally {
      setEnrolling(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isFreeCourse ? "Matrícula gratuita inmediata" : "Inscripción al curso"}
      description={
        isFreeCourse
          ? "Matricúlate libremente y accede de inmediato al material del curso."
          : "Solicita tu matrícula directamente con tus datos de alumno registrado."
      }
      maxWidth="md"
    >
      <div className="space-y-4">
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
            {error}
          </div>
        )}

        <div className="p-4 rounded-xl bg-bg-alt border border-line space-y-2">
          <div className="flex items-center gap-2 text-teal font-semibold text-xs">
            <BookOpen className="w-4 h-4" />
            <span>Programa académico</span>
          </div>
          <h4 className="font-serif font-bold text-navy text-sm sm:text-base">
            {course.title}
          </h4>
          {course.short_description && (
            <p className="text-xs text-ink-soft">{course.short_description}</p>
          )}
        </div>

        <div className="flex justify-between border-y border-line py-3 text-sm">
          <span className="text-ink-soft">Inversión del programa</span>
          <strong className="text-navy">
            {isFreeCourse ? "Gratuito" : `S/ ${price.toFixed(2)}`}
          </strong>
        </div>

        {isFreeCourse ? (
          <div className="space-y-2.5">
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-700" />
              <p>
                Al matricularte tendrás acceso libre e inmediato a todo el{" "}
                <strong>material del curso</strong> dentro de tu Aula Virtual.
              </p>
            </div>
            {!isCertificateFree ? (
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex gap-2">
                <Lock className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
                <p>
                  El certificado oficial no es gratuito (costo adicional:{" "}
                  <strong>S/ {certPrice.toFixed(2)}</strong>) y permanecerá
                  bloqueado hasta confirmar su pago.
                </p>
              </div>
            ) : (
              <div className="p-3 rounded-xl bg-tealtint/60 border border-teal/20 text-xs text-tealdeep flex gap-2">
                <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
                <p>
                  El certificado de este programa es gratuito y podrás obtenerlo
                  al cumplir los requisitos académicos.
                </p>
              </div>
            )}
          </div>
        ) : (
          <form onSubmit={handleRedeemCourseCode} className="space-y-3">
            <div className="p-3 rounded-xl bg-tealtint/60 border border-teal/20 text-xs text-tealdeep flex gap-2">
              <TicketCheck className="w-4 h-4 shrink-0 mt-0.5" />
              <p>
                Si ya realizaste tu pago por Yape y recibiste tu{" "}
                <strong>código de validación</strong>, ingrésalo aquí para
                activar tu matrícula automáticamente.
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="block text-[11px] font-semibold text-navy">
                Código de pago del curso
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={paymentCode}
                  onChange={(e) => setPaymentCode(e.target.value.toUpperCase())}
                  placeholder="Ej: FS-CUR-A1B2-C3D4"
                  disabled={enrolling}
                  className="flex-1 rounded-xl border border-line bg-white px-3.5 py-2.5 text-xs font-mono uppercase text-navy placeholder:text-slate-400 focus:border-teal focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={enrolling}
                  className="px-4 py-2.5 rounded-xl bg-teal hover:bg-tealdeep text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 shadow-sm transition-all cursor-pointer disabled:opacity-60"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{enrolling ? "Validando..." : "Validar Código"}</span>
                </button>
              </div>
            </div>
          </form>
        )}

        <div className="flex flex-col sm:flex-row justify-end gap-2.5 pt-1">
          <button
            type="button"
            onClick={onClose}
            disabled={enrolling}
            className="px-4 py-2.5 rounded-xl border border-line text-ink-soft hover:text-navy text-xs font-semibold hover:bg-bg-alt cursor-pointer disabled:opacity-50"
          >
            Cerrar
          </button>

          {isFreeCourse ? (
            <button
              type="button"
              onClick={handleFreeEnroll}
              disabled={enrolling}
              className="px-5 py-2.5 rounded-xl bg-teal hover:bg-tealdeep text-white text-xs font-bold inline-flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer disabled:opacity-60"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>
                {enrolling ? "Matriculando..." : "Matricularme Gratis Ahora"}
              </span>
            </button>
          ) : (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl bg-[#1fa855] hover:bg-[#198f47] text-white text-xs font-bold inline-flex items-center justify-center gap-2 shadow-sm transition-all"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Solicitar Código por WhatsApp</span>
            </a>
          )}
        </div>
      </div>
    </Modal>
  );
}
