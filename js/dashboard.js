// ══════════════════════════════════════════════════════════
//  NagarSeva — Operations Dashboard Logic
// ══════════════════════════════════════════════════════════

// ── 1. Demo Complaints Data ────────────────────────────
const DEMO_COMPLAINTS = [
  {
    id: 'CMP-784512',
    summary: 'Frequent power outages in Koramangala 4th Block affecting residential area since last week',
    issue_type: 'electricity',
    location: 'Koramangala 4th Block',
    department: 'BESCOM — Electricity Division',
    priority: 'critical',
    status: 'in_progress',
    phone: '+91 XXXXX-XX456',
    created_at: _daysAgo(0, 2),   // 2 hours ago
    duplicate_count: 4,
  },
  {
    id: 'CMP-784498',
    summary: 'Major pothole on Outer Ring Road near Marathahalli bridge causing accidents',
    issue_type: 'roads',
    location: 'Marathahalli, Outer Ring Road',
    department: 'BBMP — Roads & Infrastructure',
    priority: 'critical',
    status: 'submitted',
    phone: '+91 XXXXX-XX823',
    created_at: _daysAgo(0, 5),   // 5 hours ago
    duplicate_count: 3,
  },
  {
    id: 'CMP-784465',
    summary: 'Water supply disrupted for the past 3 days in Jayanagar 9th Block',
    issue_type: 'water',
    location: 'Jayanagar 9th Block',
    department: 'BWSSB — Water Supply',
    priority: 'high',
    status: 'in_progress',
    phone: '+91 XXXXX-XX112',
    created_at: _daysAgo(0, 8),
    duplicate_count: 5,
  },
  {
    id: 'CMP-784430',
    summary: 'Overflowing garbage bin at Indiranagar bus stop not cleared for 5 days',
    issue_type: 'sanitation',
    location: 'Indiranagar, 100 Feet Road',
    department: 'BBMP — Solid Waste Management',
    priority: 'high',
    status: 'pending_review',
    phone: '+91 XXXXX-XX789',
    created_at: _daysAgo(1, 3),
    duplicate_count: 2,
  },
  {
    id: 'CMP-784401',
    summary: 'Street light malfunction on entire stretch of MG Road near Brigade Road junction',
    issue_type: 'electricity',
    location: 'MG Road',
    department: 'BESCOM — Street Lighting',
    priority: 'high',
    status: 'in_progress',
    phone: '+91 XXXXX-XX345',
    created_at: _daysAgo(1, 6),
    duplicate_count: 1,
  },
  {
    id: 'CMP-784389',
    summary: 'Sewage overflow near Hebbal Lake entrance contaminating surrounding areas',
    issue_type: 'sanitation',
    location: 'Hebbal',
    department: 'BWSSB — Sewerage Division',
    priority: 'critical',
    status: 'in_progress',
    phone: '+91 XXXXX-XX901',
    created_at: _daysAgo(1, 10),
    duplicate_count: 3,
  },
  {
    id: 'CMP-784350',
    summary: 'Road cave-in near Silk Board junction blocking one lane of traffic',
    issue_type: 'roads',
    location: 'Silk Board Junction',
    department: 'BBMP — Roads & Infrastructure',
    priority: 'critical',
    status: 'pending_review',
    phone: '+91 XXXXX-XX234',
    created_at: _daysAgo(2, 1),
    duplicate_count: 2,
  },
  {
    id: 'CMP-784322',
    summary: 'Low water pressure in JP Nagar 2nd Phase making daily usage extremely difficult',
    issue_type: 'water',
    location: 'JP Nagar 2nd Phase',
    department: 'BWSSB — Water Supply',
    priority: 'medium',
    status: 'submitted',
    phone: '+91 XXXXX-XX567',
    created_at: _daysAgo(2, 4),
    duplicate_count: 0,
  },
  {
    id: 'CMP-784290',
    summary: 'Transformer buzzing loudly and sparking intermittently in Whitefield residential layout',
    issue_type: 'electricity',
    location: 'Whitefield',
    department: 'BESCOM — Electricity Division',
    priority: 'high',
    status: 'in_progress',
    phone: '+91 XXXXX-XX678',
    created_at: _daysAgo(2, 12),
    duplicate_count: 1,
  },
  {
    id: 'CMP-784256',
    summary: 'Unauthorized construction debris dumped on footpath near Banashankari Temple',
    issue_type: 'other',
    location: 'Banashankari',
    department: 'BBMP — Encroachment Cell',
    priority: 'medium',
    status: 'submitted',
    phone: '+91 XXXXX-XX890',
    created_at: _daysAgo(3, 2),
    duplicate_count: 0,
  },
  {
    id: 'CMP-784210',
    summary: 'Broken water pipeline leaking on main road in HSR Layout Sector 2',
    issue_type: 'water',
    location: 'HSR Layout Sector 2',
    department: 'BWSSB — Water Supply',
    priority: 'high',
    status: 'resolved',
    phone: '+91 XXXXX-XX123',
    created_at: _daysAgo(3, 8),
    duplicate_count: 2,
  },
  {
    id: 'CMP-784178',
    summary: 'Unattended open drain cover on Hosur Road near Electronic City flyover',
    issue_type: 'roads',
    location: 'Hosur Road, Electronic City',
    department: 'BBMP — Storm Water Drains',
    priority: 'medium',
    status: 'resolved',
    phone: '+91 XXXXX-XX456',
    created_at: _daysAgo(4, 5),
    duplicate_count: 0,
  },
  {
    id: 'CMP-784145',
    summary: 'Garbage collection missed for the entire week in Rajajinagar 2nd Block',
    issue_type: 'sanitation',
    location: 'Rajajinagar 2nd Block',
    department: 'BBMP — Solid Waste Management',
    priority: 'medium',
    status: 'resolved',
    phone: '+91 XXXXX-XX321',
    created_at: _daysAgo(4, 10),
    duplicate_count: 1,
  },
  {
    id: 'CMP-784098',
    summary: 'Illegal parking of commercial vehicles obstructing residential lane in Malleshwaram',
    issue_type: 'other',
    location: 'Malleshwaram',
    department: 'Traffic Police — West Division',
    priority: 'low',
    status: 'resolved',
    phone: '+91 XXXXX-XX654',
    created_at: _daysAgo(5, 3),
    duplicate_count: 0,
  },
  {
    id: 'CMP-784065',
    summary: 'Voltage fluctuations damaging appliances in Yelahanka New Town residential complex',
    issue_type: 'electricity',
    location: 'Yelahanka New Town',
    department: 'BESCOM — Electricity Division',
    priority: 'medium',
    status: 'resolved',
    phone: '+91 XXXXX-XX987',
    created_at: _daysAgo(5, 14),
    duplicate_count: 0,
  },
  {
    id: 'CMP-784030',
    summary: 'Contaminated water supply with foul odour reported in BTM Layout 1st Stage',
    issue_type: 'water',
    location: 'BTM Layout 1st Stage',
    department: 'BWSSB — Water Quality',
    priority: 'high',
    status: 'resolved',
    phone: '+91 XXXXX-XX741',
    created_at: _daysAgo(6, 2),
    duplicate_count: 3,
  },
  {
    id: 'CMP-783998',
    summary: 'Speed breaker too high on residential road in Vijayanagar causing vehicle damage',
    issue_type: 'roads',
    location: 'Vijayanagar',
    department: 'BBMP — Roads & Infrastructure',
    priority: 'low',
    status: 'resolved',
    phone: '+91 XXXXX-XX258',
    created_at: _daysAgo(6, 9),
    duplicate_count: 0,
  },
  {
    id: 'CMP-783970',
    summary: 'Stray animal menace near Ulsoor Lake park entrance posing risk to morning walkers',
    issue_type: 'other',
    location: 'Ulsoor Lake',
    department: 'BBMP — Animal Husbandry',
    priority: 'low',
    status: 'submitted',
    phone: '+91 XXXXX-XX369',
    created_at: _daysAgo(6, 16),
    duplicate_count: 0,
  },
];

