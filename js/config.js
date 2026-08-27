// ──────────────────────────────────────────────
//  NagarSeva — Configuration
// ──────────────────────────────────────────────

const CONFIG = {
  // ── n8n Webhook Base ───────────────────────
  // Requests go through our proxy server (server.js) which forwards to n8n.
  // Change to '/webhook-test' if using n8n test mode.
  API_BASE: '/webhook',

  ENDPOINTS: {
    SUBMIT_TEXT:  '/complaint-intake-text',
    SUBMIT_VOICE: '/complaint-intake-voice',
    CHECK_STATUS: '/complaint-status',
  },

  // ── App Branding ───────────────────────────
  APP_NAME: 'NagarSeva',
  APP_TAGLINE: 'Your voice. Your city. Instant action.',

  // ── Demo Stats (hero counters) ─────────────
  HERO_STATS: {
    resolved: 1247,
    satisfaction: 98,
    departments: 5,
    avg_hours: 4.2,
  },

  // ── Issue Types & Icons ────────────────────
  ISSUE_TYPES: {
    electricity:  { icon: '⚡', label: 'Electricity', color: '#f59e0b' },
    water:        { icon: '💧', label: 'Water',       color: '#3b82f6' },
    roads:        { icon: '🛣️', label: 'Roads',       color: '#8b5cf6' },
    sanitation:   { icon: '🗑️', label: 'Sanitation',  color: '#10b981' },
    other:        { icon: '📋', label: 'Other',       color: '#64748b' },
  },

  // ── Priority Colors ───────────────────────
  PRIORITIES: {
    critical: { label: 'Critical', color: '#ef4444', bg: 'rgba(239,68,68,0.15)' },
    high:     { label: 'High',     color: '#f59e0b', bg: 'rgba(245,158,11,0.15)' },
    medium:   { label: 'Medium',   color: '#6366f1', bg: 'rgba(99,102,241,0.15)' },
    low:      { label: 'Low',      color: '#10b981', bg: 'rgba(16,185,129,0.15)' },
  },

  // ── Status Labels ─────────────────────────
  STATUSES: {
    submitted:      { label: 'Submitted',      color: '#6366f1' },
    in_progress:    { label: 'In Progress',    color: '#f59e0b' },
    pending_review: { label: 'Pending Review', color: '#8b5cf6' },
    resolved:       { label: 'Resolved',       color: '#10b981' },
    rejected:       { label: 'Rejected',       color: '#ef4444' },
  },
};

// Helper to build full endpoint URL
function apiUrl(endpointKey) {
  return CONFIG.API_BASE + CONFIG.ENDPOINTS[endpointKey];
}
