// ============================================================
// PhishGuard - content.js
// Injected into every webpage — shows warning banner on page
// ============================================================

// Listen for messages from background.js
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'SHOW_WARNING') {
    showWarningBanner(message.data);
  }
  if (message.type === 'REMOVE_WARNING') {
    removeWarningBanner();
  }
});

// ============================================================
// Show a warning banner at top of page
// ============================================================
function showWarningBanner(data) {
  // Don't show if already shown
  if (document.getElementById('phishguard-banner')) return;

  const pred = data.prediction || 'Unknown';
  if (pred === 'Legitimate') return; // Don't show for safe sites

  // Choose color based on prediction
  const isPhishing = pred === 'Phishing';
  const bgColor = isPhishing ? '#FF2D55' : '#FF9F0A';
  const icon = isPhishing ? 'PHISHING DETECTED' : 'HARMFUL SITE';
  const msg = isPhishing
    ? 'This website may be trying to steal your login credentials or personal data.'
    : 'This website may contain piracy or malware content.';

  // Create banner element
  const banner = document.createElement('div');
  banner.id = 'phishguard-banner';
  banner.style.cssText = `
    position: fixed !important;
    top: 0 !important;
    left: 0 !important;
    right: 0 !important;
    z-index: 2147483647 !important;
    background: ${bgColor} !important;
    color: white !important;
    font-family: Arial, sans-serif !important;
    font-size: 14px !important;
    padding: 10px 16px !important;
    display: flex !important;
    align-items: center !important;
    justify-content: space-between !important;
    box-shadow: 0 2px 8px rgba(0,0,0,0.4) !important;
  `;

  banner.innerHTML = `
    <div style="display:flex;align-items:center;gap:10px;">
      <span style="font-size:20px;">⚠️</span>
      <div>
        <strong style="font-size:15px;">PhishGuard: ${icon}</strong>
        <div style="font-size:12px;opacity:0.9;margin-top:2px;">${msg}</div>
      </div>
    </div>
    <button id="phishguard-close" style="
      background:rgba(255,255,255,0.3);
      border:none;
      color:white;
      padding:6px 12px;
      border-radius:6px;
      cursor:pointer;
      font-size:12px;
      font-weight:bold;
    ">✕ Dismiss</button>
  `;

  // Insert at top of page
  document.body.insertBefore(banner, document.body.firstChild);

  // Push page content down
  document.body.style.paddingTop = '50px';

  // Close button
  document.getElementById('phishguard-close').addEventListener('click', () => {
    removeWarningBanner();
  });

  // Auto-dismiss after 10 seconds
  setTimeout(() => removeWarningBanner(), 10000);
}

// ============================================================
// Remove warning banner
// ============================================================
function removeWarningBanner() {
  const banner = document.getElementById('phishguard-banner');
  if (banner) {
    banner.remove();
    document.body.style.paddingTop = '';
  }
}
