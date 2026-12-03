"use client";

import { useState } from "react";
import { Check, Quote } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { sfx } from "@/lib/sfx";

/* ============================================================
   «Копировать цитату»: готовый текст для анонса (цитата +
   подпись + ссылка) в клипборд, терминальное подтверждение
   («Сигнал скопирован») — тот же протокол, что у копирования
   ссылки. Используется на /quotes.
   ============================================================ */

export function QuoteCopyButton({ payload, label }: { payload: string; label: string }) {
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(payload);
      sfx("confirm");
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
      toast({
        title: "Сигнал скопирован",
        description: "Цитата передана в буфер обмена.",
      });
    } catch {
      sfx("deny");
      toast({
        variant: "destructive",
        title: "Передача сорвана",
        description: "Браузер не дал доступ к буферу обмена.",
      });
    }
  };

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={label}
      title={label}
      className="font-mono-cyber flex items-center gap-2 border border-white/10 bg-black/40 px-3 py-2 text-[10px] uppercase tracking-[0.25em] text-white/60 transition-colors hover:border-[var(--neon-cyan)]/50 hover:text-[var(--neon-cyan)]"
    >
      {copied ? (
        <Check className="h-3.5 w-3.5 text-[var(--neon-cyan)]" aria-hidden />
      ) : (
        <Quote className="h-3.5 w-3.5" aria-hidden />
      )}
      {copied ? "Скопировано" : "Копировать"}
    </button>
  );
}
