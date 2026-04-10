document.addEventListener('DOMContentLoaded', () => {
    const toggleSwitch = document.getElementById('toggleSwitch');
    const shieldIcon = document.getElementById('shield-icon');
    const statusLabel = document.getElementById('status-label');

    // Load initial state
    chrome.storage.local.get(['isEnabled'], (result) => {
        // Default to true if not set
        const isEnabled = result.isEnabled !== false;
        toggleSwitch.checked = isEnabled;
        updateUI(isEnabled);
    });

    // Handle toggle change
    toggleSwitch.addEventListener('change', () => {
        const isEnabled = toggleSwitch.checked;
        chrome.storage.local.set({ isEnabled: isEnabled }, () => {
            updateUI(isEnabled);
        });
    });

    function updateUI(isEnabled) {
        if (isEnabled) {
            shieldIcon.className = 'status-shield active';
            statusLabel.className = 'status-text';
            statusLabel.innerText = 'PROTECTING';
        } else {
            shieldIcon.className = 'status-shield inactive';
            statusLabel.className = 'status-text inactive';
            statusLabel.innerText = 'DISABLED';
        }
    }
});
