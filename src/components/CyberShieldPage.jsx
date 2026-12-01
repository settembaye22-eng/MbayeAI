const incidentLevels = [
  { name: 'INFORMATION', tone: 'information', detail: 'Événement à consigner' },
  { name: 'ATTENTION', tone: 'attention', detail: 'Vérification recommandée' },
  { name: 'DANGER', tone: 'danger', detail: 'Action de protection requise' },
  { name: 'CRITIQUE', tone: 'critical', detail: 'Réponse immédiate requise' },
]

function ControlRow({ label, status, detail, tone = 'unknown' }) {
  return (
    <div className="security-control">
      <div>
        <strong>{label}</strong>
        <p>{detail}</p>
      </div>
      <span className={`security-status security-status-${tone}`}>{status}</span>
    </div>
  )
}

export default function CyberShieldPage({ user, connectionStatus }) {
  const hasSession = Boolean(user?.id) && connectionStatus === 'Connecté'

  return (
    <section className="page-content cyber-shield-page">
      <div className="cyber-heading">
        <div>
          <p className="eyebrow">MBAYE AI · PROTECTION</p>
          <h2>Cyber Shield</h2>
          <p className="welcome-description">
            État des protections et limites actuellement vérifiables dans cette application.
          </p>
        </div>
        <div className="security-posture" role="status">
          <span className="security-posture-mark" aria-hidden="true" />
          <div>
            <strong>Évaluation incomplète</strong>
            <span>La protection serveur n’est pas vérifiée</span>
          </div>
        </div>
      </div>

      <div className="security-disclaimer" role="note">
        <strong>Ce tableau n’est pas un pare-feu.</strong>
        <span>
          Le dépôt contient l’interface React et un client Supabase, mais aucun serveur,
          aucune fonction Edge, ni source d’événements de sécurité. Il ne peut donc pas
          confirmer les règles RLS, limiter les tentatives côté serveur ou détecter des
          menaces en temps réel.
        </span>
      </div>

      <div className="security-columns">
        <section className="panel security-panel" aria-labelledby="security-controls-title">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">ÉTAT OBSERVABLE</p>
              <h3 id="security-controls-title">Contrôles de sécurité</h3>
            </div>
            <span className="task-count">Vérification locale</span>
          </div>

          <div className="security-controls">
            <ControlRow
              label="Session Supabase"
              status={hasSession ? 'Session détectée' : 'Non confirmée'}
              detail="État de session déclaré au navigateur par Supabase Auth ; les autres sessions ne sont pas visibles ici."
            />
            <ControlRow
              label="Sessions et appareils"
              status="Non vérifiables"
              detail="L’application ne présente pas d’inventaire des sessions ni d’alertes de connexion."
            />
            <ControlRow
              label="RLS et autorisations serveur"
              status="Non vérifiées"
              detail="Des filtres utilisateur existent dans l’interface ; les politiques de la base ne sont pas auditées ici."
            />
            <ControlRow
              label="Limitation des connexions"
              status="Non vérifiable"
              detail="Le réglage anti-abus de Supabase Auth dépend du projet hébergé et n’est pas visible dans ce dépôt."
            />
            <ControlRow
              label="Gmail et Google Calendar"
              status="Non connectés"
              detail="Aucun flux OAuth, jeton ou connecteur Gmail/Calendar n’est implémenté."
            />
            <ControlRow
              label="Journal d’audit et alertes"
              status="Indisponibles"
              detail="Aucun journal d’incidents ni canal d’alerte n’est configuré dans l’application."
            />
          </div>
        </section>

        <section className="panel security-panel" aria-labelledby="security-incidents-title">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">INCIDENTS</p>
              <h3 id="security-incidents-title">Historique des menaces</h3>
            </div>
          </div>
          <p className="security-empty">
            Aucun historique n’est disponible : aucune source de détection ni aucun stockage
            d’incidents n’est relié à cette page. Cela ne signifie pas qu’aucune menace n’existe.
          </p>
          <p className="security-subheading">Niveaux de gravité prévus</p>
          <ul className="incident-levels">
            {incidentLevels.map((level) => (
              <li key={level.name}>
                <span className={`incident-badge incident-${level.tone}`}>{level.name}</span>
                <span>{level.detail}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="security-columns">
        <section className="panel security-panel" aria-labelledby="security-permissions-title">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">RÈGLES COMMUNES AUX SIX MODULES</p>
              <h3 id="security-permissions-title">Niveaux d’autorisation requis</h3>
            </div>
          </div>
          <p className="security-requirement-note">
            Ces règles décrivent l’architecture demandée ; elles ne sont pas encore appliquées
            par un contrôle serveur dans ce dépôt.
          </p>
          <div className="permission-list">
            <div>
              <strong>Autonome</strong>
              <p>Lecture, analyse, brouillons, tests et changements locaux non sensibles.</p>
            </div>
            <div>
              <strong>Approbation</strong>
              <p>Envoi ou blocage d’emails, changements de calendrier, suppressions et partage de données.</p>
            </div>
            <div>
              <strong>Interdit</strong>
              <p>Exposition de secrets, contournement des protections et action explicitement interdite.</p>
            </div>
          </div>
        </section>

        <section className="panel security-panel" aria-labelledby="security-recovery-title">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">RÉCUPÉRATION</p>
              <h3 id="security-recovery-title">En cas de compte compromis</h3>
            </div>
          </div>
          <ol className="recovery-steps">
            <li>Depuis le tableau de bord Supabase, révoque les sessions concernées et vérifie les journaux disponibles.</li>
            <li>Change le mot de passe du compte concerné et active l’authentification multifacteur si elle est proposée.</li>
            <li>Si une clé privée a été exposée, révoque-la et renouvelle-la côté fournisseur ; ne la place jamais dans une variable <code>VITE_*</code>.</li>
            <li>Avant toute reconnexion, fais vérifier les politiques RLS et les accès côté serveur.</li>
          </ol>
          <p className="security-requirement-note">
            Aucun blocage, révocation ou signalement n’est exécuté depuis cette page.
          </p>
        </section>
      </div>
    </section>
  )
}
