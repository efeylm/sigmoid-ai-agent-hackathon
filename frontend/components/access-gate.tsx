"use client"

import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { AccessCodeForm } from "@/components/access-code-form"
import { ACCESS_INVALID_EVENT, hasAccess, storeCodeFromUrl } from "@/lib/api/access"

type GateState = "checking" | "locked" | "open" | "offline"

/** Hides a page (saved reports) until the visitor has a valid access code. */
export function AccessGate({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<GateState>("checking")
  const [notice, setNotice] = useState<string | null>(null)

  const check = useCallback(async () => {
    setState("checking")
    try {
      storeCodeFromUrl()
      setState((await hasAccess()) ? "open" : "locked")
    } catch {
      setState("offline")
    }
  }, [])

  useEffect(() => {
    check()
    const onInvalid = () => {
      setNotice("Erişim kodunuz artık geçerli değil. Lütfen yeni kodu girin.")
      setState("locked")
    }
    window.addEventListener(ACCESS_INVALID_EVENT, onInvalid)
    return () => window.removeEventListener(ACCESS_INVALID_EVENT, onInvalid)
  }, [check])

  if (state === "open") return <>{children}</>

  return (
    <div className="min-h-screen bg-[#151a30] text-white flex items-center justify-center px-4">
      <div className="w-full max-w-sm rounded-xl border border-white/10 bg-[#0a0e1a] p-8 shadow-xl">
        {state === "checking" ? (
          <div className="flex flex-col items-center gap-3 text-gray-400">
            <Loader2 className="h-6 w-6 animate-spin" />
            <span>Yükleniyor...</span>
          </div>
        ) : state === "offline" ? (
          <div className="flex flex-col items-center gap-4 text-center">
            <p className="text-gray-300">Sunucuya şu anda ulaşılamıyor.</p>
            <Button onClick={check} variant="outline" className="text-black">
              Tekrar dene
            </Button>
          </div>
        ) : (
          <AccessCodeForm
            description="Raporları görüntülemek için size verilen erişim kodunu girin."
            notice={notice}
            onSuccess={() => setState("open")}
          />
        )}
        {state !== "checking" && (
          <Link href="/" className="mt-4 block text-center text-sm text-gray-400 hover:text-white">
            Ana sayfaya dön
          </Link>
        )}
      </div>
    </div>
  )
}
