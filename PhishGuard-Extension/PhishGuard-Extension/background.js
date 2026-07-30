// ============================================================
// PhishGuard - background.js (Service Worker)
// Runs silently in background and scans every URL the user visits
// ============================================================

console.log('✅ PhishGuard Service Worker initialized');

// Your PhishGuard ML API endpoint
const PHISHGUARD_API = 'https://phishing-detection-api-vlox.onrender.com/check-url';

// ── Suspicious keyword list (LOCAL detection - instant) ──────
const SUSPICIOUS_KEYWORDS = [
  'login', 'verify', 'secure', 'update', 'bank', 'account',
  'password', 'confirm', 'suspended', 'urgent', 'free', 'win',
  'prize', 'click', 'paypal', 'hdfc', 'sbi', 'amazon', 'apple',
  'microsoft', 'google-security', 'credential', 'signin', 'alert'
];

// ── Suspicious TLDs (top-level domains used by phishers) ─────
const SUSPICIOUS_TLDS = ['.tk', '.ml', '.ga', '.cf', '.xyz', '.pw', '.top', '.ru'];

// ── Known phishing domains blacklist ─────────────────────────
const BLACKLIST = [
  'secure-login-paypal.tk',
  'hdfc-bank-login.xyz',
  'amazon-security-alert.tk',
  'free-crack-software.xyz',
  'verify-account-now.ml',
];

// ── Trusted domains (never flag these) ───────────────────────
const WHITELIST = [
  'google.com', 'youtube.com', 'facebook.com', 'instagram.com',
  'twitter.com', 'github.com', 'microsoft.com', 'apple.com',
  'amazon.com', 'flipkart.com', 'amazon.in', 'linkedin.com',
  'stackoverflow.com', 'wikipedia.org', 'reddit.com',
  'hdfc bank.com', 'sbi.co.in', 'icicibank.com', 'paytm.com',
  'netflix.com', 'spotify.com', 'whatsapp.com', 'zoom.us'
];

// ============================================================
// LOCAL DETECTION FUNCTION (runs instantly — no API needed)
// ============================================================
function localDetection(url) {
  try {
    const urlObj = new URL(url);
    const hostname = urlObj.hostname.toLowerCase();
    const fullUrl = url.toLowerCase();
    let score = 0;
    const threats = [];

    // 1. Check whitelist — immediately safe
    for (const trusted of WHITELIST) {
      if (hostname === trusted || hostname.endsWith('.' + trusted)) {
        return { safe: true, score: 0, threats: [], source: 'whitelist' };
      }
    }

    // 2. Check blacklist — immediately dangerous
    for (const bad of BLACKLIST) {
      if (hostname.includes(bad)) {
        return {
          safe: false, score: 100,
          threats: ['Known phishing domain detected'],
          source: 'blacklist'
        };
      }
    }

    // 3. IP address in URL (very suspicious)
    const ipPattern = /^(\d{1,3}\.){3}\d{1,3}$/;
    if (ipPattern.test(hostname)) {
      score += 40;
      threats.push('IP address used instead of domain name');
    }

    // 4. Suspicious TLD check
    for (const tld of SUSPICIOUS_TLDS) {
      if (hostname.endsWith(tld)) {
        score += 30;
        threats.push(`Suspicious TLD: ${tld}`);
        break;
      }
    }

    // 5. Suspicious keywords in URL
    let keywordCount = 0;
    for (const keyword of SUSPICIOUS_KEYWORDS) {
      if (fullUrl.includes(keyword)) {
        keywordCount++;
        if (keywordCount <= 2) {
          threats.push(`Suspicious keyword: "${keyword}"`);
        }
        score += 15;
      }
    }

    // 6. URL too long (> 75 chars)
    if (url.length > 75) {
      score += 10;
      threats.push('Unusually long URL');
    }

    // 7. @ symbol in URL
    if (url.includes('@')) {
      score += 25;
      threats.push('@ symbol found in URL');
    }

    // 8. Multiple subdomains (e.g. login.paypal.com.evil.tk)
    const dots = hostname.split('.').length - 1;
    if (dots > 3) {
      score += 20;
      threats.push('Excessive subdomains detected');
    }

    // 9. Hyphen in domain (e.g. paypal-secure.com)
    if (hostname.split('.')[0].includes('-')) {
      score += 15;
      threats.push('Hyphen in domain name');
    }

    // 10. Numbers in domain (e.g. paypa1.com)
    if (/\d/.test(hostname.split('.')[0])) {
      score += 10;
      threats.push('Numbers found in domain name');
    }

    const safe = score < 40;
    return { safe, score: Math.min(score, 100), threats, source: 'local' };

  } catch (e) {
    return { safe: true, score: 0, threats: [], source: 'error' };
  }
}

