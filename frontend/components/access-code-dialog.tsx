"use client"

import { useEffect, useRef } from "react"
import { AccessCodeForm } from "@/components/access-code-form"

interface AccessCodeDialogProps {
  onSuccess: () => void
  onClose: () => void
}

/** Modal version of the access code form. Render it only while it should be open. */
export function AccessCodeDialog({ onSuccess, onClose }: AccessCodeDialogProps) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  return (
    <dialog
      ref={ref}
      aria-label="Erişim kodu"
      onClose={onClose}
      className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-xl border border-white/10 bg-[#0a0e1a] p-8 text-white shadow-xl backdrop:bg-black/70"
    >
      <AccessCodeForm
        description="Rapor oluşturmak için size verilen erişim kodunu girin."
        onSuccess={onSuccess}
        onCancel={onClose}
      />
    </dialog>
  )
}
