const REDACTION_RULES: Array<{
  pattern: RegExp;
  replacement: string;
}> = [
  {
    pattern: /AIza[0-9A-Za-z_-]{10,}/g,
    replacement: "[REDACTED_GOOGLE_API_KEY]",
  },
  {
    pattern: /sb_publishable_[0-9A-Za-z_-]+/g,
    replacement: "[REDACTED_SUPABASE_KEY]",
  },
  {
    pattern: /sb_secret_[0-9A-Za-z_-]+/g,
    replacement: "[REDACTED_SUPABASE_KEY]",
  },
  {
    pattern: /Bearer\s+[0-9A-Za-z._~+/=-]+/gi,
    replacement: "Bearer [REDACTED_TOKEN]",
  },
  {
    pattern:
      /eyJ[0-9A-Za-z_-]+\.[0-9A-Za-z_-]+\.[0-9A-Za-z_-]+/g,
    replacement: "[REDACTED_JWT]",
  },
  {
    pattern:
      /\b(api[_-]?key|access[_-]?token|refresh[_-]?token|password|secret)\s*[:=]\s*["']?[^\s,"';]+["']?/gi,
    replacement: "$1=[REDACTED]",
  },
];

export function redactSensitiveData(
  value: string,
): string {
  return REDACTION_RULES.reduce(
    (redactedValue, rule) =>
      redactedValue.replace(
        rule.pattern,
        rule.replacement,
      ),
    value,
  );
}