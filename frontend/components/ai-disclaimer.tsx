import { cn } from "@/lib/utils"

/** Shown wherever reports are listed or displayed. */
export function AiDisclaimer({ className }: { className?: string }) {
  return (
    <p className={cn("text-sm text-amber-200/90", className)}>
      Raporlar yapay zeka tarafından otomatik üretilmiştir, hata içerebilir. Resmi belge niteliği taşımaz.
    </p>
  )
}