/** Helper: create an ISO date string N days and H hours ago */
function _daysAgo(days, hours) {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(d.getHours() - (hours || 0));
  return d.toISOString();
}


// ── 2. Render Complaints Feed ──────────────────────────

function renderComplaints(filteredList) {
  const feed = document.getElementById('complaints-feed');
  const countEl = document.getElementById('feed-count');

  if (!filteredList.length) {
    feed.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">🔍</div>
        <div class="empty-state-text">No complaints match the current filters</div>
      </div>`;
    countEl.textContent = 'Showing 0 of ' + DEMO_COMPLAINTS.length + ' complaints';
    return;
  }

  countEl.textContent = `Showing ${filteredList.length} of ${DEMO_COMPLAINTS.length} complaints`;

  feed.innerHTML = filteredList.map((c, i) => {
    const issueConf = CONFIG.ISSUE_TYPES[c.issue_type] || CONFIG.ISSUE_TYPES.other;
    const prioConf  = CONFIG.PRIORITIES[c.priority];
    const statConf  = CONFIG.STATUSES[c.status];
    const statusCSS = c.status.replace(/_/g, '-');   // in_progress → in-progress

    const dupHTML = c.duplicate_count > 0
      ? `<span class="meta-item" style="color: var(--warning);">🔁 ${c.duplicate_count} duplicates</span>`
      : '';

    return `
      <div class="complaint-card reveal" style="animation-delay: ${i * 60}ms">
        <div class="complaint-card-header">
          <span class="complaint-card-id">${c.id}</span>
          <span class="badge badge-${c.priority}">${prioConf.label}</span>
        </div>
        <div class="complaint-card-title">${c.summary}</div>
        <div class="complaint-card-meta">
          <span class="meta-item">${issueConf.icon} ${issueConf.label}</span>
          <span class="meta-item">📍 ${c.location}</span>
          <span class="meta-item">🕐 ${relativeTime(c.created_at)}</span>
        </div>
        <div class="complaint-card-footer">
          <span class="badge badge-${statusCSS}"><span class="badge-dot"></span>${statConf.label}</span>
          <div style="display:flex; align-items:center; gap: var(--space-sm); font-size:0.8rem; color:var(--text-muted);">
            ${dupHTML}
            <span>${c.department}</span>
          </div>
        </div>
      </div>`;
  }).join('');

  // Trigger scroll-reveal for new cards
  observeReveals();
}


// ── 3. Filter System ───────────────────────────────────

let activeTypeFilter = 'all';

function applyFilters() {
  const priorityVal = document.getElementById('filter-priority').value;
  const statusVal   = document.getElementById('filter-status').value;

  const filtered = DEMO_COMPLAINTS.filter(c => {
    if (activeTypeFilter !== 'all' && c.issue_type !== activeTypeFilter) return false;
    if (priorityVal !== 'all' && c.priority !== priorityVal) return false;
    if (statusVal !== 'all' && c.status !== statusVal) return false;
    return true;
  });

  renderComplaints(filtered);
}

// Type chips — only one active at a time
document.querySelectorAll('.filter-chip').forEach(chip => {
  chip.addEventListener('click', () => {
    document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
    chip.classList.add('active');
    activeTypeFilter = chip.dataset.type;
    applyFilters();
  });
});

// Dropdowns
document.getElementById('filter-priority').addEventListener('change', applyFilters);
document.getElementById('filter-status').addEventListener('change', applyFilters);


// ── 4. Animated Stat Counters ──────────────────────────

function animateCounters() {
  const counters = document.querySelectorAll('.stat-value[data-target]');
  const duration = 1500; // ms

  counters.forEach(counter => {
    const target = parseInt(counter.dataset.target, 10);
    const start  = performance.now();

    function step(now) {
      const elapsed  = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // easeOutExpo: 1 - 2^(-10p)
      const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      counter.textContent = Math.round(eased * target);
      if (progress < 1) requestAnimationFrame(step);
    }

    requestAnimationFrame(step);
  });
}


// ── 5. Donut Chart (CSS conic-gradient) ────────────────

function renderDonutChart() {
  const counts = {};
  DEMO_COMPLAINTS.forEach(c => {
    counts[c.issue_type] = (counts[c.issue_type] || 0) + 1;
  });

  const total = DEMO_COMPLAINTS.length;
  const donut  = document.getElementById('donut-chart');
  const legend = document.getElementById('donut-legend');
  const totalEl = document.getElementById('donut-total');

  totalEl.textContent = total;

  // Build conic-gradient stops
  let gradientParts = [];
  let cumPercent = 0;
  const segments = [];

  const typeKeys = Object.keys(CONFIG.ISSUE_TYPES);
  typeKeys.forEach(key => {
    const count = counts[key] || 0;
    const pct   = (count / total) * 100;
    const conf  = CONFIG.ISSUE_TYPES[key];
    gradientParts.push(`${conf.color} ${cumPercent}% ${cumPercent + pct}%`);
    segments.push({ key, count, pct, conf });
    cumPercent += pct;
  });

  donut.style.background = `conic-gradient(${gradientParts.join(', ')})`;

  // Legend
  legend.innerHTML = segments.map(s => `
    <div class="legend-item">
      <span class="legend-dot" style="background: ${s.conf.color};"></span>
      ${s.conf.icon} ${s.conf.label} <strong style="margin-left:2px;">${s.count}</strong>
    </div>
  `).join('');
}


// ── 6. Bar Chart ───────────────────────────────────────

function renderBarChart() {
  const counts = {};
  DEMO_COMPLAINTS.forEach(c => {
    counts[c.priority] = (counts[c.priority] || 0) + 1;
  });

  const total = DEMO_COMPLAINTS.length;
  const chart = document.getElementById('bar-chart');

  const prioKeys = Object.keys(CONFIG.PRIORITIES);

  chart.innerHTML = prioKeys.map(key => {
    const count = counts[key] || 0;
    const pct   = Math.round((count / total) * 100);
    const conf  = CONFIG.PRIORITIES[key];
    return `
      <div class="bar-row">
        <span class="bar-label">${conf.label}</span>
        <div class="bar-track">
          <div class="bar-fill" data-width="${pct}" style="width: 0; background: ${conf.color};">
            <span class="bar-value">${count}</span>
          </div>
        </div>
      </div>`;
  }).join('');

  // Animate bars in after render
  requestAnimationFrame(() => {
    setTimeout(() => {
      chart.querySelectorAll('.bar-fill').forEach(bar => {
        bar.style.width = bar.dataset.width + '%';
      });
    }, 100);
  });
}


// ── 7. Relative Time Helper ────────────────────────────

function relativeTime(isoDateStr) {
  const now  = Date.now();
  const then = new Date(isoDateStr).getTime();
  const diff = now - then;

  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours   = Math.floor(minutes / 60);
  const days    = Math.floor(hours / 24);

  if (seconds < 60)   return 'just now';
  if (minutes < 60)   return `${minutes}m ago`;
  if (hours < 24)     return `${hours}h ago`;
  if (days === 1)     return 'yesterday';
  return `${days} days ago`;
}


// ── 8. Scroll Reveal (IntersectionObserver) ────────────

function observeReveals() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.reveal:not(.visible)').forEach(el => observer.observe(el));
}


// ── Boot ───────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {
  // Render everything
  applyFilters();       // renders the complaint feed
  renderDonutChart();
  renderBarChart();
  animateCounters();
  observeReveals();
});
