const API_URL = "http://127.0.0.1:8000/api/scan/";

let cache = {}; // simple memory cache for URL scans

chrome.webNavigation.onBeforeNavigate.addListener(async (details) => {
  // Only monitor top-level frame navigation
  if (details.frameId !== 0) return;
  
  const url = details.url;

  // Ignore internal pages and local development servers
  if (
    url.startsWith("chrome://") || 
    url.startsWith("chrome-extension://") || 
    url.includes("127.0.0.1") || 
    url.includes("localhost")
  ) {
    return;
  }

  // Check if Anti-Gravity is enabled (defaults to true)
  const { isEnabled = true } = await chrome.storage.local.get("isEnabled");
  if (!isEnabled) return;

  try {
    // Return cached result if we just scanned it to prevent loop
    if (cache[url] && cache[url] === 'safe') return;

    // Ping the Anti-Gravity Django AI Backend
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ text: url, scan_type: "URL" })
    });

    const result = await response.json();
    console.log(`[Anti-Gravity] Scanned ${url} -> Risk: ${result.risk_score}%`);

    if (result.risk_score > 75) {
      // It's a highly malicious URL. Execute absolute block via redirect.
      cache[url] = 'malicious';
      
      const blockedUrl = chrome.runtime.getURL("blocked.html") + 
        "?target=" + encodeURIComponent(url) +
        "&score=" + result.risk_score +
        "&verdict=" + encodeURIComponent(result.verdict);
        
      chrome.tabs.update(details.tabId, { url: blockedUrl });
    } else {
      cache[url] = 'safe';
    }

  } catch (error) {
    console.error("[Anti-Gravity] Backend Unreachable:", error);
  }
});
