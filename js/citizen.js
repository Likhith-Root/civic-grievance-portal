// ──────────────────────────────────────────────
//  NagarSeva — Citizen Portal JS
//  Depends on: config.js (loaded before this)
// ──────────────────────────────────────────────

(function () {
  'use strict';

  // ── State ──────────────────────────────────────
  let latitude = null;
  let longitude = null;
  let mediaRecorder = null;
  let audioChunks = [];
  let isRecording = false;
  let timerInterval = null;
  let recordingSeconds = 0;
  let selectedPhoto = null;

  // ══════════════════════════════════════════════
  //  1. DOM Ready + Scroll Reveal + Counters
  // ══════════════════════════════════════════════

  document.addEventListener('DOMContentLoaded', () => {
    initScrollReveal();
    initHeroCounters();
    initSmoothScroll();
    initTabs();
    initComplaintForm();
    initVoiceRecording();
    initPhotoUpload();
    initGeolocation();
    initTracking();
    initCharCounter();
  });

  // ── Scroll Reveal ──────────────────────────────
  function initScrollReveal() {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
    );

    document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));
  }

  // ── Animated Hero Counters ─────────────────────
  function initHeroCounters() {
    const counters = document.querySelectorAll('[data-count]');
    if (!counters.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );

    counters.forEach((el) => observer.observe(el));
  }

  function animateCounter(el) {
    const target = parseInt(el.getAttribute('data-count'), 10);
    const duration = 2000;
    const startTime = performance.now();

    function step(now) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(eased * target);
      el.textContent = current.toLocaleString();
      if (progress < 1) {
        requestAnimationFrame(step);
      }
    }

    requestAnimationFrame(step);
  }

  // ── Smooth Scroll for Anchor Links ─────────────
  function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener('click', (e) => {
        e.preventDefault();
        const targetId = anchor.getAttribute('href');
        const targetEl = document.querySelector(targetId);
        if (targetEl) {
          targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });
  }

  // ══════════════════════════════════════════════
  //  2. Tab Switching
  // ══════════════════════════════════════════════

  function initTabs() {
    const tabs = document.querySelectorAll('#form-tabs .tab');
    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        // Remove active from all tabs
        tabs.forEach((t) => t.classList.remove('active'));
        tab.classList.add('active');

        // Show/hide content
        const target = tab.getAttribute('data-tab');
        document.querySelectorAll('.tab-content').forEach((panel) => {
          panel.classList.remove('active');
          panel.style.display = 'none';
        });
        const activePanel = document.getElementById('tab-content-' + target);
        if (activePanel) {
          activePanel.style.display = 'block';
          activePanel.classList.add('active');
        }
      });
    });

    // Initialize: make sure only the active tab is visible
    document.querySelectorAll('.tab-content').forEach((panel) => {
      if (!panel.classList.contains('active')) {
        panel.style.display = 'none';
      }
    });
  }

  // ══════════════════════════════════════════════
  //  3. Complaint Form Submission
  // ══════════════════════════════════════════════

  function initComplaintForm() {
    const form = document.getElementById('complaint-form');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      const text = document.getElementById('complaint-text').value.trim();
      const phone = document.getElementById('complaint-phone').value.trim();

      // Validate
      if (!text) {
        showToast('error', 'Missing Details', 'Please describe the issue before submitting.');
        return;
      }
      if (!phone) {
        showToast('error', 'Phone Required', 'Please provide a phone number for updates.');
        return;
      }

      const submitBtn = document.getElementById('submit-btn');
      setButtonLoading(submitBtn, true);

      try {
        let requestOptions = {};

        if (selectedPhoto) {
          const formData = new FormData();
          formData.append('text', text);
          formData.append('phone', phone);
          if (latitude) formData.append('latitude', latitude);
          if (longitude) formData.append('longitude', longitude);
          const locationVal = document.getElementById('complaint-location').value.trim();
          if (locationVal) formData.append('location', locationVal);
          formData.append('photo', selectedPhoto);

          requestOptions = {
            method: 'POST',
            body: formData,
          };
        } else {
          const body = {
            text: text,
            phone: phone,
            latitude: latitude,
            longitude: longitude,
            location: document.getElementById('complaint-location').value.trim() || undefined,
          };
          requestOptions = {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
          };
        }

        const res = await fetch(apiUrl('SUBMIT_TEXT'), requestOptions);

        // Parse response — workflow may return JSON or plain text
        const contentType = res.headers.get('content-type') || '';
        let data;
        if (contentType.includes('application/json')) {
          data = await res.json();
        } else {
          // Final citizen update comes as plain text
          const txt = await res.text();
          data = { status: 'success', message: txt };
        }

        const resultDiv = document.getElementById('submit-result');
        const status = (data.status || 'success').toLowerCase();
        const message = data.message || data.text || 'Your complaint has been registered.';
        const complaintId = data.complaint_id || data.complaintId || data.id || null;

        // Handle all workflow response types
        if (status === 'rejected') {
          resultDiv.innerHTML = `
            <div class="result-box error" style="margin-top: var(--space-lg);">
              <div class="result-icon">🚫</div>
              <div class="result-title">Could Not Process</div>
              <div class="result-desc">${escapeHtml(message)}</div>
            </div>`;
          showToast('error', 'Not Accepted', message);

        } else if (status === 'out_of_scope') {
          resultDiv.innerHTML = `
            <div class="result-box error" style="margin-top: var(--space-lg); border-color: rgba(245,158,11,0.3); background: var(--warning-bg);">
              <div class="result-icon">📋</div>
              <div class="result-title">Outside Our Scope</div>
              <div class="result-desc">${escapeHtml(message)}</div>
            </div>`;
          showToast('info', 'Out of Scope', message);

        } else if (status === 'pending_review') {
          resultDiv.innerHTML = `
            <div class="result-box" style="margin-top: var(--space-lg); border: 1px solid rgba(99,102,241,0.3); background: rgba(99,102,241,0.08); border-radius: var(--radius-lg); padding: var(--space-xl); text-align: center; animation: scale-in 0.4s var(--transition-spring);">
              <div class="result-icon">🔍</div>
              <div class="result-title">Under Review</div>
              <div class="result-desc">${escapeHtml(message)}</div>
            </div>`;
          showToast('info', 'Under Review', 'Your complaint is being reviewed before routing.');

        } else if (status === 'duplicate_merged') {
          resultDiv.innerHTML = `
            <div class="result-box" style="margin-top: var(--space-lg); border: 1px solid rgba(245,158,11,0.3); background: var(--warning-bg); border-radius: var(--radius-lg); padding: var(--space-xl); text-align: center; animation: scale-in 0.4s var(--transition-spring);">
              <div class="result-icon">🔁</div>
              <div class="result-title">Duplicate Merged</div>
              <div class="result-desc">${escapeHtml(message)}</div>
            </div>`;
          showToast('info', 'Already Reported', message);

        } else {
          // Success — complaint registered
          resultDiv.innerHTML = `
            <div class="result-box success" style="margin-top: var(--space-lg);">
              <div class="result-icon">✅</div>
              <div class="result-title">Complaint Registered!</div>
              <div class="result-desc">${escapeHtml(message)}</div>
              ${complaintId ? `<div class="result-complaint-id">${escapeHtml(complaintId)}</div>` : ''}
            </div>`;
          showToast('success', 'Success!', 'Your complaint has been submitted.');
        }

        // Reset form on any accepted response
        if (status !== 'rejected') {
          form.reset();
          document.getElementById('char-counter').textContent = '0 / 1000';
          clearPhoto();
          latitude = null;
          longitude = null;
          document.getElementById('location-status').textContent = '';
        }
      } catch (err) {
        console.error('Submit error:', err);
        const resultDiv = document.getElementById('submit-result');
        resultDiv.innerHTML = `
          <div class="result-box error" style="margin-top: var(--space-lg);">
            <div class="result-icon">⚠️</div>
            <div class="result-title">Connection Error</div>
            <div class="result-desc">Could not reach the server. Make sure n8n is running on port 5678 and the workflow is active.</div>
          </div>`;
        showToast('error', 'Submission Failed', 'Could not connect to the complaint system.');
      } finally {
        setButtonLoading(submitBtn, false);
      }
    });
  }

  // ══════════════════════════════════════════════
  //  4. Voice Recording
  // ══════════════════════════════════════════════

  function initVoiceRecording() {
    const recordBtn = document.getElementById('record-btn');
    if (!recordBtn) return;

    recordBtn.addEventListener('click', async () => {
      if (isRecording) {
        stopRecording();
      } else {
        await startRecording();
      }
    });
  }

  async function startRecording() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorder = new MediaRecorder(stream);
      audioChunks = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunks.push(e.data);
      };

      mediaRecorder.onstop = async () => {
        // Stop all tracks
        stream.getTracks().forEach((track) => track.stop());

        const audioBlob = new Blob(audioChunks, { type: 'audio/webm' });
        await submitVoice(audioBlob);
      };

      mediaRecorder.start();
      isRecording = true;

      // UI updates
      const recordBtn = document.getElementById('record-btn');
      recordBtn.classList.add('active');
      document.getElementById('voice-status').textContent = 'Recording... Tap to stop';
      generateWaveformBars();
      startTimer();
    } catch (err) {
      console.error('Microphone error:', err);
      showToast('error', 'Microphone Access Denied', 'Please allow microphone access to record voice complaints.');
    }
  }

  function stopRecording() {
    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
      mediaRecorder.stop();
    }
    isRecording = false;

    // UI updates
    const recordBtn = document.getElementById('record-btn');
    recordBtn.classList.remove('active');
    document.getElementById('voice-status').textContent = 'Processing...';
    stopTimer();
    clearWaveform();
  }

  async function submitVoice(blob) {
    const phone = document.getElementById('voice-phone').value.trim();
    const location = document.getElementById('voice-location').value.trim();
    const formData = new FormData();
    formData.append('audio', blob, 'recording.webm');
    if (phone) formData.append('phone', phone);
    if (location) formData.append('location', location);
    if (latitude) formData.append('latitude', latitude);
    if (longitude) formData.append('longitude', longitude);

    try {
      const res = await fetch(apiUrl('SUBMIT_VOICE'), {
        method: 'POST',
        body: formData,
      });

      // Parse response — may be JSON or plain text
      const contentType = res.headers.get('content-type') || '';
      let data;
      if (contentType.includes('application/json')) {
        data = await res.json();
      } else {
        const txt = await res.text();
        data = { status: 'success', message: txt };
      }

      const status = (data.status || 'success').toLowerCase();
      const message = data.message || data.text || 'Your voice complaint has been registered.';
      const complaintId = data.complaint_id || data.complaintId || data.id || null;

      const resultDiv = document.getElementById('voice-result');

      if (status === 'rejected' || status === 'out_of_scope') {
        resultDiv.innerHTML = `
          <div class="result-box error" style="margin-top: var(--space-lg);">
            <div class="result-icon">🚫</div>
            <div class="result-title">${status === 'out_of_scope' ? 'Outside Our Scope' : 'Could Not Process'}</div>
            <div class="result-desc">${escapeHtml(message)}</div>
          </div>`;
        showToast('error', 'Not Accepted', message);
      } else {
        resultDiv.innerHTML = `
          <div class="result-box success" style="margin-top: var(--space-lg);">
            <div class="result-icon">✅</div>
            <div class="result-title">Voice Complaint ${status === 'pending_review' ? 'Under Review' : 'Registered'}!</div>
            <div class="result-desc">${escapeHtml(message)}</div>
            ${complaintId ? `<div class="result-complaint-id">${escapeHtml(complaintId)}</div>` : ''}
          </div>`;
        showToast('success', 'Success!', 'Your voice complaint has been submitted.');
      }

      document.getElementById('voice-status').textContent = 'Tap to start recording';
      document.getElementById('voice-timer').textContent = '00:00';
    } catch (err) {
      console.error('Voice submit error:', err);
      document.getElementById('voice-status').textContent = 'Tap to start recording';
      document.getElementById('voice-timer').textContent = '00:00';
      document.getElementById('voice-result').innerHTML = `
        <div class="result-box error" style="margin-top: var(--space-lg);">
          <div class="result-icon">⚠️</div>
          <div class="result-title">Connection Error</div>
          <div class="result-desc">Could not reach the server. Make sure n8n is running and the workflow is active.</div>
        </div>`;
      showToast('error', 'Submission Failed', 'Could not connect to the complaint system.');
    }
  }

  // ── Waveform Bars ──────────────────────────────
  function generateWaveformBars() {
    const waveform = document.getElementById('waveform');
    waveform.innerHTML = '';
    waveform.classList.add('active');
    for (let i = 0; i < 30; i++) {
      const bar = document.createElement('div');
      bar.className = 'waveform-bar';
      const randomHeight = Math.floor(Math.random() * 28) + 8;
      bar.style.setProperty('--bar-height', randomHeight + 'px');
      bar.style.animationDelay = (Math.random() * 0.6).toFixed(2) + 's';
      waveform.appendChild(bar);
    }
  }

  function clearWaveform() {
    const waveform = document.getElementById('waveform');
    waveform.classList.remove('active');
    waveform.innerHTML = '';
  }

  // ── Voice Timer ────────────────────────────────
  function startTimer() {
    recordingSeconds = 0;
    updateTimerDisplay();
    timerInterval = setInterval(() => {
      recordingSeconds++;
      updateTimerDisplay();
    }, 1000);
  }

  function stopTimer() {
    clearInterval(timerInterval);
    timerInterval = null;
  }

  function updateTimerDisplay() {
    const mins = String(Math.floor(recordingSeconds / 60)).padStart(2, '0');
    const secs = String(recordingSeconds % 60).padStart(2, '0');
    document.getElementById('voice-timer').textContent = mins + ':' + secs;
  }

  // ══════════════════════════════════════════════
  //  5. Photo Upload
  // ══════════════════════════════════════════════

  function initPhotoUpload() {
    const uploadZone = document.getElementById('file-upload-zone');
    const fileInput = document.getElementById('photo-input');
    const removeBtn = document.getElementById('remove-photo');

    if (!uploadZone || !fileInput) return;

    // Click to open file picker
    uploadZone.addEventListener('click', () => fileInput.click());

    // File selected
    fileInput.addEventListener('change', () => {
      if (fileInput.files && fileInput.files[0]) {
        handlePhotoSelected(fileInput.files[0]);
      }
    });

    // Drag and drop
    uploadZone.addEventListener('dragover', (e) => {
      e.preventDefault();
      uploadZone.classList.add('drag-over');
    });

    uploadZone.addEventListener('dragleave', () => {
      uploadZone.classList.remove('drag-over');
    });

    uploadZone.addEventListener('drop', (e) => {
      e.preventDefault();
      uploadZone.classList.remove('drag-over');
      const files = e.dataTransfer.files;
      if (files && files[0] && files[0].type.startsWith('image/')) {
        handlePhotoSelected(files[0]);
      }
    });

    // Remove photo
    if (removeBtn) {
      removeBtn.addEventListener('click', clearPhoto);
    }
  }

  function handlePhotoSelected(file) {
    selectedPhoto = file;
    const reader = new FileReader();
    reader.onload = (e) => {
      document.getElementById('preview-img').src = e.target.result;
      document.getElementById('image-preview').style.display = 'inline-block';
      document.getElementById('file-upload-zone').style.display = 'none';
    };
    reader.readAsDataURL(file);
  }

  function clearPhoto() {
    selectedPhoto = null;
    document.getElementById('photo-input').value = '';
    document.getElementById('preview-img').src = '';
    document.getElementById('image-preview').style.display = 'none';
    document.getElementById('file-upload-zone').style.display = '';
  }

  // ══════════════════════════════════════════════
  //  6. Geolocation
  // ══════════════════════════════════════════════

  function initGeolocation() {
    // Text tab location button
    const detectBtn = document.getElementById('detect-location');
    if (detectBtn) {
      detectBtn.addEventListener('click', () => {
        detectGPS('location-status');
      });
    }

    // Voice tab location button
    const detectBtnVoice = document.getElementById('detect-location-voice');
    if (detectBtnVoice) {
      detectBtnVoice.addEventListener('click', () => {
        detectGPS('location-status-voice');
      });
    }
  }

  function detectGPS(statusElId) {
    const statusEl = document.getElementById(statusElId);
    if (!statusEl) return;

    statusEl.textContent = '⏳ Detecting location...';
    statusEl.classList.remove('error');

    if (!navigator.geolocation) {
      statusEl.textContent = '❌ Geolocation is not supported by your browser.';
      statusEl.classList.add('error');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        latitude = position.coords.latitude;
        longitude = position.coords.longitude;
        statusEl.textContent = '📍 Location detected (' + latitude.toFixed(4) + ', ' + longitude.toFixed(4) + ')';
        statusEl.classList.remove('error');
      },
      (error) => {
        let msg = 'Could not detect location.';
        switch (error.code) {
          case error.PERMISSION_DENIED:
            msg = 'Location permission denied. Please enable GPS.';
            break;
          case error.POSITION_UNAVAILABLE:
            msg = 'Location information unavailable.';
            break;
          case error.TIMEOUT:
            msg = 'Location request timed out.';
            break;
        }
        statusEl.textContent = '❌ ' + msg;
        statusEl.classList.add('error');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  // ══════════════════════════════════════════════
  //  7. Track Complaint
  // ══════════════════════════════════════════════

  function initTracking() {
    const trackBtn = document.getElementById('track-btn');
    const trackInput = document.getElementById('track-input');

    if (trackBtn) {
      trackBtn.addEventListener('click', () => trackComplaint());
    }

    if (trackInput) {
      trackInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          trackComplaint();
        }
      });
    }
  }

  async function trackComplaint() {
    const input = document.getElementById('track-input');
    const resultDiv = document.getElementById('track-result');
    const trackBtn = document.getElementById('track-btn');
    const complaintId = input.value.trim();

    if (!complaintId) {
      showToast('error', 'Missing ID', 'Please enter a complaint ID to track.');
      return;
    }

    setButtonLoading(trackBtn, true);
    resultDiv.innerHTML = '';
    resultDiv.style.display = 'none';

    try {
      const res = await fetch(apiUrl('CHECK_STATUS') + '?id=' + encodeURIComponent(complaintId));

      const contentType = res.headers.get('content-type') || '';
      let data;
      if (contentType.includes('application/json')) {
        data = await res.json();
      } else {
        const txt = await res.text();
        data = { status: 'not_found', message: txt };
      }

      // The workflow returns {status: 'not_found'} or {complaint_id, status, department, priority}
      if (data.status === 'not_found' || res.status === 404) {
        resultDiv.style.display = 'block';
        resultDiv.innerHTML = `
          <div class="result-box error" style="margin-top: var(--space-md);">
            <div class="result-icon">🔍</div>
            <div class="result-title">Not Found</div>
            <div class="result-desc">${escapeHtml(data.message || 'No complaint found with ID <strong>' + complaintId + '</strong>. Please check and try again.')}</div>
          </div>`;
        return;
      }

      renderTrackResult(data);
    } catch (err) {
      console.error('Track error:', err);
      resultDiv.style.display = 'block';
      resultDiv.innerHTML = `
        <div class="result-box error" style="margin-top: var(--space-md);">
          <div class="result-icon">⚠️</div>
          <div class="result-title">Connection Error</div>
          <div class="result-desc">Could not reach the server. Make sure n8n is running on port 5678 and the workflow is active.</div>
        </div>`;
    } finally {
      setButtonLoading(trackBtn, false);
    }
  }

  function renderTrackResult(data) {
    const resultDiv = document.getElementById('track-result');
    const id = data.complaintId || data.complaint_id || data.id || 'N/A';
    const status = data.status || 'submitted';
    const department = data.department || data.dept || 'Unassigned';
    const priority = data.priority || 'medium';
    const description = data.description || data.text || '';
    const createdAt = data.created_at || data.createdAt || '';

    // Status & Priority styling from CONFIG
    const statusCfg = CONFIG.STATUSES[status] || { label: status, color: '#6366f1' };
    const priorityCfg = CONFIG.PRIORITIES[priority] || { label: priority, color: '#6366f1', bg: 'rgba(99,102,241,0.15)' };
    const statusClass = 'badge-' + status.replace(/_/g, '-');
    const priorityClass = 'badge-' + priority;

    // Build timeline
    const timelineSteps = buildTimeline(status);

    resultDiv.style.display = 'block';
    resultDiv.innerHTML = `
      <div class="track-card-result" style="
        background: rgba(15, 23, 42, 0.4);
        border: 1px solid var(--border);
        border-radius: var(--radius-lg);
        padding: var(--space-xl);
        margin-top: var(--space-lg);
        animation: fade-in 0.4s ease;
      ">
        <!-- Header -->
        <div class="result-header">
          <span class="result-id">${escapeHtml(id)}</span>
          <span class="badge ${statusClass}">${escapeHtml(statusCfg.label)}</span>
        </div>

        <!-- Meta Grid -->
        <div class="result-grid">
          <div class="result-item">
            <div class="result-item-label">Department</div>
            <div class="result-item-value">${escapeHtml(department)}</div>
          </div>
          <div class="result-item">
            <div class="result-item-label">Priority</div>
            <div class="result-item-value">
              <span class="badge ${priorityClass}">${escapeHtml(priorityCfg.label)}</span>
            </div>
          </div>
          ${description ? `
          <div class="result-item" style="grid-column: 1 / -1;">
            <div class="result-item-label">Description</div>
            <div class="result-item-value" style="font-weight: 400; color: var(--text-secondary);">${escapeHtml(description)}</div>
          </div>` : ''}
          ${createdAt ? `
          <div class="result-item">
            <div class="result-item-label">Filed On</div>
            <div class="result-item-value">${escapeHtml(formatDate(createdAt))}</div>
          </div>` : ''}
        </div>

        <!-- Timeline -->
        <div style="margin-top: var(--space-lg);">
          <div class="result-item-label" style="margin-bottom: var(--space-md);">Status Timeline</div>
          <div class="status-timeline">
            ${timelineSteps}
          </div>
        </div>
      </div>
    `;
  }

  function buildTimeline(currentStatus) {
    const statusOrder = ['submitted', 'in_progress', 'pending_review', 'resolved'];
    const currentIdx = statusOrder.indexOf(currentStatus);

    // Handle rejected separately
    if (currentStatus === 'rejected') {
      return `
        <div class="timeline-step completed">
          <div class="timeline-dot"></div>
          <div class="timeline-step-title">Submitted</div>
        </div>
        <div class="timeline-step active">
          <div class="timeline-dot" style="background: var(--danger); border-color: var(--danger); box-shadow: 0 0 0 4px rgba(239,68,68,0.25);"></div>
          <div class="timeline-step-title" style="color: var(--danger);">Rejected</div>
        </div>
      `;
    }

    return statusOrder
      .map((s, i) => {
        const cfg = CONFIG.STATUSES[s] || { label: s };
        let stepClass = '';
        let titleStyle = '';

        if (i < currentIdx) {
          stepClass = 'completed';
        } else if (i === currentIdx) {
          stepClass = 'active';
        } else {
          titleStyle = 'color: var(--text-muted);';
        }

        return `
          <div class="timeline-step ${stepClass}">
            <div class="timeline-dot"></div>
            <div class="timeline-step-title" style="${titleStyle}">${escapeHtml(cfg.label)}</div>
          </div>
        `;
      })
      .join('');
  }

  // ══════════════════════════════════════════════
  //  8. Toast System
  // ══════════════════════════════════════════════

  function showToast(type, title, message) {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const icons = { success: '✅', error: '❌', info: 'ℹ️' };
    const toast = document.createElement('div');
    toast.className = 'toast toast-' + type;
    toast.innerHTML = `
      <span class="toast-icon">${icons[type] || 'ℹ️'}</span>
      <div class="toast-body">
        <div class="toast-title">${escapeHtml(title)}</div>
        <div class="toast-message">${escapeHtml(message)}</div>
      </div>
      <button class="toast-close" title="Dismiss">&times;</button>
    `;

    // Close button
    toast.querySelector('.toast-close').addEventListener('click', () => dismissToast(toast));

    container.appendChild(toast);

    // Auto-dismiss after 5 seconds
    setTimeout(() => dismissToast(toast), 5000);
  }

  function dismissToast(toast) {
    if (!toast || toast.classList.contains('toast-exit')) return;
    toast.classList.add('toast-exit');
    toast.addEventListener('animationend', () => toast.remove());
  }

  // ══════════════════════════════════════════════
  //  9. Char Counter
  // ══════════════════════════════════════════════

  function initCharCounter() {
    const textarea = document.getElementById('complaint-text');
    const counter = document.getElementById('char-counter');
    if (!textarea || !counter) return;

    textarea.addEventListener('input', () => {
      const len = textarea.value.length;
      counter.textContent = len + ' / 1000';

      // Warn when close to limit
      if (len >= 900) {
        counter.style.color = 'var(--danger)';
      } else if (len >= 700) {
        counter.style.color = 'var(--warning)';
      } else {
        counter.style.color = '';
      }
    });
  }

  // ══════════════════════════════════════════════
  //  Utility Functions
  // ══════════════════════════════════════════════

  function setButtonLoading(btn, loading) {
    if (!btn) return;
    if (loading) {
      btn.classList.add('btn-loading');
      const loader = btn.querySelector('.btn-loader');
      const text = btn.querySelector('.btn-text');
      if (loader) loader.style.display = 'inline-block';
      if (text) text.style.display = 'none';
    } else {
      btn.classList.remove('btn-loading');
      const loader = btn.querySelector('.btn-loader');
      const text = btn.querySelector('.btn-text');
      if (loader) loader.style.display = 'none';
      if (text) text.style.display = '';
    }
  }

  function escapeHtml(str) {
    if (!str) return '';
    const div = document.createElement('div');
    div.textContent = String(str);
    return div.innerHTML;
  }

  function formatDate(dateStr) {
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return dateStr;
    }
  }

  // Make showToast available globally for external use
  window.showToast = showToast;
})();
