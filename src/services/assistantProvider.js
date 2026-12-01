export const assistantProvider = null

export async function requestAssistantReply(messages, provider = assistantProvider) {
  if (!provider || typeof provider.generateReply !== 'function') {
    throw new Error('Aucun fournisseur IA n’est configuré.')
  }

  return provider.generateReply(messages)
}
