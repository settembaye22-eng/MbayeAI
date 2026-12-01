import { useEffect, useMemo, useState } from 'react'
import { supabase } from '../supabase'
import { spaces } from '../spaces'

const memoryColumns =
  'id, user_id, title, content, category, created_at, updated_at'
const categories = [
  { value: 'general', label: 'Général' },
  ...spaces.map((space) => ({ value: space.name, label: space.name })),
]

const emptyForm = (category = 'general') => ({
  title: '',
  content: '',
  category,
})

export default function MemoryManager({ user, initialCategory = '' }) {
  const [memories, setMemories] = useState([])
  const [search, setSearch] = useState('')
  const [form, setForm] = useState(() => emptyForm(initialCategory || 'general'))
  const [editingId, setEditingId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    setEditingId(null)
    setForm(emptyForm(initialCategory || 'general'))
  }, [initialCategory])

  useEffect(() => {
    let active = true

    async function loadMemories() {
      setLoading(true)
      setError('')

      try {
        const { data, error: loadError } = await supabase
          .from('memories')
          .select(memoryColumns)
          .eq('user_id', user.id)
          .order('updated_at', { ascending: false })

        if (!active) return

        if (loadError) {
          setError(`Impossible de charger les mémoires : ${loadError.message}`)
          setMemories([])
        } else {
          setMemories(data ?? [])
        }
      } catch (loadError) {
        if (active) {
          setError(`Impossible de charger les mémoires : ${loadError.message}`)
          setMemories([])
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    if (user?.id) {
      loadMemories()
    } else {
      setMemories([])
      setLoading(false)
      setError('Connecte-toi pour consulter tes mémoires.')
    }

    return () => {
      active = false
    }
  }, [user?.id])

  const visibleMemories = useMemo(() => {
    const query = search.trim().toLocaleLowerCase('fr')

    return memories.filter((memory) => {
      const matchesCategory =
        !initialCategory || memory.category === initialCategory
      const matchesSearch =
        !query ||
        [memory.title, memory.content, memory.category]
          .join(' ')
          .toLocaleLowerCase('fr')
          .includes(query)

      return matchesCategory && matchesSearch
    })
  }, [memories, search, initialCategory])

  function startEditing(memory) {
    setEditingId(memory.id)
    setForm({
      title: memory.title,
      content: memory.content,
      category: memory.category || 'general',
    })
    setError('')
    setNotice('')
  }

  function cancelEditing() {
    setEditingId(null)
    setForm(emptyForm(initialCategory || 'general'))
  }

  async function saveMemory(event) {
    event.preventDefault()

    const title = form.title.trim()
    const content = form.content.trim()

    if (!user?.id || !title || !content || saving) return

    setSaving(true)
    setError('')
    setNotice('')

    const values = {
      title,
      content,
      category: form.category || 'general',
    }

    try {
      const result = editingId
        ? await supabase
            .from('memories')
            .update({ ...values, updated_at: new Date().toISOString() })
            .eq('id', editingId)
            .eq('user_id', user.id)
            .select(memoryColumns)
            .single()
        : await supabase
            .from('memories')
            .insert({ ...values, user_id: user.id })
            .select(memoryColumns)
            .single()

      if (result.error) {
        setError(`Impossible d’enregistrer la mémoire : ${result.error.message}`)
        return
      }

      setMemories((current) =>
        editingId
          ? current.map((memory) =>
              memory.id === editingId ? result.data : memory
            )
          : [result.data, ...current]
      )
      setNotice(editingId ? 'Mémoire modifiée.' : 'Mémoire ajoutée.')
      setEditingId(null)
      setForm(emptyForm(initialCategory || 'general'))
    } catch (saveError) {
      setError(`Impossible d’enregistrer la mémoire : ${saveError.message}`)
    } finally {
      setSaving(false)
    }
  }

  async function deleteMemory(memory) {
    if (!user?.id || deletingId) return

    const confirmed = window.confirm(
      `Supprimer la mémoire « ${memory.title} » ? Cette action est définitive.`
    )

    if (!confirmed) return

    setDeletingId(memory.id)
    setError('')
    setNotice('')

    try {
      const { data, error: deleteError } = await supabase
        .from('memories')
        .delete()
        .eq('id', memory.id)
        .eq('user_id', user.id)
        .select('id')
        .single()

      if (deleteError) {
        setError(`Impossible de supprimer la mémoire : ${deleteError.message}`)
        return
      }

      setMemories((current) => current.filter((item) => item.id !== data.id))
      if (editingId === memory.id) cancelEditing()
      setNotice('Mémoire supprimée.')
    } catch (deleteError) {
      setError(`Impossible de supprimer la mémoire : ${deleteError.message}`)
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <section className="page-content data-page">
      <p className="eyebrow">MÉMOIRE PERSONNELLE</p>
      <h2>{initialCategory ? `Notes · ${initialCategory}` : 'Mes mémoires'}</h2>
      <p className="welcome-description">
        Tes informations restent privées et sont accessibles uniquement depuis ton compte.
      </p>

      <div className="data-layout">
        <form className="panel data-form" onSubmit={saveMemory}>
          <div className="panel-heading">
            <h3>{editingId ? 'Modifier la mémoire' : 'Nouvelle mémoire'}</h3>
          </div>

          <label htmlFor="memory-title">Titre</label>
          <input
            id="memory-title"
            value={form.title}
            onChange={(event) =>
              setForm((current) => ({ ...current, title: event.target.value }))
            }
            maxLength={120}
            required
          />

          {!initialCategory && (
            <>
              <label htmlFor="memory-category">Espace</label>
              <select
                id="memory-category"
                value={form.category}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    category: event.target.value,
                  }))
                }
              >
                {categories.map((category) => (
                  <option key={category.value} value={category.value}>
                    {category.label}
                  </option>
                ))}
              </select>
            </>
          )}

          <label htmlFor="memory-content">Contenu</label>
          <textarea
            id="memory-content"
            value={form.content}
            onChange={(event) =>
              setForm((current) => ({ ...current, content: event.target.value }))
            }
            rows={5}
            required
          />

          <div className="form-actions">
            <button className="gold-button" type="submit" disabled={saving}>
              {saving ? 'Enregistrement…' : editingId ? 'Enregistrer' : 'Ajouter'}
            </button>
            {editingId && (
              <button
                className="secondary-button"
                type="button"
                onClick={cancelEditing}
              >
                Annuler
              </button>
            )}
          </div>
        </form>

        <div className="panel memory-list-panel">
          <div className="panel-heading">
            <h3>{initialCategory ? 'Notes de cet espace' : 'Mémoires enregistrées'}</h3>
            <span className="task-count">{visibleMemories.length}</span>
          </div>

          <label className="visually-hidden" htmlFor="memory-search">
            Rechercher dans les mémoires
          </label>
          <input
            id="memory-search"
            className="data-search"
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Rechercher une mémoire…"
          />

          {error && <p className="data-error" role="alert">{error}</p>}
          {notice && <p className="data-notice" role="status">{notice}</p>}
          {loading && <p className="empty-state">Chargement des mémoires…</p>}
          {!loading && !error && visibleMemories.length === 0 && (
            <p className="empty-state">
              {search ? 'Aucune mémoire ne correspond à ta recherche.' : 'Aucune mémoire pour le moment.'}
            </p>
          )}

          <div className="memory-list">
            {visibleMemories.map((memory) => (
              <article className="memory-item" key={memory.id}>
                <div className="memory-item-heading">
                  <div>
                    <span className="memory-category">
                      {categories.find((item) => item.value === memory.category)?.label ||
                        memory.category ||
                        'Général'}
                    </span>
                    <h4>{memory.title}</h4>
                  </div>
                  <div className="memory-actions">
                    <button
                      type="button"
                      className="secondary-button"
                      onClick={() => startEditing(memory)}
                      aria-label={`Modifier ${memory.title}`}
                    >
                      Modifier
                    </button>
                    <button
                      type="button"
                      className="secondary-button danger-button"
                      onClick={() => deleteMemory(memory)}
                      disabled={deletingId === memory.id}
                      aria-label={`Supprimer ${memory.title}`}
                    >
                      {deletingId === memory.id ? '…' : 'Supprimer'}
                    </button>
                  </div>
                </div>
                <p>{memory.content}</p>
                {(memory.updated_at || memory.created_at) && (
                  <time dateTime={memory.updated_at || memory.created_at}>
                    Modifiée le{' '}
                    {new Date(memory.updated_at || memory.created_at).toLocaleDateString('fr-FR')}
                  </time>
                )}
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
