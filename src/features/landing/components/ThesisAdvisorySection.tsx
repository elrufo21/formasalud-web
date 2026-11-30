"use client";

import React from "react";
import Image from "next/image";
import {
  GraduationCap,
  MessageCircle,
  CheckCircle2,
  BookOpen,
  Search,
  BarChart3,
  FileText,
  Presentation,
  Award,
  Users,
} from "lucide-react";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { FadeIn } from "@/components/ui/MotionReveal";

const THESIS_SERVICES = [
  { icon: Search, label: "Asesoría en la elección del tema" },
  { icon: FileText, label: "Diseño y planificación del proyecto" },
  { icon: BookOpen, label: "Desarrollo de marco teórico" },
  { icon: BarChart3, label: "Aplicación de metodología científica" },
  { icon: BarChart3, label: "Análisis e interpretación de resultados" },
  { icon: FileText, label: "Redacción y revisión final" },
  { icon: Presentation, label: "Preparación para la sustentación" },
];

const WHY_CHOOSE_US = [
  { icon: BookOpen, label: "Enfoque académico y científico" },
  { icon: Users, label: "Acompañamiento personalizado" },
  { icon: Award, label: "Calidad y compromiso" },
  { icon: GraduationCap, label: "Experiencia en investigación en salud" },
];

const WHATSAPP_MESSAGE = encodeURIComponent(
  "Hola FORMASALUD, solicito información sobre el servicio de Asesoramiento de Tesis.",
);

export function ThesisAdvisorySection() {
  return (
    <section
      id="asesoramiento-tesis"
      className="py-16 sm:py-20 bg-gradient-to-b from-bg-alt/60 to-white border-y border-line"
    >
      <div className="wrap">
        <FadeIn className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Columna izquierda: Flyer Oficial */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="relative w-full max-w-md rounded-3xl overflow-hidden border-2 border-gold/40 shadow-2xl bg-white">
              <Image
                src="/images/flyers/asesoramiento-tesis-formasalud.jpg"
                alt="Asesoramiento de Tesis FormaSalud - Pregrado y Posgrado del sector salud"
                width={900}
                height={1024}
                className="w-full h-auto object-cover"
              />
            </div>
          </div>

          {/* Columna derecha: Información y Contacto Directo */}
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-3">
              <Eyebrow>Nuevo Servicio Académico</Eyebrow>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-navy tracking-tight">
                Asesoramiento de <span className="text-teal">Tesis</span>
              </h2>
              <p className="text-sm sm:text-base text-ink-soft leading-relaxed">
                Convierte tus ideas en un trabajo de investigación exitoso.
                Dirigido a{" "}
                <strong className="text-navy">
                  estudiantes de Pregrado y Posgrado del sector salud
                </strong>
                .
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Nuestros Servicios */}
              <div className="p-5 rounded-2xl bg-white border border-line shadow-xs space-y-3">
                <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-teal">
                  Nuestros Servicios
                </h3>
                <ul className="space-y-2">
                  {THESIS_SERVICES.map((item) => {
                    const Icon = item.icon;
                    return (
                      <li
                        key={item.label}
                        className="flex items-start gap-2.5 text-xs sm:text-[13px] text-navy font-medium"
                      >
                        <Icon className="w-4 h-4 text-teal shrink-0 mt-0.5" />
                        <span>{item.label}</span>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* ¿Por qué elegirnos? */}
              <div className="p-5 rounded-2xl bg-navyink text-white border border-navy shadow-xs space-y-3 flex flex-col justify-between">
                <div className="space-y-3">
                  <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-goldpale">
                    ¿Por qué elegirnos?
                  </h3>
                  <ul className="space-y-2.5">
                    {WHY_CHOOSE_US.map((item) => (
                      <li
                        key={item.label}
                        className="flex items-start gap-2.5 text-xs sm:text-[13px] text-white/90 font-medium"
                      >
                        <CheckCircle2 className="w-4 h-4 text-gold shrink-0 mt-0.5" />
                        <span>{item.label}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-3 border-t border-white/10 text-[11px] text-goldpale italic">
                  &ldquo;Tu éxito académico, nuestro compromiso&rdquo;
                </div>
              </div>
            </div>

            {/* Botones de Contacto Directo */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
              <a
                href={`https://wa.me/51972373793?text=${WHATSAPP_MESSAGE}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-3.5 rounded-xl bg-[#25D366] hover:bg-[#1fa855] text-white text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2 shadow-lg shadow-[#25D366]/20 transition-all"
              >
                <MessageCircle className="w-4 h-4 fill-current" />
                <span>WhatsApp: 972 373 793</span>
              </a>
              <a
                href={`https://wa.me/51939584395?text=${WHATSAPP_MESSAGE}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-3.5 rounded-xl bg-navy hover:bg-tealdeep text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 shadow-sm transition-all"
              >
                <MessageCircle className="w-4 h-4 text-goldpale" />
                <span>WhatsApp: 939 584 395</span>
              </a>
            </div>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}
