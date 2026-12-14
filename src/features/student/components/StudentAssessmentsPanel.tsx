"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Award, CheckCircle2, ClipboardCheck, Send } from "lucide-react";
import {
  api,
  StudentAssessmentItem,
  SubmitAssessmentResult,
} from "@/lib/api";

interface StudentAssessmentsPanelProps {
  courseId: number;
}

export function StudentAssessmentsPanel({
  courseId,
}: StudentAssessmentsPanelProps) {
  const [assessments, setAssessments] = useState<StudentAssessmentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeAssessment, setActiveAssessment] =
    useState<StudentAssessmentItem | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastResult, setLastResult] = useState<SubmitAssessmentResult | null>(
    null,
  );

  const loadAssessments = useCallback(async () => {
    setLoading(true);
    try {
      const list = await api.getStudentAssessments(courseId);
      setAssessments(Array.isArray(list) ? list : []);
    } catch {
      setAssessments([]);
    } finally {
      setLoading(false);
    }
  }, [courseId]);

  useEffect(() => {
    loadAssessments();
  }, [loadAssessments]);

  const handleOpenQuiz = (item: StudentAssessmentItem) => {
    setActiveAssessment(item);
    setAnswers({});
    setError(null);
    setLastResult(null);
  };

  const handleSubmitQuiz = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeAssessment) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await api.submitStudentAssessment(
        courseId,
        activeAssessment.assessment_id,
        answers,
      );
      setLastResult(res);
      await loadAssessments();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo enviar tu evaluación.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || assessments.length === 0) {
    return null;
  }

  return (
    <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
      <div className="flex items-center gap-2">
        <ClipboardCheck className="w-5 h-5 text-teal" />
        <div>
          <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-teal block">
            EVALUACIONES DEL PROGRAMA
          </span>
          <h2 className="font-serif font-bold text-lg text-navy">
            Exámenes y Calificaciones
          </h2>
        </div>
      </div>

      <div className="space-y-2.5">
        {assessments.map((a) => {
          const canAttempt =
            a.question_count > 0 && a.attempts_used < a.max_attempts;
          return (
            <div
              key={a.assessment_id}
              className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 space-y-2"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h3 className="text-xs font-bold text-navy">{a.title}</h3>
                  <p className="text-[11px] text-slate-500">
                    Peso: {a.weight_percent}% · Nota máxima: {a.max_score} ·
                    Intentos: {a.attempts_used}/{a.max_attempts}
                  </p>
                </div>

                {a.official_score != null ? (
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                      a.official_passed
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : "bg-red-50 text-red-700 border-red-200"
                    }`}
                  >
                    Nota: {a.official_score} / {a.max_score}{" "}
                    {a.official_passed ? "· Aprobado" : "· Desaprobado"}
                  </span>
                ) : (
                  <span className="px-2.5 py-0.5 rounded-full bg-slate-200/70 text-slate-600 text-[10px] font-bold uppercase">
                    Sin calificar
                  </span>
                )}
              </div>

              {a.official_feedback && (
                <p className="text-[11px] text-slate-600 bg-white rounded-lg px-2.5 py-1.5 border border-slate-200">
                  {a.official_feedback}
                </p>
              )}

              {a.question_count > 0 ? (
                <div className="flex items-center justify-between pt-1">
                  <span className="text-[11px] text-slate-500">
                    {a.question_count} pregunta(s) de opción múltiple
                  </span>
                  {canAttempt && (
                    <button
                      type="button"
                      onClick={() => handleOpenQuiz(a)}
                      className="px-3 py-1.5 rounded-lg bg-teal hover:bg-tealdeep text-white text-[11px] font-bold cursor-pointer transition-colors"
                    >
                      {a.attempts_used > 0
                        ? "Rendir nuevo intento"
                        : "Rendir Evaluación"}
                    </button>
                  )}
                </div>
              ) : (
                <p className="text-[11px] text-slate-400">
                  Evaluación calificada directamente por el docente.
                </p>
              )}
            </div>
          );
        })}
      </div>

      {activeAssessment && (
        <form
          onSubmit={handleSubmitQuiz}
          className="mt-4 p-4 rounded-xl border border-teal/30 bg-tealtint/30 space-y-4"
        >
          <div className="flex items-center justify-between gap-2 border-b border-teal/20 pb-2.5">
            <h3 className="font-serif font-bold text-sm text-navy">
              {activeAssessment.title}
            </h3>
            <button
              type="button"
              onClick={() => setActiveAssessment(null)}
              className="text-[11px] font-semibold text-slate-500 hover:text-navy cursor-pointer"
            >
              Cerrar
            </button>
          </div>

          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 font-medium">
              {error}
            </div>
          )}

          {lastResult ? (
            <div className="rounded-xl border border-emerald-200 bg-white p-4 space-y-2 text-center">
              <div className="w-10 h-10 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
                <Award className="w-5 h-5" />
              </div>
              <p className="font-serif font-bold text-base text-navy">
                Resultado: {lastResult.score} / {lastResult.max_score}
              </p>
              <p className="text-xs text-slate-600">{lastResult.feedback}</p>
              <span
                className={`inline-block px-3 py-0.5 rounded-full text-[11px] font-bold uppercase ${
                  lastResult.passed
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-amber-50 text-amber-700"
                }`}
              >
                {lastResult.passed ? "Aprobado" : "No alcanzó la nota mínima"}
              </span>
            </div>
          ) : (
            <>
              <div className="space-y-3">
                {activeAssessment.questions.map((q, idx) => (
                  <div
                    key={q.question_id}
                    className="rounded-xl bg-white border border-slate-200 p-3.5 space-y-2"
                  >
                    <p className="text-xs font-bold text-navy">
                      {idx + 1}. {q.prompt}
                    </p>
                    <div className="space-y-1.5">
                      {q.options.map((opt) => (
                        <label
                          key={opt.id}
                          className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer hover:text-navy"
                        >
                          <input
                            type="radio"
                            name={`q-${q.question_id}`}
                            value={opt.id}
                            checked={
                              answers[String(q.question_id)] === opt.id
                            }
                            onChange={() =>
                              setAnswers((prev) => ({
                                ...prev,
                                [String(q.question_id)]: opt.id,
                              }))
                            }
                          />
                          <span>
                            <strong className="uppercase">{opt.id})</strong>{" "}
                            {opt.text}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 rounded-xl bg-navy hover:bg-navyink text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  {submitting ? (
                    <span>Calificando...</span>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      <span>Enviar Respuestas</span>
                    </>
                  )}
                </button>
              </div>
            </>
          )}
        </form>
      )}
    </div>
  );
}
