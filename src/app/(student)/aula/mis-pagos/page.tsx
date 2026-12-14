"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Award, BookOpen, CheckCircle2, RefreshCw, Wallet } from "lucide-react";
import { api, StudentPaymentRecord } from "@/lib/api";
import { StudentHeader } from "@/features/student/components/StudentHeader";

function formatDate(value?: string | null) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("es-PE", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function StudentPaymentsPage() {
  const [payments, setPayments] = useState<StudentPaymentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadPayments = async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await api.getMyPayments();
      setPayments(Array.isArray(list) ? list : []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo cargar tu historial de pagos.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPayments();
  }, []);

  const totalSpent = payments
    .filter((p) => p.status === "completed")
    .reduce((acc, p) => acc + Number(p.amount ?? 0), 0);

  return (
    <div className="flex-1 flex flex-col">
      <StudentHeader
        title="Mis Pagos"
        subtitle="Historial de matrículas y certificados validados"
        actionButton={
          <button
            type="button"
            onClick={loadPayments}
            disabled={loading}
            className="px-3.5 py-2 rounded-xl border border-line bg-white hover:bg-bg-alt text-xs font-semibold text-navy inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Actualizar</span>
          </button>
        }
      />

      <main className="p-4 sm:p-6 max-w-5xl w-full mx-auto space-y-5">
        <div className="rounded-2xl border border-line bg-white p-5 flex items-center justify-between gap-4 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-tealtint text-tealdeep flex items-center justify-center">
              <Wallet className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-ink-soft font-medium">
                Total invertido en tu formación
              </p>
              <p className="font-serif text-2xl font-bold text-navy">
                S/ {totalSpent.toFixed(2)}
              </p>
            </div>
          </div>
          <span className="px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">
            {payments.length} registro(s)
          </span>
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
            {error}
          </div>
        )}

        <div className="rounded-2xl border border-line bg-white shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-line bg-bg-alt text-[11px] font-mono uppercase text-ink-soft">
                  <th className="py-3 px-4">Curso</th>
                  <th className="py-3 px-4">Concepto</th>
                  <th className="py-3 px-4">Código / Método</th>
                  <th className="py-3 px-4">Monto</th>
                  <th className="py-3 px-4">Estado</th>
                  <th className="py-3 px-4">Fecha</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-ink-soft">
                      Cargando tus pagos...
                    </td>
                  </tr>
                ) : payments.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-ink-soft">
                      Aún no tienes pagos registrados.
                    </td>
                  </tr>
                ) : (
                  payments.map((p) => (
                    <tr key={p.payment_id} className="hover:bg-bg-alt/50">
                      <td className="py-3 px-4">
                        <Link
                          href={`/aula/curso/${p.course_id}`}
                          className="font-semibold text-navy hover:text-teal inline-flex items-center gap-1.5"
                        >
                          {p.payment_type === "certificate" ? (
                            <Award className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                          ) : (
                            <BookOpen className="w-3.5 h-3.5 text-teal shrink-0" />
                          )}
                          <span>{p.course_title}</span>
                        </Link>
                      </td>
                      <td className="py-3 px-4">
                        {p.payment_type === "certificate"
                          ? "Certificado Oficial"
                          : "Matrícula de Curso"}
                      </td>
                      <td className="py-3 px-4">
                        <p className="font-mono font-semibold text-navy">
                          {p.transaction_code || "—"}
                        </p>
                        <p className="text-[11px] text-ink-soft">
                          {p.payment_method}
                        </p>
                      </td>
                      <td className="py-3 px-4 font-bold text-navy">
                        {p.currency} {p.amount.toFixed(2)}
                      </td>
                      <td className="py-3 px-4">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold uppercase">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>{p.status === "completed" ? "Pagado" : p.status}</span>
                        </span>
                      </td>
                      <td className="py-3 px-4 text-ink-soft">
                        {formatDate(p.paid_at)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
