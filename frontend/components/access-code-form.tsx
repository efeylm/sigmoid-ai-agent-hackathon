"use client"

import { useState } from "react"
import { KeyRound, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { setAccessCode, verifyAccessCode } from "@/lib/api/access"

interface AccessCodeFormProps {
  description: string
  notice?: string | null
  onSuccess: () => void
  onCancel?: () => void
}

/** Asks for the access code, checks it against the backend and stores it. */
export function AccessCodeForm({ description, notice, onSuccess, onCancel }: AccessCodeFormProps) {
  const [code, setCode] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = code.trim()
    if (!trimmed) return
    setSubmitting(true)
    setError(null)
    try {
      if (await verifyAccessCode(trimmed)) {
        setAccessCode(trimmed)
        onSuccess()
      } else {
        setError("Kod hatalı. Lütfen tekrar deneyin.")
      }
    } catch {
      setError("Sunucuya ulaşılamadı. Lütfen biraz sonra tekrar deneyin.")
    } finally {
      setSubmitting(false)
    }
  }

  const message = error ?? notice

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="flex flex-col items-center gap-2 text-center">
        <div className="rounded-full bg-white/10 p-3">
          <KeyRound className="h-6 w-6" />
        </div>
        <h2 className="text-xl font-semibold">Erişim kodu gerekli</h2>
        <p className="text-sm text-gray-400">{description}</p>
      </div>
      <Input
        type="password"
        autoFocus
        autoComplete="off"
        aria-label="Erişim kodu"
        placeholder="Erişim kodu"
        value={code}
        onChange={(e) => setCode(e.target.value)}
        className="bg-white/5 border-white/20 text-white placeholder:text-gray-500"
      />
      {message && <p role="alert" className="text-sm text-red-400">{message}</p>}
      <Button type="submit" disabled={submitting || !code.trim()} className="bg-orange-600 text-white hover:bg-orange-700">
        {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Devam et"}
      </Button>
      {onCancel && (
        <Button type="button" variant="ghost" onClick={onCancel} className="text-gray-400 hover:bg-white/5 hover:text-white">
          Vazgeç
        </Button>
      )}
    </form>
  )
}
