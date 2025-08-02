// Simulate workflow execution
function runWorkflow() {
    console.log('Starting workflow execution...');
    // Simulate progress updates
    simulateProgress();
}

function simulateProgress() {
    let progress = 0;
    const progressBar = document.getElementById('progressFill');
    
    const interval = setInterval(() => {
        progress += Math.random() * 10;
        if (progress >= 100) {
            progress = 100;
            clearInterval(interval);
            console.log('Workflow completed!');
        }
        
        if (progressBar) {
            progressBar.style.width = progress + '%';
        }
    }, 500);
}

// Environment variables lock/unlock
let environmentLocked = true;

function toggleEnvironmentLock() {
    const container = document.getElementById('environmentVars');
    const button = document.querySelector('.unlock-btn');
    const icon = button.querySelector('.material-icons');
    
    environmentLocked = !environmentLocked;
    
    if (environmentLocked) {
        container.classList.add('blurred');
        icon.textContent = 'lock';
        button.style.background = 'var(--warning-color)';
    } else {
        container.classList.remove('blurred');
        icon.textContent = 'lock_open';
        button.style.background = 'var(--success-color)';
    }
}

// Variable tabs functionality
function initializeVariableTabs() {
    document.querySelectorAll('.var-tab').forEach(tab => {
        tab.addEventListener('click', function() {
            const targetTab = this.dataset.tab;
            
            // Update active tab
            document.querySelectorAll('.var-tab').forEach(t => t.classList.remove('active'));
            this.classList.add('active');
            
            // Update active panel
            document.querySelectorAll('.var-panel').forEach(p => p.classList.remove('active'));
            document.getElementById(targetTab + '-vars').classList.add('active');
        });
    });
}

// Variables shelf toggle functionality
let variablesShelfExpanded = false;

function toggleVariablesShelf() {
    const panel = document.getElementById('variablesPanel');
    variablesShelfExpanded = !variablesShelfExpanded;
    
    if (variablesShelfExpanded) {
        panel.classList.add('expanded');
    } else {
        panel.classList.remove('expanded');
    }
}

// Reset chat function
function resetChat() {
    const chatMessages = document.getElementById('chatMessages');
    chatMessages.innerHTML = `
        <div class="message assistant">
            <div class="message-content">
                <div class="message-text">I'll help you build and optimize your workflow. Instead of manually editing nodes, let me update your workflow directly for better results.</div>
            </div>
        </div>
    `;
} 