import { useState } from 'react'
import { useConversations } from '../hooks/useConversations'

export default function AssistantPage({ user }) {
  const { messages, loading, error, addMessage } = useConversations(user?.id)
  const [draft, setDraft] = useState('')
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')
  const [notice, setNotice] = useState('')

  async function saveMessage(event) {
    event.preventDefault()
    const content = draft.trim()
    if (!content || saving) return

    setSaving(true)
    setSaveError('')
    setNotice('')

    try {
      await addMessage(content)
      setDraft('')
      setNotice('Message enregistré. Le mode IA est désactivé : aucune réponse automatique n’a été générée.')
    } catch (error) {
      setSaveError(error.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="page-content assistant-page">
      <p className="eyebrow">ESPACE DE CONVERSATION</p>
      <h2>Mon assistant <span>MBAYE AI</span></h2>
      <p className="welcome-description">
        Tes messages sont conservés dans ton historique. Aucun service d’IA payant n’est appelé.
      </p>

      <div className="ai-disabled-notice" role="status">
        <strong>Mode IA temporairement désactivé</strong>
        <span>
          Aucun modèle n’est connecté pour le moment. MBAYE AI n’inventera pas de réponse. Tu peux enregistrer tes notes et les retrouver dans tes conversations.
        </span>
      </div>

      <div className="chat-panel">
        <div className="chat-intro">
          <div className="chat-logo">✦</div>
          <h3>Historique de tes messages</h3>
          <p>Les messages affichés ici sont enregistrés sur ton compte Supabase.</p>
        </div>

        {error && <p className="data-error" role="alert">{error}</p>}
        {saveError && <p className="data-error" role="alert">{saveError}</p>}
        {notice && <p className="data-notice" role="status">{notice}</p>}

        <div className="chat-messages" aria-live="polite">
          {loading && <p className="empty-state">Chargement de tes messages…</p>}
          {!loading && messages.length === 0 && (
            <p className="empty-state">Aucun message enregistré. Tes notes apparaîtront ici.</p>
          )}
          {messages.map((item) => (
            <article
              className={`conversation-entry ${item.role === 'assistant' ? 'conversation-entry-assistant' : ''}`}
              key={item.localId}
            >
              <span>{item.role === 'assistant' ? 'Assistant' : 'Toi'}</span>
              <p>{item.content}</p>
              {item.created_at && (
                <time dateTime={item.created_at}>
                  {new Date(item.created_at).toLocaleString('fr-FR')}
                </time>
              )}
            </article>
          ))}
        </div>

        <form className="chat-form" onSubmit={saveMessage}>
          <input
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Écris une note à conserver…"
            aria-label="Message à enregistrer"
            maxLength={10000}
            disabled={saving}
          />
          <button
            className="gold-button"
            type="submit"
            disabled={saving || !draft.trim()}
          >
            {saving ? 'Enregistrement…' : 'Enregistrer'}
          </button>
        </form>
        <p className="chat-disclaimer">
          Ce bouton enregistre uniquement ton texte. Il n’envoie rien à OpenAI, Ollama ou à un autre fournisseur.
        </p>
      </div>
    </section>
  )
}
