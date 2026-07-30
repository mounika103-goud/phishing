document.addEventListener("DOMContentLoaded", () => {
    const urlParams = new URLSearchParams(window.location.search);
    const target = urlParams.get('target');
    const score = urlParams.get('score');
    const verdict = urlParams.get('verdict');

    if (target) {
        document.getElementById('target-url').innerText = target;
        document.getElementById('proceed-anyway').href = target;
    }
    
    if (score) {
        document.getElementById('risk-score').innerText = score + '%';
    }
    
    if (verdict) {
        document.getElementById('verdict').innerText = verdict;
    }

    // Assign click listener securely due to CSP Extension policies
    const closeBtn = document.getElementById('close-btn');
    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            // Check if we are in a single-tab popup vs organic navigation
            if (window.history.length > 1) {
                window.history.back();
            } else {
                window.close();
            }
            
            // Fallback for Chrome
            window.close();
        });
    }
    
    const proceedBtn = document.getElementById('proceed-anyway');
    if (proceedBtn) {
        proceedBtn.addEventListener('click', (e) => {
            // Optional: Prevent default if you actually want to block bypass
            // e.preventDefault();
            // alert('Bypass not recommended!');
        });
    }
});
