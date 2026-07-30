// ============================================================
// PhishGuard - popup.js
// Controls what is shown in the popup when user clicks icon
// ============================================================

// Color themes for each prediction type
const THEMES = {
  Phishing:   { bg: '#1A0A0E', border: '#FF2D55', text: '#FF2D55', icon: '🚨', label: 'PHISHING DETECTED' },
  Harmful:    { bg: '#1A1200', border: '#FF9F0A', text: '#FF9F0A', icon: '⚠️', label: 'HARMFUL SITE'       },
  Legitimate: { bg: '#0A1E0A', border: '#00FF88', text: '#00FF88', icon: '✅', label: 'SAFE & LEGITIMATE'  },
  Unknown:    { bg: '#1a1f2e', border: '#555555', text: '#aaaaaa', icon: '❓', label: 'UNKNOWN'             },
};

// Layer names for display
const LAYER_NAMES = {
  layer1_ml:       { name: 'ML Model',    color: '#00D4FF' },
  layer2_keywords: { name: 'Keywords',    color: '#7B5CF5' },
  layer3_whois:    { name: 'WHOIS',       color: '#FF9F0A' },
  layer4_content:  { name: 'Content',     color: '#00FF88' },
  layer5_harmful:  { name: 'Harmful DB',  color: '#FF2D55' },
};

// ============================================================
// MAIN — runs when popup opens
// ============================================================
document.addEventListener('DOMContentLoaded', async () => {

  // ── TEST NOTIFICATION BUTTON HANDLER ─────────────────────
  const testBtn = document.getElementById('test-notification-btn');
  if (testBtn) {
    testBtn.addEventListener('click', () => {
      testBtn.textContent = '⏳ Sending...';
      testBtn.disabled = true;

      // Send message to background script to trigger test notification
      chrome.runtime.sendMessage(
        { action: 'testNotification' },
        (response) => {
          if (chrome.runtime.lastError) {
            console.error('❌ Error sending message:', chrome.runtime.lastError);
            testBtn.textContent = '❌ Failed';
            setTimeout(() => {
              testBtn.textContent = '🧪 Test Notification';
              testBtn.disabled = false;
            }, 2000);
          } else {
            console.log('✅ Response:', response);
            testBtn.textContent = '✅ Sent!';
            setTimeout(() => {
              testBtn.textContent = '🧪 Test Notification';
              testBtn.disabled = false;
            }, 2000);
          }
        }
      );
    });
  }

  // Get current active tab
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab) { showNoResult(); return; }

  // Get scan result from storage
  const key = `scan_${tab.id}`;
  const stored = await chrome.storage.local.get(key);
  const data = stored[key];

  if (!data) {
    showNoResult();
    return;
  }

  if (data.scanning) {
    showScanning();
    // Poll every second until scan completes
    const poll = setInterval(async () => {
      const updated = await chrome.storage.local.get(key);
      const d = updated[key];
      if (d && !d.scanning) {
        clearInterval(poll);
        renderResult(d);
      }
    }, 1000);
    return;
  }

  renderResult(data);
});

// ============================================================
// RENDER RESULT
// ============================================================
function renderResult(data) {
  // Hide loading states
  document.getElementById('scanning-state').style.display = 'none';
  document.getElementById('no-result').style.display = 'none';
  document.getElementById('result-card').style.display = 'block';

  const pred  = data.prediction || 'Unknown';
  const conf  = typeof data.confidence === 'number' ? data.confidence.toFixed(1) + '%' : '--';
  const risk  = data.risk_level || '--';
  const src   = data.source === 'api' ? 'AI (5-Layer)' : 'Local';
  const theme = THEMES[pred] || THEMES.Unknown;

  // Apply theme to verdict card
  const verdictCard = document.getElementById('verdict-card');
  verdictCard.style.background = theme.bg;
  verdictCard.style.borderColor = theme.border;

  // Set verdict content
  document.getElementById('verdict-icon').textContent = theme.icon;
  document.getElementById('verdict-text').textContent = theme.label;
  document.getElementById('verdict-text').style.color = theme.text;
  document.getElementById('verdict-sub').textContent =
    pred === 'Phishing'   ? 'Do not enter any credentials on this site!' :
    pred === 'Harmful'    ? 'This site may contain illegal or malicious content.' :
    pred === 'Legitimate' ? 'This site appears safe to use.' : 'Could not determine site safety.';

  // Stats
  document.getElementById('stat-confidence').textContent = conf;
  document.getElementById('stat-confidence').style.color = theme.text;

  document.getElementById('stat-risk').textContent = risk;
  document.getElementById('stat-risk').style.color =
    risk === 'High' ? '#FF2D55' : risk === 'Medium' ? '#FF9F0A' : '#00FF88';

  document.getElementById('stat-source').textContent = src;
  document.getElementById('stat-source').style.color = '#00D4FF';

  // URL
  const url = data.url || '';
  document.getElementById('url-text').textContent =
    url.length > 55 ? url.substring(0, 55) + '...' : url;

  // Threats
  const threats = data.threat_summary || [];
  if (threats.length > 0) {
    document.getElementById('threats-section').style.display = 'block';
    const list = document.getElementById('threats-list');
    list.innerHTML = threats.slice(0, 4).map(t =>
      `<div class="threat-item">⚡ ${t}</div>`
    ).join('');
  }

  // Layer cards (only if API result)
  if (data.source === 'api') {
    const layers = ['layer1_ml','layer2_keywords','layer3_whois','layer4_content','layer5_harmful'];
    const hasLayers = layers.some(l => data[l] && Object.keys(data[l]).length > 0);

    if (hasLayers) {
      document.getElementById('layers-section').style.display = 'block';
      const grid = document.getElementById('layers-grid');
      grid.innerHTML = layers.map(key => {
        const info = LAYER_NAMES[key];
        const layer = data[key] || {};
        const score = getLayerScore(layer);
        return `
          <div class="layer-card" style="border-color:${info.color}22;">
            <div class="layer-name" style="color:${info.color}">${info.name}</div>
            <div class="layer-score" style="color:${info.color}">${typeof score === 'number' ? score.toFixed(0) : score}</div>
            <div class="layer-label">score</div>
          </div>
        `;
      }).join('');
    }
  }
}

function getLayerScore(layer) {
  if (layer == null) return '--';
  if (typeof layer === 'number') return layer;
  if (typeof layer === 'string' && !isNaN(Number(layer))) return Number(layer);
  if (typeof layer === 'object') {
    const rawScore = layer.score ?? layer.value ?? layer.score_value ?? layer.scoreValue;
    if (typeof rawScore === 'number') return rawScore;
    if (typeof rawScore === 'string' && !isNaN(Number(rawScore))) return Number(rawScore);
  }
  return '--';
}

// ============================================================
// SHOW SCANNING STATE
// ============================================================
function showScanning() {
  document.getElementById('no-result').style.display = 'none';
  document.getElementById('result-card').style.display = 'none';
  document.getElementById('scanning-state').style.display = 'block';
}

// ============================================================
// SHOW NO RESULT STATE
// ============================================================
function showNoResult() {
  document.getElementById('scanning-state').style.display = 'none';
  document.getElementById('result-card').style.display = 'none';
  document.getElementById('no-result').style.display = 'block';
}
