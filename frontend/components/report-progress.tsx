"use client"

import { useEffect, useRef, useState } from "react"

// The backend answers only once the report is finished, so the stage shown is an
// estimate based on the usual duration of each step. The elapsed time is real.
const STAGES = [
  { from: 0, title: "Haberler taranıyor", detail: "Şirketle ilgili haberler bulunup duygu analizi yapılıyor." },
  { from: 35, title: "Sicil Gazetesi inceleniyor", detail: "Resmi şirket kayıtları ve ilanlar sorgulanıyor." },
  { from: 80, title: "İhale yasakları kontrol ediliyor", detail: "Resmi Gazete'deki yasaklılar listesi aranıyor." },
  { from: 110, title: "Rapor yazılıyor", detail: "Yapay zeka bulguları birleştirip PDF raporunu hazırlıyor." },
]
const WRITING = STAGES.length - 1

// Data sources around the core, in stage order
const NODES = [
  { x: -130, y: -80, label: "Haberler" },
  { x: 130, y: -80, label: "Sicil" },
  { x: 0, y: 140, label: "İhale" },
]

const formatTime = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`

/** Full-screen animation shown while a report is generated. Render it only while waiting. */
export function ReportProgress({ companyName }: { companyName: string }) {
  const ref = useRef<HTMLDialogElement>(null)
  const [seconds, setSeconds] = useState(0)

  useEffect(() => {
    const dialog = ref.current
    if (dialog && !dialog.open) dialog.showModal()

    const start = Date.now()
    const timer = setInterval(() => setSeconds(Math.floor((Date.now() - start) / 1000)), 1000)
    // Leaving the page would lose the wait, so let the browser ask first
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener("beforeunload", warn)
    return () => {
      clearInterval(timer)
      window.removeEventListener("beforeunload", warn)
    }
  }, [])

  const stage = STAGES.findLastIndex((s) => seconds >= s.from)

  return (
    <dialog
      ref={ref}
      aria-label="Rapor hazırlanıyor"
      onCancel={(e) => e.preventDefault()}
      onKeyDown={(e) => e.key === "Escape" && e.preventDefault()}
      className="m-0 h-dvh max-h-none w-screen max-w-none overflow-y-auto border-0 bg-[#0a0e1a] text-white backdrop:bg-transparent"
    >
      <div className="flex min-h-full flex-col items-center justify-center gap-6 px-4 py-8 text-center">
        <svg viewBox="-200 -170 400 350" aria-hidden="true" className="w-full max-w-[420px] overflow-visible">
          <defs>
            <radialGradient id="scan-core">
              <stop offset="0%" stopColor="#ffb27a" />
              <stop offset="60%" stopColor="#ff6b00" />
              <stop offset="100%" stopColor="#c2410c" />
            </radialGradient>
            <radialGradient id="scan-glow">
              <stop offset="0%" stopColor="#ff6b00" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#ff6b00" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="scan-beam" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#ff6b00" stopOpacity="0" />
              <stop offset="100%" stopColor="#ff6b00" stopOpacity="0.4" />
            </linearGradient>
          </defs>

          {/* Radar */}
          <g fill="none" stroke="#fff" strokeOpacity="0.08">
            <circle r="70" />
            <circle r="110" />
            <circle r="150" />
          </g>
          <path className="scan-sweep" d="M0 0 L75 -129.9 A150 150 0 0 1 150 0 Z" fill="url(#scan-beam)" />
          <circle className="scan-orbit" r="110" fill="none" stroke="#ff6b00" strokeOpacity="0.6" strokeWidth="2" strokeDasharray="60 631" strokeLinecap="round" />
          <circle className="scan-orbit scan-orbit-reverse" r="70" fill="none" stroke="#ff8c42" strokeOpacity="0.6" strokeWidth="2" strokeDasharray="35 405" strokeLinecap="round" />

          {/* Data flowing from each source to the core */}
          {NODES.map((node, i) => {
            const active = stage === i || stage === WRITING
            return (
              <g key={node.label}>
                <line x1={node.x} y1={node.y} x2="0" y2="0" stroke="#fff" strokeOpacity="0.12" />
                {active && (
                  <line className="scan-flow" x1={node.x} y1={node.y} x2="0" y2="0" stroke="#ff8c42" strokeWidth="3" strokeLinecap="round" strokeDasharray="2 14" />
                )}
                <g transform={`translate(${node.x} ${node.y})`}>
                  {active && <circle className="scan-ping" r="31" fill="none" stroke="#ff6b00" strokeWidth="2" />}
                  <circle r="31" fill="#111827" stroke={active ? "#ff6b00" : "#ffffff33"} strokeWidth="2" className="transition-all duration-700" />
                  <text dy="4" textAnchor="middle" fontSize="11" fontWeight="600" fill={active ? "#fff" : "#9ca3af"}>{node.label}</text>
                </g>
              </g>
            )
          })}

          {/* Core */}
          <circle r="80" fill="url(#scan-glow)" className="scan-pulse" />
          <circle r="38" fill="url(#scan-core)" />
          <text dy="8" textAnchor="middle" fontSize="24" fontWeight="800" fill="#fff">AI</text>
        </svg>

        <div>
          <p className="text-sm text-gray-400">
            <span className="font-semibold text-gray-200">{companyName}</span> için rapor hazırlanıyor
          </p>
          <div key={stage} role="status" className="scan-text mt-2">
            <p className="text-2xl font-bold sm:text-3xl">{STAGES[stage].title}</p>
            <p className="mt-2 text-gray-400">{STAGES[stage].detail}</p>
          </div>
        </div>

        <div className="relative h-1 w-full max-w-sm overflow-hidden rounded-full bg-white/10">
          <div className="scan-bar absolute inset-y-0 w-1/3 rounded-full bg-gradient-to-r from-transparent via-orange-500 to-transparent" />
        </div>

        <p className="text-sm text-gray-400">
          Geçen süre <span className="font-mono tabular-nums text-gray-200">{formatTime(seconds)}</span>
          <br />
          Bu işlem birkaç dakika sürebilir, lütfen sayfayı kapatmayın.
        </p>
      </div>
    </dialog>
  )
}