// ============================================================
// CALL PHISHGUARD ML API (deep 5-layer analysis)
// ============================================================
async function callPhishGuardAPI(url) {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000); // 15s timeout

    const response = await fetch(PHISHGUARD_API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url }),
      signal: controller.signal
    });

    clearTimeout(timeout);
    const data = await response.json();
    return data;

  } catch (err) {
    // API not reachable — return null (fall back to local)
    return null;
  }
}

// ============================================================
// SHOW CHROME NOTIFICATION (with proper error handling)
// ============================================================
function showNotification(tabId, type, url, threats) {
  const shortUrl = url.length > 55 ? url.substring(0, 55) + '...' : url;
  
  let notificationId, notificationOptions = {};

  if (type === 'phishing') {
    notificationId = `phish_${tabId}_${Date.now()}`;
    notificationOptions = {
      type: 'basic',
      iconUrl: 'icons/icon48.png',
      title: '⚠️ PHISHING DETECTED — PhishGuard',
      message: `This site may steal your credentials!\n${shortUrl}`,
      priority: 2,
      requireInteraction: true,
      buttons: [
        { title: 'Go Back (Recommended)' },
        { title: 'View Details' }
      ]
    };
  } else if (type === 'harmful') {
    notificationId = `harm_${tabId}_${Date.now()}`;
    notificationOptions = {
      type: 'basic',
      iconUrl: 'icons/icon48.png',
      title: '⚠️ HARMFUL SITE — PhishGuard',
      message: `This site may contain piracy or malware!\n${shortUrl}`,
      priority: 1,
      requireInteraction: false,
      buttons: [
        { title: 'Go Back' },
        { title: 'Ignore' }
      ]
    };
  } else if (type === 'suspicious') {
    notificationId = `susp_${tabId}_${Date.now()}`;
    notificationOptions = {
      type: 'basic',
      iconUrl: 'icons/icon48.png',
      title: 'Suspicious Site — PhishGuard',
      message: `This site has suspicious patterns. Be careful!\n${shortUrl}`,
      priority: 0
    };
  } else if (type === 'test') {
    notificationId = `test_${Date.now()}`;
    notificationOptions = {
      type: 'basic',
      iconUrl: 'icons/icon48.png',
      title: '✅ PhishGuard Test Notification',
      message: 'This is a test notification to verify PhishGuard is working correctly!',
      priority: 1,
      requireInteraction: false
    };
  }

  if (!notificationId) return;

  // Create notification with error handling
  chrome.notifications.create(notificationId, notificationOptions, (id) => {
    // Handle errors using chrome.runtime.lastError
    if (chrome.runtime.lastError) {
      console.error('❌ Notification Error:', chrome.runtime.lastError.message);
      return;
    }
    console.log('✅ Notification created successfully:', id);
  });
}

function normalizeLayerData(layer) {
  if (layer == null) return {};
  if (typeof layer === 'number') return { score: layer };
  if (typeof layer === 'string' && !isNaN(Number(layer))) return { score: Number(layer) };
  if (typeof layer === 'object') {
    if (layer.score != null) {
      const score = typeof layer.score === 'string' ? Number(layer.score) : layer.score;
      return { ...layer, score: typeof score === 'number' && !Number.isNaN(score) ? score : layer.score };
    }
  }
  return layer;
}

// ============================================================
// NOTIFICATION BUTTON CLICK HANDLER
// ============================================================
chrome.notifications.onButtonClicked.addListener((notifId, btnIndex) => {
  if (btnIndex === 0) {
    // "Go Back" — find the tab and go back
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]) chrome.tabs.goBack(tabs[0].id);
    });
    chrome.notifications.clear(notifId);
  } else if (btnIndex === 1) {
    // "View Details" — open PhishGuard website
    chrome.tabs.create({ url: 'https://threat-sense-zen.lovable.app' });
    chrome.notifications.clear(notifId);
  }
});

// ============================================================
// MESSAGE LISTENER — Handle requests from popup/content scripts
// ============================================================
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'testNotification') {
    // Test notification requested from popup
    console.log('🧪 Test notification requested from popup');
    showNotification(0, 'test', 'https://example.com', []);
    sendResponse({ success: true, message: 'Test notification sent!' });
  }
  return true; // Keep message channel open for async responses
});

