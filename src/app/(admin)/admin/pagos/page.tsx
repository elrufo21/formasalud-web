"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Wallet,
  Ticket,
  PlusCircle,
  Copy,
  Check,
  Ban,
  Search,
  RefreshCw,
  Award,
  BookOpen,
} from "lucide-react";
import {
  AdminPaymentSummaryResponse,
  api,
  Course,
  PaymentVoucherItem,
} from "@/lib/api";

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

export default function AdminPagosPage() {
  const [data, setData] = useState<AdminPaymentSummaryResponse | null>(null);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<"payments" | "vouchers">("payments");
  const [searchQuery, setSearchQuery] = useState("");
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // Formulario para generar códigos
  const [selectedCourseId, setSelectedCourseId] = useState<string>("");
  const [paymentType, setPaymentType] = useState<"certificate" | "course">(
    "certificate",
  );
  const [amount, setAmount] = useState<string>("");
  const [quantity, setQuantity] = useState<string>("1");
  const [customCode, setCustomCode] = useState<string>("");
  const [notes, setNotes] = useState<string>("");
  const [creating, setCreating] = useState(false);
  const [createFeedback, setCreateFeedback] = useState<{
    type: "success" | "error";
    text: string;
    codes?: PaymentVoucherItem[];
  } | null>(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [summaryRes, coursesRes] = await Promise.all([
        api.getAdminPaymentSummary(),
        api.getCourses(),
      ]);
      setData(summaryRes);
      setCourses(Array.isArray(coursesRes) ? coursesRes : []);
      if (!selectedCourseId && Array.isArray(coursesRes) && coursesRes.length > 0) {
        const first = coursesRes[0];
        setSelectedCourseId(String(first.course_id));
        const defaultAmt =
          paymentType === "certificate"
            ? Number(first.certificate_price ?? 0)
            : Number(first.price ?? 0);
        setAmount(String(defaultAmt));
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo cargar la información de pagos.",
      );
    } finally {
      setLoading(false);
    }
  }, [paymentType, selectedCourseId]);

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCourseOrTypeChange = (
    nextCourseId: string,
    nextType: "certificate" | "course",
  ) => {
    setSelectedCourseId(nextCourseId);
    setPaymentType(nextType);
    const course = courses.find((c) => String(c.course_id) === nextCourseId);
    if (course) {
      const nextAmt =
        nextType === "certificate"
          ? Number(course.certificate_price ?? 0)
          : Number(course.price ?? 0);
      setAmount(String(nextAmt));
    }
  };

  const handleCreateVouchers = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourseId) {
      setCreateFeedback({
        type: "error",
        text: "Selecciona un curso primero.",
      });
      return;
    }

    setCreating(true);
    setCreateFeedback(null);
    try {
      const qty = Math.max(1, Math.min(50, Number(quantity) || 1));
      const created = await api.createPaymentVouchers({
        course_id: Number(selectedCourseId),
        payment_type: paymentType,
        amount: amount !== "" ? Number(amount) : undefined,
        quantity: qty,
        custom_code: qty === 1 && customCode.trim() ? customCode.trim() : undefined,
        notes: notes.trim() || undefined,
      });
      setCustomCode("");
      setNotes("");
      setQuantity("1");
      setCreateFeedback({
        type: "success",
        text: `Se generaron ${created.length} código(s) correctamente.`,
        codes: created,
      });
      await loadAll();
    } catch (err) {
      setCreateFeedback({
        type: "error",
        text:
          err instanceof Error ? err.message : "No se pudo generar el código.",
      });
    } finally {
      setCreating(false);
    }
  };

  const handleRevoke = async (voucherId: number) => {
    try {
      await api.revokePaymentVoucher(voucherId);
      await loadAll();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "No se pudo anular el código.",
      );
    }
  };

  const handleCopy = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      setTimeout(() => setCopiedCode(null), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const filteredPayments = useMemo(() => {
    const list = data?.payments ?? [];
    const q = searchQuery.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (p) =>
        p.student_name.toLowerCase().includes(q) ||
        p.student_email.toLowerCase().includes(q) ||
        p.course_title.toLowerCase().includes(q) ||
        (p.transaction_code ?? "").toLowerCase().includes(q),
    );
  }, [data?.payments, searchQuery]);

  const filteredVouchers = useMemo(() => {
    const list = data?.vouchers ?? [];
    const q = searchQuery.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (v) =>
        v.code.toLowerCase().includes(q) ||
        v.course_title.toLowerCase().includes(q) ||
        (v.redeemed_by_name ?? "").toLowerCase().includes(q) ||
        (v.redeemed_by_email ?? "").toLowerCase().includes(q),
    );
  }, [data?.vouchers, searchQuery]);

  const summary = data?.summary;

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-mono font-bold uppercase tracking-widest text-teal">
            Tesorería & Desarrollo
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-navy mt-1">
            Pagos y Códigos de Validación
          </h1>
          <p className="text-xs text-ink-soft mt-1">
            Genera códigos de un solo uso para cursos o certificados y controla
            los ingresos recaudados.
          </p>
        </div>

        <button
          type="button"
          onClick={loadAll}
          disabled={loading}
          className="px-4 py-2.5 rounded-xl border border-line bg-white hover:bg-bg-alt text-xs font-semibold text-navy inline-flex items-center gap-2 self-start sm:self-auto cursor-pointer disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          <span>Actualizar</span>
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
          {error}
        </div>
      )}

      {/* Tarjetas de Resumen Financiero */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-line bg-white p-5 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-xs text-ink-soft">
            <span className="font-semibold">Total Recaudado</span>
            <Wallet className="w-4 h-4 text-teal" />
          </div>
          <p className="font-serif text-2xl font-bold text-navy">
            S/ {(summary?.total_collected ?? 0).toFixed(2)}
          </p>
          <p className="text-[11px] text-ink-soft">
            {summary?.total_payments ?? 0} pago(s) confirmado(s)
          </p>
        </div>

        <div className="rounded-2xl border border-line bg-white p-5 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-xs text-ink-soft">
            <span className="font-semibold">Ingresos por Cursos</span>
            <BookOpen className="w-4 h-4 text-navy" />
          </div>
          <p className="font-serif text-2xl font-bold text-navy">
            S/ {(summary?.course_collected ?? 0).toFixed(2)}
          </p>
          <p className="text-[11px] text-ink-soft">Matrículas y programas</p>
        </div>

        <div className="rounded-2xl border border-line bg-white p-5 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-xs text-ink-soft">
            <span className="font-semibold">Ingresos por Certificados</span>
            <Award className="w-4 h-4 text-amber-600" />
          </div>
          <p className="font-serif text-2xl font-bold text-navy">
            S/ {(summary?.certificate_collected ?? 0).toFixed(2)}
          </p>
          <p className="text-[11px] text-ink-soft">Emisión de certificados</p>
        </div>

        <div className="rounded-2xl border border-line bg-white p-5 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-xs text-ink-soft">
            <span className="font-semibold">Códigos Generados</span>
            <Ticket className="w-4 h-4 text-teal" />
          </div>
          <p className="font-serif text-2xl font-bold text-navy">
            {summary?.active_vouchers ?? 0}{" "}
            <span className="text-xs font-sans font-normal text-ink-soft">
              activos
            </span>
          </p>
          <p className="text-[11px] text-ink-soft">
            {summary?.redeemed_vouchers ?? 0} canjeado(s)
          </p>
        </div>
      </div>

      {/* Formulario Generador de Códigos */}
      <div className="rounded-2xl border border-line bg-white p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2">
          <PlusCircle className="w-5 h-5 text-teal" />
          <h2 className="font-serif text-lg font-bold text-navy">
            Generar Código de Pago
          </h2>
        </div>

        {createFeedback && (
          <div
            className={`rounded-xl border px-4 py-3 text-xs space-y-2 ${
              createFeedback.type === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                : "border-red-200 bg-red-50 text-red-700"
            }`}
          >
            <p className="font-semibold">{createFeedback.text}</p>
            {createFeedback.codes && createFeedback.codes.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {createFeedback.codes.map((v) => (
                  <button
                    key={v.voucher_id}
                    type="button"
                    onClick={() => handleCopy(v.code)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-white border border-emerald-300 px-2.5 py-1 font-mono text-xs font-bold text-navy hover:bg-emerald-100 cursor-pointer"
                  >
                    <span>{v.code}</span>
                    {copiedCode === v.code ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="w-3.5 h-3.5 text-slate-500" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        <form
          onSubmit={handleCreateVouchers}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end"
        >
          <div className="lg:col-span-2 space-y-1">
            <label className="block text-[11px] font-semibold text-navy">
              Curso relacionado
            </label>
            <select
              value={selectedCourseId}
              onChange={(e) =>
                handleCourseOrTypeChange(e.target.value, paymentType)
              }
              className="w-full rounded-xl border border-line bg-white px-3 py-2 text-xs text-navy focus:border-teal focus:outline-none"
            >
              {courses.map((c) => (
                <option key={c.course_id} value={c.course_id}>
                  {c.title}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="block text-[11px] font-semibold text-navy">
              Concepto
            </label>
            <select
              value={paymentType}
              onChange={(e) =>
                handleCourseOrTypeChange(
                  selectedCourseId,
                  e.target.value as "certificate" | "course",
                )
              }
              className="w-full rounded-xl border border-line bg-white px-3 py-2 text-xs text-navy focus:border-teal focus:outline-none"
            >
              <option value="certificate">Certificado</option>
              <option value="course">Curso completo</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="block text-[11px] font-semibold text-navy">
              Monto (S/)
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full rounded-xl border border-line bg-white px-3 py-2 text-xs text-navy focus:border-teal focus:outline-none"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-[11px] font-semibold text-navy">
              Cantidad
            </label>
            <input
              type="number"
              min="1"
              max="50"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className="w-full rounded-xl border border-line bg-white px-3 py-2 text-xs text-navy focus:border-teal focus:outline-none"
            />
          </div>

          <div>
            <button
              type="submit"
              disabled={creating || courses.length === 0}
              className="w-full px-4 py-2 rounded-xl bg-teal hover:bg-tealdeep text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              <PlusCircle className="w-4 h-4" />
              <span>{creating ? "Generando..." : "Generar Código"}</span>
            </button>
          </div>

          {Number(quantity) === 1 && (
            <div className="sm:col-span-2 lg:col-span-3 space-y-1">
              <label className="block text-[11px] font-semibold text-navy">
                Código personalizado (opcional)
              </label>
              <input
                type="text"
                value={customCode}
                onChange={(e) => setCustomCode(e.target.value.toUpperCase())}
                placeholder="Dejar vacío para generar automático"
                className="w-full rounded-xl border border-line bg-white px-3 py-2 text-xs font-mono uppercase text-navy focus:border-teal focus:outline-none"
              />
            </div>
          )}

          <div
            className={
              Number(quantity) === 1
                ? "sm:col-span-2 lg:col-span-3 space-y-1"
                : "sm:col-span-2 lg:col-span-6 space-y-1"
            }
          >
            <label className="block text-[11px] font-semibold text-navy">
              Notas / referencia (opcional)
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ej: Yape confirmado - Juan Pérez"
              className="w-full rounded-xl border border-line bg-white px-3 py-2 text-xs text-navy focus:border-teal focus:outline-none"
            />
          </div>
        </form>
      </div>

      {/* Tabs y Buscador */}
      <div className="rounded-2xl border border-line bg-white shadow-xs overflow-hidden">
        <div className="p-4 border-b border-line flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab("payments")}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                activeTab === "payments"
                  ? "bg-navy text-white"
                  : "bg-bg-alt text-ink-soft hover:text-navy"
              }`}
            >
              Quiénes Han Pagado ({data?.payments.length ?? 0})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("vouchers")}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                activeTab === "vouchers"
                  ? "bg-navy text-white"
                  : "bg-bg-alt text-ink-soft hover:text-navy"
              }`}
            >
              Códigos Generados ({data?.vouchers.length ?? 0})
            </button>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-ink-soft absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar alumno, curso o código..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-line bg-bg-alt text-xs text-navy focus:bg-white focus:border-teal focus:outline-none"
            />
          </div>
        </div>

        {activeTab === "payments" ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-line bg-bg-alt text-[11px] font-mono uppercase text-ink-soft">
                  <th className="py-3 px-4">Alumno</th>
                  <th className="py-3 px-4">Curso</th>
                  <th className="py-3 px-4">Concepto</th>
                  <th className="py-3 px-4">Código / Método</th>
                  <th className="py-3 px-4">Monto</th>
                  <th className="py-3 px-4">Fecha</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filteredPayments.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="py-10 text-center text-ink-soft"
                    >
                      No hay pagos registrados que coincidan.
                    </td>
                  </tr>
                ) : (
                  filteredPayments.map((p) => (
                    <tr key={p.payment_id} className="hover:bg-bg-alt/50">
                      <td className="py-3 px-4">
                        <p className="font-semibold text-navy">
                          {p.student_name}
                        </p>
                        <p className="text-[11px] text-ink-soft">
                          {p.student_email}
                        </p>
                      </td>
                      <td className="py-3 px-4 font-medium text-navy">
                        {p.course_title}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            p.payment_type === "certificate"
                              ? "bg-amber-50 text-amber-700 border border-amber-200"
                              : "bg-tealtint text-tealdeep border border-teal/20"
                          }`}
                        >
                          {p.payment_type === "certificate"
                            ? "Certificado"
                            : "Curso"}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <p className="font-mono font-semibold text-navy">
                          {p.transaction_code || "—"}
                        </p>
                        <p className="text-[11px] text-ink-soft">
                          {p.payment_method}
                        </p>
                      </td>
                      <td className="py-3 px-4 font-bold text-emerald-700">
                        {p.currency} {p.amount.toFixed(2)}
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
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-line bg-bg-alt text-[11px] font-mono uppercase text-ink-soft">
                  <th className="py-3 px-4">Código</th>
                  <th className="py-3 px-4">Curso</th>
                  <th className="py-3 px-4">Concepto</th>
                  <th className="py-3 px-4">Monto</th>
                  <th className="py-3 px-4">Estado</th>
                  <th className="py-3 px-4">Canjeado por</th>
                  <th className="py-3 px-4 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filteredVouchers.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="py-10 text-center text-ink-soft"
                    >
                      No hay códigos generados aún.
                    </td>
                  </tr>
                ) : (
                  filteredVouchers.map((v) => (
                    <tr key={v.voucher_id} className="hover:bg-bg-alt/50">
                      <td className="py-3 px-4">
                        <button
                          type="button"
                          onClick={() => handleCopy(v.code)}
                          className="inline-flex items-center gap-1.5 font-mono font-bold text-navy hover:text-teal cursor-pointer"
                          title="Copiar código"
                        >
                          <span>{v.code}</span>
                          {copiedCode === v.code ? (
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="w-3.5 h-3.5 text-slate-400" />
                          )}
                        </button>
                      </td>
                      <td className="py-3 px-4 font-medium text-navy">
                        {v.course_title}
                      </td>
                      <td className="py-3 px-4">
                        {v.payment_type === "certificate"
                          ? "Certificado"
                          : "Curso"}
                      </td>
                      <td className="py-3 px-4 font-semibold text-navy">
                        {v.currency} {v.amount.toFixed(2)}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            v.status === "active"
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : v.status === "redeemed"
                                ? "bg-slate-100 text-slate-700 border border-slate-200"
                                : "bg-red-50 text-red-700 border border-red-200"
                          }`}
                        >
                          {v.status === "active"
                            ? "Activo"
                            : v.status === "redeemed"
                              ? "Canjeado"
                              : "Anulado"}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        {v.redeemed_by_name ? (
                          <div>
                            <p className="font-semibold text-navy">
                              {v.redeemed_by_name}
                            </p>
                            <p className="text-[11px] text-ink-soft">
                              {formatDate(v.redeemed_at)}
                            </p>
                          </div>
                        ) : (
                          <span className="text-ink-soft">—</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right">
                        {v.status === "active" && (
                          <button
                            type="button"
                            onClick={() => handleRevoke(v.voucher_id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 text-[11px] font-semibold cursor-pointer"
                          >
                            <Ban className="w-3.5 h-3.5" />
                            <span>Anular</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
