export function conversationObjectKey(sessionId: string, conversationId: string): string {
  if (!/^[a-zA-Z0-9_-]{8,128}$/.test(sessionId) || !/^[a-zA-Z0-9_-]{8,128}$/.test(conversationId)) throw new Error("Invalid storage identity.");
  return `sessions/${sessionId}/conversations/${conversationId}/source.txt`;
}

export function analysisObjectKey(sessionId: string, conversationId: string, analysisId: string): string {
  if (![sessionId, conversationId, analysisId].every((value) => /^[a-zA-Z0-9_-]{8,128}$/.test(value))) throw new Error("Invalid storage identity.");
  return `sessions/${sessionId}/conversations/${conversationId}/analyses/${analysisId}.json`;
}
