const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;

export const appConfig = {
  name: "SEEN",
  fullName: "Summarising Everything Everyone Neglected",
  maxUploadBytes: MAX_UPLOAD_BYTES,
  supportedUploadExtensions: [".txt"],
} as const;

export function getServerConfig() {
  return {
    nodeEnv: process.env.NODE_ENV ?? "development",
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
  } as const;
}
