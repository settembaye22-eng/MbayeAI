# MBAYE AI Security Architecture

## Current verified scope

The checked-in application is a React/Vite browser client using Supabase Auth and Supabase client queries. This repository does not contain a server API, Supabase Edge Functions, database migrations, Gmail or Calendar OAuth integrations, security-event ingestion, or an incident log. The Cyber Shield screen reports this absence explicitly; it is not an active monitoring or blocking service.

The UI checks for an authenticated Supabase session and filters memory and conversation queries by the current user's ID. These client-side checks do not prove that database Row Level Security (RLS), Auth rate limits, MFA, session revocation, or server authorization are configured correctly. Verify those controls in the Supabase project before describing them as active.

## Shared permission policy

These are required boundaries for the six modules (dynamic workspaces; personal assistant, tasks and planning; Gmail; Google Calendar; notifications; personal memory). They are policy requirements, not yet a server-enforced permission manager:

- **AUTONOME** — read, analyze, prepare drafts, test, and make non-sensitive local changes.
- **APPROBATION** — send or block email, change calendar events, delete data, publish, or share personal data. Show a preview and require explicit approval before execution.
- **INTERDIT** — expose credentials, bypass protections, or perform explicitly prohibited actions.

Sensitive actions must be authorized and audited on a trusted server boundary. A React-only check is not authorization. Until an approval service and server-side enforcement exist, do not implement or claim those actions as available.

## Incident handling requirements

Use the four incident levels **INFORMATION**, **ATTENTION**, **DANGER**, and **CRITIQUE**. Automatic defensive responses may only be reported after the server action succeeds and produces verifiable evidence. Email/account changes and irreversible operations remain approval-gated. Incident records must avoid storing passwords, OAuth tokens, or unnecessary personal content.

The current application has no connected event source, incident persistence, real-time alert channel, or recovery automation. The Cyber Shield page therefore labels history and detection as unavailable rather than showing an empty “all clear” state.

## Required controls before integrations are enabled

1. **Supabase and application:** inspect and test RLS for every user-data table; enforce ownership and authorization in server-side functions for sensitive operations; configure Supabase Auth protections, rate limits, MFA, and session revocation in the project; review login and recovery flows.
2. **Secrets and deployment:** browser-exposed `VITE_*` values are public. Use only the Supabase publishable/anon key in the browser, never a service-role or private key. Store server credentials only in the trusted server's secret manager. Configure security headers at the actual hosting layer and verify them on the deployed response.
3. **Gmail:** use Google OAuth with read-only Gmail scopes first. Analyze messages without executing attachments or following links. Do not block, modify, or delete mail without explicit approval and a successful audited server action.
4. **Calendar:** use read-only access for inspection and conflict detection. Require explicit approval for event creation, modification, or cancellation, then record the verified result.
5. **Approvals and audit:** preview the intended change, bind approval to the authenticated user and exact operation, reject expired or replayed approvals, record outcome/error on the server, and provide recovery steps where rollback is possible.
6. **Testing and response:** test authorization failures, ownership boundaries, abusive login attempts, input handling, and incident escalation against the actual server configuration. Document test evidence and residual limitations before marking a control active.

No Supabase schema or hosted project settings are changed by this repository update.