// ============================================================
// MAIN LISTENER — Runs on every tab URL change
// ============================================================
chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {

  // Only run when page fully loaded
  if (changeInfo.status !== 'complete') return;

  // Skip non-web URLs
  if (!tab.url) return;
  if (tab.url.startsWith('chrome://')) return;
  if (tab.url.startsWith('chrome-extension://')) return;
  if (tab.url.startsWith('about:')) return;
  if (!tab.url.startsWith('http')) return;

  const url = tab.url;

  // ── STEP 1: Show scanning badge immediately ───────────────
  chrome.action.setBadgeText({ tabId, text: '...' });
  chrome.action.setBadgeBackgroundColor({ tabId, color: '#888888' });

  // ── STEP 2: Run local detection INSTANTLY ─────────────────
  const localResult = localDetection(url);

  // Save local result immediately so popup shows something
  chrome.storage.local.set({
    [`scan_${tabId}`]: {
      url,
      prediction: localResult.safe ? 'Legitimate' : 'Phishing',
      confidence: localResult.score,
      risk_level: localResult.score >= 70 ? 'High' : localResult.score >= 40 ? 'Medium' : 'Low',
      threat_summary: localResult.threats,
      source: 'local',
      scanning: true // still scanning with API
    }
  });

  // Show initial badge from local result
  if (!localResult.safe) {
    chrome.action.setBadgeText({ tabId, text: 'RISK' });
    chrome.action.setBadgeBackgroundColor({ tabId, color: '#FF2D55' });

    // Notify immediately if local detection is very confident
    if (localResult.score >= 70) {
      showNotification(tabId, 'phishing', url, localResult.threats);
    }
  }

  // ── STEP 3: Call PhishGuard ML API (deep analysis) ────────
  const apiResult = await callPhishGuardAPI(url);

  if (apiResult) {
    // API responded — use ML result (more accurate)
    const pred = apiResult.prediction || 'Legitimate';
    const conf = apiResult.confidence || 0;
    const risk = apiResult.risk_level || 'Low';
    const threats = apiResult.threat_summary || [];

    // Set badge based on ML result
    let badgeText = 'SAFE';
    let badgeColor = '#00FF88';

    if (pred === 'Phishing') {
      badgeText = 'RISK';
      badgeColor = '#FF2D55';
      if (risk === 'High') showNotification(tabId, 'phishing', url, threats);

    } else if (pred === 'Harmful') {
      badgeText = 'HARM';
      badgeColor = '#FF9F0A';
      showNotification(tabId, 'harmful', url, threats);

    } else {
      badgeText = 'SAFE';
      badgeColor = '#00FF88';
    }

    chrome.action.setBadgeText({ tabId, text: badgeText });
    chrome.action.setBadgeBackgroundColor({ tabId, color: badgeColor });

    // Save full API result for popup
    chrome.storage.local.set({
      [`scan_${tabId}`]: {
        url,
        prediction: pred,
        confidence: conf,
        risk_level: risk,
        threat_summary: threats,
        layer1_ml: normalizeLayerData(apiResult.layer1_ml),
        layer2_keywords: normalizeLayerData(apiResult.layer2_keywords),
        layer3_whois: normalizeLayerData(apiResult.layer3_whois),
        layer4_content: normalizeLayerData(apiResult.layer4_content),
        layer5_harmful: normalizeLayerData(apiResult.layer5_harmful),
        source: 'api',
        scanning: false
      }
    });

  } else {
    // API not available — finalize with local result
    const finalBadge = localResult.safe ? 'SAFE' : 'RISK';
    const finalColor = localResult.safe ? '#00FF88' : '#FF2D55';

    chrome.action.setBadgeText({ tabId, text: finalBadge });
    chrome.action.setBadgeBackgroundColor({ tabId, color: finalColor });

    // Update storage with final local result
    chrome.storage.local.set({
      [`scan_${tabId}`]: {
        url,
        prediction: localResult.safe ? 'Legitimate' : 'Phishing',
        confidence: localResult.score,
        risk_level: localResult.score >= 70 ? 'High' : 'Low',
        threat_summary: localResult.threats,
        source: 'local (API offline)',
        scanning: false
      }
    });
  }

  // ── STEP 4: Clean up old storage (keep only last 20 tabs) ─
  chrome.storage.local.get(null, (items) => {
    const keys = Object.keys(items).filter(k => k.startsWith('scan_'));
    if (keys.length > 20) {
      const toDelete = keys.slice(0, keys.length - 20);
      chrome.storage.local.remove(toDelete);
    }
  });
});

// ============================================================
// HANDLE TAB CLOSE — clean up storage
// ============================================================
chrome.tabs.onRemoved.addListener((tabId) => {
  chrome.storage.local.remove(`scan_${tabId}`);
});
