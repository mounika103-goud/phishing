document.addEventListener("DOMContentLoaded", () => {
    const urlParams = new URLSearchParams(window.location.search);
    const targetUrl = urlParams.get('target');
    const score = urlParams.get('score');
    const reason = urlParams.get('reason');
    const verdict = urlParams.get('verdict');
    
    // Set Target URL
    const finalUrl = targetUrl || document.referrer || "Unknown Endpoint";
    const urlEl = document.getElementById('urlText');
    if (urlEl) {
        urlEl.innerText = finalUrl;
    }
    
    // Set Risk Score
    const riskEl = document.getElementById('riskText');
    if (riskEl && score) {
        riskEl.innerText = `${score}%`;
    }
    
    // Set Verdict
    const verdictEl = document.getElementById('verdictText');
    if (verdictEl) {
        if (verdict) {
            verdictEl.innerText = verdict.toUpperCase() + ' DETECTED';
        } else {
            verdictEl.innerText = 'HIGH-CONFIDENCE PHISHING';
        }
    }
    
    // Set Reason
    const reasonEl = document.getElementById('reasonText');
    if (reasonEl) {
        reasonEl.innerText = reason || "The Machine Learning engine identified high-confidence phishing patterns.";
    }
    
    // Handlers
    document.getElementById("closeBtn").addEventListener("click", () => {
        // Because history length can be 1 or 2 when hijacked vs installed, close window acts as strict firewall
        window.close();
    });

    document.getElementById("proceedBtn").addEventListener("click", () => {
        alert("Proceeding is permanently disabled by organizational security policy.");
    });
});
