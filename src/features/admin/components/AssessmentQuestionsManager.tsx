"use client";

import React, { useEffect, useState } from "react";
import {
  CheckCircle2,
  ClipboardList,
  Plus,
  Save,
  Trash2,
} from "lucide-react";
import {
  AdminQuizQuestion,
  api,
  CourseAssessmentItem,
  CourseSyllabus,
} from "@/lib/api";

interface AssessmentQuestionsManagerProps {
  courseId: number;
  syllabus: CourseSyllabus | null;
}

export function AssessmentQuestionsManager({
  courseId,
  syllabus,
}: AssessmentQuestionsManagerProps) {
  const assessments: CourseAssessmentItem[] = syllabus?.assessments ?? [];
  const [selectedId, setSelectedId] = useState<number | null>(
    assessments[0]?.assessment_id ?? null,
  );
  const [questions, setQuestions] = useState<AdminQuizQuestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    if (!selectedId && assessments.length > 0) {
      setSelectedId(assessments[0].assessment_id);
    }
  }, [assessments, selectedId]);

  useEffect(() => {
    if (!selectedId) return;
    let active = true;
    setLoading(true);
    setFeedback(null);
    api
      .getAssessmentQuestions(courseId, selectedId)
      .then((res) => {
        if (active) {
          setQuestions(Array.isArray(res.questions) ? res.questions : []);
        }
      })
      .catch((err) => {
        if (active) {
          setFeedback({
            type: "error",
            text:
              err instanceof Error
                ? err.message
                : "No se pudieron cargar las preguntas.",
          });
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [courseId, selectedId]);

  const handleAddQuestion = () => {
    setQuestions((prev) => [
      ...prev,
      {
        prompt: "",
        options: [
          { id: "a", text: "" },
          { id: "b", text: "" },
          { id: "c", text: "" },
          { id: "d", text: "" },
        ],
        correct_option_id: "a",
        points: 1,
      },
    ]);
  };

  const handleRemoveQuestion = (index: number) => {
    setQuestions((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSave = async () => {
    if (!selectedId) return;
    setSaving(true);
    setFeedback(null);
    try {
      const saved = await api.saveAssessmentQuestions(
        courseId,
        selectedId,
        questions.map((q, idx) => ({
          ...q,
          sort_order: idx + 1,
        })),
      );
      setQuestions(saved);
      setFeedback({
        type: "success",
        text: `Se guardaron ${saved.length} pregunta(s) para autocalificación.`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : "No se pudieron guardar las preguntas.",
      });
    } finally {
      setSaving(false);
    }
  };

  if (assessments.length === 0) {
    return (
      <div className="rounded-2xl border border-line bg-white p-8 text-center text-xs text-ink-soft">
        Primero crea al menos una evaluación en la pestaña{" "}
        <strong>Temario y Evaluaciones</strong> para poder agregar preguntas de
        opción múltiple.
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-line bg-white p-5 sm:p-6 shadow-xs space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-line">
        <div className="flex items-center gap-2.5">
          <ClipboardList className="w-5 h-5 text-teal" />
          <div>
            <h3 className="font-serif text-lg font-bold text-navy">
              Banco de Preguntas (Autocalificable)
            </h3>
            <p className="text-xs text-ink-soft">
              Configura preguntas de opción múltiple para que el alumno rinda la
              evaluación en línea.
            </p>
          </div>
        </div>

        <select
          value={selectedId ?? ""}
          onChange={(e) => setSelectedId(Number(e.target.value))}
          className="rounded-xl border border-line bg-white px-3 py-2 text-xs font-semibold text-navy focus:border-teal focus:outline-none"
        >
          {assessments.map((a) => (
            <option key={a.assessment_id} value={a.assessment_id}>
              {a.title} (Max: {a.max_score} pts)
            </option>
          ))}
        </select>
      </div>

      {feedback && (
        <div
          className={`rounded-xl border px-4 py-2.5 text-xs font-medium flex items-center gap-2 ${
            feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{feedback.text}</span>
        </div>
      )}

      {loading ? (
        <div className="py-8 text-center text-xs text-ink-soft">
          Cargando preguntas...
        </div>
      ) : (
        <div className="space-y-4">
          {questions.length === 0 ? (
            <div className="rounded-xl bg-bg-alt border border-line p-6 text-center text-xs text-ink-soft">
              Esta evaluación no tiene preguntas todavía. Si no agregas
              preguntas, el docente podrá calificarla manualmente en Cohortes y
              Notas.
            </div>
          ) : (
            questions.map((q, qIdx) => (
              <div
                key={qIdx}
                className="rounded-xl border border-line bg-bg-alt/60 p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="text-[11px] font-mono font-bold text-teal uppercase">
                    Pregunta #{qIdx + 1}
                  </span>
                  <div className="flex items-center gap-2">
                    <label className="text-[11px] text-ink-soft flex items-center gap-1">
                      <span>Pts:</span>
                      <input
                        type="number"
                        min="0.5"
                        step="0.5"
                        value={q.points}
                        onChange={(e) => {
                          const next = [...questions];
                          next[qIdx] = {
                            ...q,
                            points: Number(e.target.value) || 1,
                          };
                          setQuestions(next);
                        }}
                        className="w-16 rounded-lg border border-line bg-white px-2 py-1 text-xs text-navy"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => handleRemoveQuestion(qIdx)}
                      className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 cursor-pointer"
                      title="Eliminar pregunta"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <textarea
                  rows={2}
                  value={q.prompt}
                  onChange={(e) => {
                    const next = [...questions];
                    next[qIdx] = { ...q, prompt: e.target.value };
                    setQuestions(next);
                  }}
                  placeholder="Escribe el enunciado de la pregunta..."
                  className="w-full rounded-xl border border-line bg-white px-3 py-2 text-xs text-navy focus:border-teal focus:outline-none"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {q.options.map((opt, oIdx) => (
                    <div
                      key={opt.id}
                      className={`flex items-center gap-2 rounded-xl border px-3 py-2 bg-white ${
                        q.correct_option_id === opt.id
                          ? "border-emerald-400 ring-1 ring-emerald-200"
                          : "border-line"
                      }`}
                    >
                      <input
                        type="radio"
                        name={`correct-${qIdx}`}
                        checked={q.correct_option_id === opt.id}
                        onChange={() => {
                          const next = [...questions];
                          next[qIdx] = { ...q, correct_option_id: opt.id };
                          setQuestions(next);
                        }}
                        title="Marcar como respuesta correcta"
                      />
                      <span className="text-[11px] font-mono font-bold uppercase text-ink-soft">
                        {opt.id})
                      </span>
                      <input
                        type="text"
                        value={opt.text}
                        onChange={(e) => {
                          const next = [...questions];
                          const nextOpts = [...q.options];
                          nextOpts[oIdx] = { ...opt, text: e.target.value };
                          next[qIdx] = { ...q, options: nextOpts };
                          setQuestions(next);
                        }}
                        placeholder={`Opción ${opt.id.toUpperCase()}`}
                        className="flex-1 text-xs text-navy focus:outline-none"
                      />
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={handleAddQuestion}
              className="px-4 py-2 rounded-xl border border-line bg-white hover:bg-bg-alt text-xs font-semibold text-navy inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Agregar Pregunta</span>
            </button>

            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="px-5 py-2.5 rounded-xl bg-teal hover:bg-tealdeep text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? "Guardando..." : "Guardar Preguntas"}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
