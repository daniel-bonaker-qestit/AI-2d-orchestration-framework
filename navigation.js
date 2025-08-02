// Canvas Control Panel Navigation functionality
function initializeNavigation() {
    // Initialize dropdown interactions for new node category buttons
    initializeNodeCategoryDropdowns();
    initializeNodeCreation();
    initializeFloatingVariablesMenu(); // New floating menu
    initializeProjectActions();
}

// Node category dropdown behavior
function initializeNodeCategoryDropdowns() {
    // Add event listeners for each node category dropdown
    const categoryDropdowns = ['sourcesDropdown', 'aiToolsDropdown', 'operationsDropdown', 'outputsDropdown'];
    
    categoryDropdowns.forEach(dropdownId => {
        const dropdown = document.getElementById(dropdownId);
        if (dropdown) {
            // Handle dropdown item clicks for node creation
            dropdown.addEventListener('click', function(e) {
                const dropdownItem = e.target.closest('.dropdown-item');
                if (dropdownItem) {
                    const nodeType = dropdownItem.dataset.type;
                    if (nodeType) {
                        createNodeFromDropdown(nodeType);
                    }
                }
            });
        }
    });
}

// Initialize project actions (save, share, run, settings)
function initializeProjectActions() {
    const projectActions = document.querySelectorAll('.project-action-btn');
    projectActions.forEach(button => {
        button.addEventListener('click', function() {
            const icon = this.querySelector('.material-icons').textContent;
            const action = this.querySelector('span:last-child').textContent;
            
            console.log(`Project action: ${action}`);
            
            // Handle different project actions
            switch(icon) {
                case 'save':
                    handleSaveWorkflow();
                    break;
                case 'share':
                    handleShareWorkflow();
                    break;
                case 'play_arrow':
                    handleRunWorkflow();
                    break;
                case 'settings':
                    handleSettingsWorkflow();
                    break;
            }
        });
    });
}

// Create node from dropdown selection
function createNodeFromDropdown(nodeType) {
    console.log(`Creating node of type: ${nodeType}`);
    
    // Find center of canvas for placement
    const canvas = document.getElementById('canvas');
    const canvasRect = canvas.getBoundingClientRect();
    
    // Place at center of visible canvas area
    const x = (canvasRect.width / 2 - canvasTransform.x) / canvasTransform.scale;
    const y = (canvasRect.height / 2 - canvasTransform.y) / canvasTransform.scale;
    
    // Show creation feedback
    showNodeCreationFeedback(x, y, nodeType);
    
    // Here you would actually create the node in your workflow system
    // For now, just show feedback
}

// Show visual feedback for node creation
function showNodeCreationFeedback(x, y, nodeType) {
    // Create temporary feedback element
    const feedback = document.createElement('div');
    feedback.style.cssText = `
        position: absolute;
        left: ${x}px;
        top: ${y}px;
        background: rgba(76, 175, 80, 0.2);
        border: 2px solid #4caf50;
        border-radius: 8px;
        padding: 8px 12px;
        color: white;
        font-size: 12px;
        pointer-events: none;
        z-index: 1000;
        transform: translate(-50%, -50%);
        animation: createFeedback 1s ease-out forwards;
    `;
    feedback.textContent = `Created ${nodeType}`;
    
    // Add CSS animation keyframes if not already added
    if (!document.getElementById('createFeedbackAnimation')) {
        const style = document.createElement('style');
        style.id = 'createFeedbackAnimation';
        style.textContent = `
            @keyframes createFeedback {
                0% { opacity: 1; transform: translate(-50%, -50%) scale(0.8); }
                70% { opacity: 1; transform: translate(-50%, -50%) scale(1.1); }
                100% { opacity: 0; transform: translate(-50%, -50%) scale(1); }
            }
        `;
        document.head.appendChild(style);
    }
    
    document.getElementById('canvas').appendChild(feedback);
    
    // Remove feedback after animation
    setTimeout(() => {
        if (feedback.parentNode) {
            feedback.parentNode.removeChild(feedback);
        }
    }, 1000);
}

// Initialize floating variables menu functionality
function initializeFloatingVariablesMenu() {
    // Initialize section toggle functionality
    window.toggleVariableSection = function(sectionName) {
        const section = document.querySelector(`.variable-section[data-section="${sectionName}"]`);
        if (section) {
            section.classList.toggle('expanded');
        }
    };
    
    // Initialize environment lock for floating menu
    window.toggleFloatingEnvironmentLock = function() {
        const envVars = document.getElementById('floatingEnvironmentVars');
        const lockBtn = document.querySelector('.floating-variables-menu .unlock-btn .material-icons');
        
        if (envVars && lockBtn) {
            if (envVars.classList.contains('blurred')) {
                envVars.classList.remove('blurred');
                lockBtn.textContent = 'lock_open';
                lockBtn.parentElement.style.background = 'var(--success-color)';
            } else {
                envVars.classList.add('blurred');
                lockBtn.textContent = 'lock';
                lockBtn.parentElement.style.background = 'var(--warning-color)';
            }
        }
    };
    
    // Auto-expand the run section by default
    setTimeout(() => {
        const runSection = document.querySelector('.variable-section[data-section="run"]');
        if (runSection) {
            runSection.classList.add('expanded');
        }
    }, 100);
}

// Handle node creation from navigation
function initializeNodeCreation() {
    // This will be enhanced with drag & drop from navigation later
    console.log('Node creation from navigation initialized');
}

// Project action handlers
function handleSaveWorkflow() {
    console.log('Saving workflow...');
    // Implementation for saving workflow
}

function handleShareWorkflow() {
    console.log('Sharing workflow...');
    // Implementation for sharing workflow
}

function handleRunWorkflow() {
    console.log('Running workflow...');
    // Implementation for running workflow
}

function handleSettingsWorkflow() {
    console.log('Opening settings...');
    // Implementation for opening settings
} 