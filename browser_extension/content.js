const API_URL = "http://127.0.0.1:8000/api/scan/";
// Anti-Gravity Content Script

let cache = {};

// Throttle configuration
const MIN_LENGTH = 30; // only scan sentences or long phrases
const MAX_SCANS_PER_PAGE = 20; // don't overwhelm the API
let scanCount = 0;

async function scanTextElement(element) {
    if (scanCount >= MAX_SCANS_PER_PAGE) return;
    
    // Clean text
    const text = element.innerText || element.textContent;
    if (!text || text.length < MIN_LENGTH) return;
    
    // Hash or simply use text as cache key (shortened)
    const cacheKey = text.substring(0, 100);
    
    // Wait momentarily if we need to let other things run, though async is fine
    if (cache[cacheKey] === 'processing' || cache[cacheKey] === 'done') return;
    cache[cacheKey] = 'processing';
    scanCount++;

    try {
        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ text: text, scan_type: "TEXT" }) // TEXT type uses same NLP model for short text
        });

        const result = await response.json();
        
        if (result.risk_score > 75) {
            // Apply visual quarantine
            element.classList.add('antigravity-blurred');
            element.title = "Blocked by Anti-Gravity AI: High Confidence Scam/Phishing Content";
            
            // If it's a global body scan that failed, redirect instantly
            if (element.tagName && element.tagName.toLowerCase() === 'body') {
                const blockUrl = chrome.runtime.getURL("block_page.html");
                window.location.href = `${blockUrl}?score=${result.risk_score}&reason=High Risk Phishing Content Detected`;
                return;
            }
            
            // Inject Warning Badge next to the element or append inside
            const badge = document.createElement('span');
            badge.className = 'antigravity-badge';
            badge.innerText = `Threat Blocked (${result.risk_score}%)`;
            badge.title = result.findings ? Object.keys(result.findings).join(", ") : "";
            
            // Insert badge right after the element if possible
            if (element.parentNode) {
                element.parentNode.insertBefore(badge, element.nextSibling);
            }
        }
        cache[cacheKey] = 'done';
    } catch (error) {
        console.warn("[Anti-Gravity Content Script] Backend unavailable.", error);
        cache[cacheKey] = 'done'; // prevent retry loop
    }
}

// Function to find actionable text nodes on load
function scrubPage() {
    // Broaden target to include standard divs which Gmail and WhatsApp Web heavily use
    const targets = document.querySelectorAll('p, h1, h2, h3, li, blockquote, div[dir="auto"], span[dir="auto"], div.ii.gt, div[data-message-id], td, div');

    // Also do a full PAGE scan in the background based on the entire body
    scanTextElement(document.body);
    
    targets.forEach(el => {
        // We ensure it has enough text, and doesn't have too many child elements (meaning it's not a root container)
        if (el.children.length < 5 && el.innerText && el.innerText.trim().length > MIN_LENGTH) {
            // Further optimization: skip if the parent was already scanned
            if(!el.classList.contains('phishguard-blurred')){
                scanTextElement(el);
            }
        }
    });
}

// Run initially
setTimeout(() => {
    chrome.storage.local.get("isEnabled", (data) => {
        if (data.isEnabled !== false) {
            console.log("[Anti-Gravity] Sweeping DOM for threats...");
            scrubPage();
        }
    });
}, 2000); // 2 second delay to let SPAs (like WhatsApp web/Gmail) load content
