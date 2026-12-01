import { supabase } from '../supabase'

const pageSize = 500

export async function listConversationMessages(userId) {
  if (!userId) {
    throw new Error('Une session utilisateur est nécessaire pour lire les conversations.')
  }

  const messages = []
  let from = 0

  while (true) {
    const { data, error } = await supabase
      .from('conversations')
      .select('id, role, content, created_at')
      .eq('user_id', userId)
      .order('created_at', { ascending: true, nullsFirst: false })
      .order('id', { ascending: true })
      .range(from, from + pageSize - 1)

    if (error) {
      throw new Error(`Impossible de charger l’historique : ${error.message}`)
    }

    messages.push(
      ...(data ?? []).map((message) => ({
        role: message.role,
        content: message.content,
        created_at: message.created_at,
        localId: `conversation-${message.id}`,
      }))
    )

    if (!data || data.length < pageSize) {
      return messages
    }

    from += pageSize
  }
}

export async function saveConversationMessage(userId, content, localId) {
  if (!userId) {
    throw new Error('Connecte-toi pour enregistrer un message.')
  }

  if (typeof content !== 'string' || !content.trim()) {
    throw new Error('Le contenu du message est invalide.')
  }

  const payload = {
    role: 'user',
    content: content.trim(),
    user_id: userId,
  }

  const { data, error } = await supabase
    .from('conversations')
    .insert(payload)
    .select('id, role, content, created_at')
    .single()

  if (error) {
    throw new Error(`Impossible d’enregistrer le message : ${error.message}`)
  }

  return {
    role: data.role,
    content: data.content,
    created_at: data.created_at,
    localId: localId ?? `conversation-${data.id}`,
  }
}
