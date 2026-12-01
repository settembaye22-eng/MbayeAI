
import { useState, useEffect } from 'react'
import { supabase } from './supabase'
import { spaces } from './spaces'
import Auth from './Auth'
import MemoryManager from './components/MemoryManager'
import ConversationsPage from './components/ConversationsPage'
import AssistantPage from './components/AssistantPage'
import CyberShieldPage from './components/CyberShieldPage'
import './App.css'

const initialTasks = [
  { id: 1, title: 'Terminer le tableau de bord MBAYE AI', category: 'Développement web', done: false },
  { id: 2, title: 'Organiser les projets de MBAYE DEV', category: 'Création vidéo', done: false },
  { id: 3, title: 'Vérifier les prochaines échéances', category: 'Organisation', done: true },
]

function App() {
  // Authentification
  const [user, setUser] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)

  // Connexion Supabase
  const [connectionStatus, setConnectionStatus] = useState('Vérification...')

  // Navigation et tableau de bord
  const [activePage, setActivePage] = useState('dashboard')
  const [tasks, setTasks] = useState(initialTasks)

  // Vérifier la session utilisateur
  useEffect(() => {
    let mounted = true

    async function loadSession() {
      const { data, error } = await supabase.auth.getSession()

      if (mounted) {
        setUser(data.session?.user ?? null)
        setConnectionStatus(error ? 'À vérifier' : data.session ? 'Connecté' : 'Déconnecté')
        setAuthLoading(false)

        if (error) {
          console.error('Erreur de session :', error.message)
        }
      }
    }

    loadSession()

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (mounted) {
          setUser(session?.user ?? null)
          setConnectionStatus(session ? 'Connecté' : 'Déconnecté')
          setAuthLoading(false)
        }
      }
    )

    return () => {
      mounted = false
      listener.subscription.unsubscribe()
    }
  }, [])

  // Cocher ou décocher une tâche
  function toggleTask(id) {
    setTasks((current) =>
      current.map((task) =>
        task.id === id ? { ...task, done: !task.done } : task
      )
    )
  }

  const completedTasks = tasks.filter((task) => task.done).length
  const activeSpace = spaces.find((space) => space.id === activePage)
  const pageTitles = {
    dashboard: 'Tableau de bord',
    assistant: 'Mon assistant IA',
    memories: 'Mes mémoires',
    conversations: 'Mes conversations',
    workspaces: 'Mes espaces',
    settings: 'Paramètres',
    'cyber-shield': 'Cyber Shield',
  }
  const activePageTitle = activeSpace?.name || pageTitles[activePage] || 'MBAYE AI'

  // Chargement de l'application
  if (authLoading) {
    return <div>Chargement de MBAYE AI...</div>
  }

  // Connexion obligatoire
  if (!user) {
    return <Auth onLogin={setUser} />
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-logo">M</div>
          <div>
            <h1>MBAYE <span>AI</span></h1>
            <p>PERSONAL INTELLIGENCE</p>
          </div>
        </div>

        <div className="sidebar-label">MENU PRINCIPAL</div>

        <button
          className={`nav-item ${activePage === 'dashboard' ? 'active' : ''}`}
          onClick={() => setActivePage('dashboard')}
        >
          <span>▦</span> Tableau de bord
        </button>

        <button
          className={`nav-item ${activePage === 'assistant' ? 'active' : ''}`}
          onClick={() => setActivePage('assistant')}
        >
          <span>✧</span> Assistant IA
          <span className="nav-tag">OFF</span>
        </button>

        <nav className="tools-nav" aria-label="Outils personnels">
          <button
            className={`nav-item ${activePage === 'memories' ? 'active' : ''}`}
            onClick={() => setActivePage('memories')}
          >
            <span>◉</span> Mémoire
          </button>
          <button
            className={`nav-item ${activePage === 'conversations' ? 'active' : ''}`}
            onClick={() => setActivePage('conversations')}
          >
            <span>☷</span> Conversations
          </button>
          <button
            className={`nav-item ${activePage === 'workspaces' ? 'active' : ''}`}
            onClick={() => setActivePage('workspaces')}
          >
            <span>▤</span> Tous les espaces
          </button>
          <button
            className={`nav-item ${activePage === 'settings' ? 'active' : ''}`}
            onClick={() => setActivePage('settings')}
          >
            <span>⚙</span> Paramètres
          </button>
          <button
            type="button"
            className={`nav-item ${activePage === 'cyber-shield' ? 'active' : ''}`}
            onClick={() => setActivePage('cyber-shield')}
            aria-current={activePage === 'cyber-shield' ? 'page' : undefined}
          >
            <svg
              className="nav-shield-icon"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M12 3 19 6v5.2c0 4.3-2.9 7.8-7 9.8-4.1-2-7-5.5-7-9.8V6l7-3Z"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinejoin="round"
              />
              <path
                d="m9 12 2 2 4-4"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            Cyber Shield
          </button>
        </nav>

        <div className="sidebar-label spaces-label">MES ESPACES</div>

        <nav className="space-list">
          {spaces.map((space) => (
            <button
              key={space.id}
              className={`nav-item ${activePage === space.id ? 'active' : ''}`}
              onClick={() => setActivePage(space.id)}
              title={space.detail}
            >
              <span className="space-icon">{space.icon}</span>
              {space.name}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="status-indicator">
            <span className="status-dot"></span>
            Espace personnel
          </div>

          <div className="profile">
            <div className="profile-avatar">M</div>
            <div>
              <strong>{user.email || 'Mon espace'}</strong>
              <small>Administrateur</small>
            </div>
            <button
              className="profile-more"
              title="Se déconnecter"
              onClick={async () => {
                const { error } = await supabase.auth.signOut()
                if (error) console.error(error.message)
              }}
            >
              ↪
            </button>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb">
            <span>MBAYE AI</span>
            <span className="breadcrumb-separator">/</span>
            <strong>{activePageTitle}</strong>
          </div>

          <div className="topbar-actions">
            <div className="system-status">
              <span className="status-dot"></span>
              Supabase : {connectionStatus}
            </div>
            <button className="icon-button" title="Notifications">♧</button>
            <div className="top-avatar">M</div>
          </div>
        </header>

        {activePage === 'dashboard' && (
          <section className="page-content">
            <div className="welcome-row">
              <div>
                <p className="eyebrow">VOTRE CENTRE DE CONTRÔLE</p>
                <h2>Bienvenue sur <span>MBAYE AI</span></h2>
                <p className="welcome-description">
                  Votre assistant personnel pour organiser vos idées, vos projets et votre quotidien.
                </p>
              </div>
              <div className="date-card">
                <span>ESPACE PERSONNEL</span>
                <strong>Votre journée, mieux organisée.</strong>
              </div>
            </div>

            <div className="hero-card">
              <div className="hero-orb">✦</div>
              <div className="hero-copy">
                <span className="gold-kicker">VOTRE INTELLIGENCE PERSONNELLE</span>
                <h2>Une idée ? Un projet ?<br />Commençons ensemble.</h2>
                <p>
                  MBAYE AI vous accompagne dans vos études, votre travail et vos projets.
                </p>
                <button
                  className="gold-button"
                  onClick={() => setActivePage('assistant')}
                >
                  Parler à mon assistant <span>→</span>
                </button>
              </div>
              <div className="hero-decoration">M</div>
            </div>

            <div className="section-heading">
              <div>
                <p className="eyebrow">VUE D'ENSEMBLE</p>
                <h3>Mon activité</h3>
              </div>
              <span className="section-note">Données de démonstration</span>
            </div>

            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-icon">◈</div>
                <span>Espaces de travail</span>
                <strong>07</strong>
                <small>Vos domaines organisés</small>
              </div>
              <div className="stat-card">
                <div className="stat-icon">✓</div>
                <span>Tâches terminées</span>
                <strong>{completedTasks}</strong>
                <small>Sur {tasks.length} tâches exemples</small>
              </div>
              <div className="stat-card">
                <div className="stat-icon">✧</div>
                <span>Assistant personnel</span>
                <strong>Désactivé</strong>
                <small>Aucun appel IA payant</small>
              </div>
              <div className="stat-card">
                <div className="stat-icon">⌁</div>
                <span>Automatisations</span>
                <strong>02</strong>
                <small>Synthèses planifiées dans ChatGPT</small>
              </div>
            </div>

            <div className="dashboard-grid">
              <div className="panel tasks-panel">
                <div className="panel-heading">
                  <div>
                    <p className="eyebrow">ORGANISATION</p>
                    <h3>Mes tâches</h3>
                  </div>
                  <span className="task-count">{tasks.length} tâches</span>
                </div>

                <div className="task-list">
                  {tasks.map((task) => (
                    <label className="task-item" key={task.id}>
                      <input
                        type="checkbox"
                        checked={task.done}
                        onChange={() => toggleTask(task.id)}
                      />
                      <span className={task.done ? 'task-done' : ''}>
                        <strong>{task.title}</strong>
                        <small>{task.category}</small>
                      </span>
                    </label>
                  ))}
                </div>

                <p className="panel-footnote">
                  Coche une tâche pour modifier son état. Ces exemples sont enregistrés temporairement dans la page.
                </p>
              </div>

              <div className="panel spaces-panel">
                <div className="panel-heading">
                  <div>
                    <p className="eyebrow">VOS DOMAINES</p>
                    <h3>Mes espaces de travail</h3>
                  </div>
                </div>

                <div className="mini-spaces">
                  {spaces.map((space) => (
                    <button
                      className="mini-space"
                      key={space.id}
                      onClick={() => setActivePage(space.id)}
                    >
                      <span>{space.icon}</span>
                      <strong>{space.name}</strong>
                      <span className="mini-arrow">→</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}

        {activePage === 'assistant' && <AssistantPage user={user} />}

        {activePage === 'memories' && <MemoryManager user={user} />}

        {activePage === 'conversations' && (
          <ConversationsPage user={user} />
        )}

        {activePage === 'cyber-shield' && (
          <CyberShieldPage user={user} connectionStatus={connectionStatus} />
        )}

        {activePage === 'workspaces' && (
          <section className="page-content data-page">
            <p className="eyebrow">ORGANISATION PERSONNELLE</p>
            <h2>Mes sept espaces</h2>
            <p className="welcome-description">
              Choisis un espace pour retrouver ses informations et ses notes personnelles.
            </p>
            <div className="workspace-grid">
              {spaces.map((space) => (
                <button
                  type="button"
                  className="workspace-card"
                  key={space.id}
                  onClick={() => setActivePage(space.id)}
                >
                  <span>{space.icon}</span>
                  <strong>{space.name}</strong>
                  <small>{space.detail}</small>
                  <span className="mini-arrow">Ouvrir →</span>
                </button>
              ))}
            </div>
          </section>
        )}

        {activePage === 'settings' && (
          <section className="page-content data-page">
            <p className="eyebrow">COMPTE ET CONFIDENTIALITÉ</p>
            <h2>Paramètres</h2>
            <div className="panel settings-panel">
              <h3>Compte connecté</h3>
              <p>{user.email || 'Compte Supabase'}</p>
              <p className="history-note">
                Les mémoires et les messages sont filtrés dans l’interface par ton identifiant utilisateur. Les politiques RLS côté Supabase doivent être vérifiées séparément.
              </p>
              <h3>Fournisseur IA</h3>
              <p>
                Désactivé temporairement. Aucun appel à OpenAI, Ollama ou à une autre API n’est effectué.
              </p>
            </div>
          </section>
        )}

        {activeSpace && (
          <>
            <section className="page-content workspace-intro">
              <p className="eyebrow">MON ESPACE DE TRAVAIL</p>
              <h2>{activeSpace.icon} {activeSpace.name}</h2>
              <p className="welcome-description">{activeSpace.detail}</p>
              <div className="panel space-detail-panel">
                <h3>Informations de cet espace</h3>
                <p>
                  Ajoute des notes et informations personnelles dans le formulaire ci-dessous. Elles seront enregistrées dans ta mémoire Supabase sous cet espace.
                </p>
              </div>
            </section>
            <MemoryManager user={user} initialCategory={activeSpace.name} />
          </>
        )}

        <footer className="footer">
          <span>© 2026 MBAYE AI</span>
          <span>Votre intelligence. Votre organisation. Votre réussite.</span>
          <span>PREMIUM EDITION</span>
        </footer>
      </main>
    </div>
  )
}

export default App
