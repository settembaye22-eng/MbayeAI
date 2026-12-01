import { useMemo, useState } from 'react'
import { useConversations } from '../hooks/useConversations'

function formatDay(value) {
  if (!value) return 'Date inconnue'

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Date inconnue'

  return new Intl.DateTimeFormat('fr-FR', {
    dateStyle: 'full',
  }).format(date)
}

export default function ConversationsPage({ user }) {
  const { messages, loading, error } = useConversations(user?.id)
  const [search, setSearch] = useState('')

  const groups = useMemo(() => {
    const query = search.trim().toLocaleLowerCase('fr')
    const filtered = messages.filter((message) =>
      message.content.toLocaleLowerCase('fr').includes(query)
    )
    const grouped = new Map()

    for (const message of filtered) {
      const day = message.created_at
        ? new Date(message.created_at).toLocaleDateString('fr-CA')
        : 'unknown'
      const group = grouped.get(day) || []
      group.push(message)
      grouped.set(day, group)
    }

    return Array.from(grouped.entries())
  }, [messages, search])

  return (
    <section className="page-content data-page">
      <p className="eyebrow">HISTORIQUE PRIVÉ</p>
      <h2>Mes conversations</h2>
      <p className="welcome-description">
        Historique enregistré sur ton compte. Les anciennes lignes sans utilisateur associé ne sont jamais chargées.
      </p>

      <div className="panel conversation-history">
        <label className="visually-hidden" htmlFor="conversation-search">
          Rechercher dans l’historique
        </label>
        <input
          id="conversation-search"
          className="data-search"
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Rechercher dans les messages…"
        />
        <p className="history-note">
          La table actuelle ne contient pas d’identifiant de conversation distinct. Les messages sont donc présentés comme un historique continu, regroupé par date.
        </p>

        {loading && <p className="empty-state">Chargement de l’historique…</p>}
        {error && <p className="data-error" role="alert">{error}</p>}
        {!loading && !error && groups.length === 0 && (
          <p className="empty-state">
            {search ? 'Aucun message ne correspond à ta recherche.' : 'Aucun message enregistré.'}
          </p>
        )}

        {groups.map(([day, items]) => (
          <section className="conversation-day" key={day}>
            <h3>{formatDay(items[0]?.created_at)}</h3>
            {items.map((item) => (
              <article
                className={`conversation-entry ${item.role === 'assistant' ? 'conversation-entry-assistant' : ''}`}
                key={item.localId}
              >
                <span>{item.role === 'assistant' ? 'Assistant' : 'Toi'}</span>
                <p>{item.content}</p>
                {item.created_at && (
                  <time dateTime={item.created_at}>
                    {new Date(item.created_at).toLocaleTimeString('fr-FR', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </time>
                )}
              </article>
            ))}
          </section>
        ))}
      </div>
    </section>
  )
}
