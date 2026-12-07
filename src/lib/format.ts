export function pluralizeRu(
  count: number,
  forms: [one: string, few: string, many: string]
): string {
  const abs = Math.abs(count) % 100;
  const n1 = abs % 10;
  if (abs > 10 && abs < 20) return forms[2];
  if (n1 > 1 && n1 < 5) return forms[1];
  if (n1 === 1) return forms[0];
  return forms[2];
}

export function formatHumanTime(dateInput: Date | string): string {
  const d = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(d.getDate())}.${pad(d.getMonth() + 1)} ${pad(d.getHours())}:${pad(
    d.getMinutes()
  )}`;
}

export function formatRemainingTime(
  expiresAtInput: Date | string,
  nowMs: number = Date.now()
): { text: string; isUrgent: boolean; isExpired: boolean } {
  const expiresMs =
    typeof expiresAtInput === "string"
      ? new Date(expiresAtInput).getTime()
      : expiresAtInput.getTime();
  const diffSec = Math.floor((expiresMs - nowMs) / 1000);

  if (diffSec <= 0) {
    return { text: "срок истёк", isUrgent: true, isExpired: true };
  }

  if (diffSec < 60) {
    return {
      text: `${diffSec} сек`,
      isUrgent: true,
      isExpired: false,
    };
  }

  const minutes = Math.floor(diffSec / 60);
  if (minutes < 60) {
    return {
      text: `${minutes} мин`,
      isUrgent: true,
      isExpired: false,
    };
  }

  const hours = Math.floor(minutes / 60);
  const remMin = minutes % 60;
  if (hours < 24) {
    return {
      text: remMin > 0 ? `${hours} ч ${remMin} мин` : `${hours} ч`,
      isUrgent: hours < 2,
      isExpired: false,
    };
  }

  const days = Math.floor(hours / 24);
  const remHours = hours % 24;
  return {
    text:
      remHours > 0
        ? `${days} ${pluralizeRu(days, ["день", "дня", "дней"])} ${remHours} ч`
        : `${days} ${pluralizeRu(days, ["день", "дня", "дней"])}`,
    isUrgent: false,
    isExpired: false,
  };
}

export function formatByteSize(content: string): string {
  const bytes = new TextEncoder().encode(content).length;
  if (bytes < 1024) {
    return `${bytes} Б`;
  }
  const kb = bytes / 1024;
  return `${kb.toFixed(kb >= 10 ? 0 : 1)} КБ`;
}

export function generateSlug(length = 6): string {
  const alphabet = "abcdefghjkmnpqrstuvwxyz23456789";
  let out = "";
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  for (let i = 0; i < length; i++) {
    out += alphabet[bytes[i] % alphabet.length];
  }
  return out;
}
