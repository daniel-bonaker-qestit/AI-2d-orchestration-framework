// Searchable node creation system
let nodeSearchModal = null;
let nodeTypes = [
    { type: 'file-input', name: 'File Input', category: 'Input', description: 'JSON, CSV, XML files', icon: 'description' },
    { type: 'api-input', name: 'API Input', category: 'Input', description: 'REST/GraphQL endpoints', icon: 'cloud' },
    { type: 'database-input', name: 'Database Input', category: 'Input', description: 'SQL/NoSQL queries', icon: 'storage' },
    { type: 'manual-input', name: 'Manual Input', category: 'Input', description: 'User data entry', icon: 'edit' },
    
    { type: 'llm-request', name: 'LLM Request', category: 'AI', description: 'OpenAI, Claude, etc.', icon: 'smart_toy' },
    { type: 'text-analysis', name: 'Text Analysis', category: 'AI', description: 'Sentiment, entities', icon: 'analytics' },
    { type: 'image-generation', name: 'Image Generation', category: 'AI', description: 'DALL-E, Midjourney', icon: 'image' },
    { type: 'voice-synthesis', name: 'Voice Synthesis', category: 'AI', description: 'Text-to-speech', icon: 'mic' },
    
    { type: 'loop-iterator', name: 'Loop Iterator', category: 'Processing', description: 'Process arrays', icon: 'sync' },
    { type: 'data-transform', name: 'Data Transform', category: 'Processing', description: 'Map, filter, transform', icon: 'transform' },
    { type: 'conditional', name: 'Conditional', category: 'Processing', description: 'If/else logic', icon: 'call_split' },
    { type: 'aggregator', name: 'Aggregator', category: 'Processing', description: 'Merge results', icon: 'merge' },
    
    { type: 'file-output', name: 'File Output', category: 'Output', description: 'Save to files', icon: 'save' },
    { type: 'api-output', name: 'API Output', category: 'Output', description: 'Send to endpoints', icon: 'send' },
    { type: 'dashboard', name: 'Dashboard', category: 'Output', description: 'Visualize results', icon: 'dashboard' },
    { type: 'notification', name: 'Notification', category: 'Output', description: 'Send alerts', icon: 'notifications' }
];

// Show searchable node creation modal
function showSearchableNodeCreation(x, y, sourceConnection = null) {
    if (nodeSearchModal) {
        hideSearchableNodeCreation();
    }
    
    createNodeSearchModal(x, y, sourceConnection);
}

// Create the search modal
function createNodeSearchModal(x, y, sourceConnection) {
    const modal = document.createElement('div');
    modal.className = 'node-search-modal';
    modal.innerHTML = `
        <div class="search-modal-content">
            <div class="search-header">
                <input type="text" class="node-search-input" placeholder="Search nodes..." autocomplete="off">
                <button class="close-search-btn" onclick="hideSearchableNodeCreation()">
                    <span class="material-icons">close</span>
                </button>
            </div>
            <div class="search-results" id="searchResults">
                <!-- Results will be populated here -->
            </div>
        </div>
    `;
    
    // Position modal near mouse cursor but ensure it's visible
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    const modalWidth = 350;
    const modalHeight = 400;
    
    let modalX = x - modalWidth / 2;
    let modalY = y - modalHeight / 2;
    
    // Adjust if modal would go off screen
    if (modalX < 20) modalX = 20;
    if (modalX + modalWidth > viewportWidth - 20) modalX = viewportWidth - modalWidth - 20;
    if (modalY < 20) modalY = 20;
    if (modalY + modalHeight > viewportHeight - 20) modalY = viewportHeight - modalHeight - 20;
    
    modal.style.left = modalX + 'px';
    modal.style.top = modalY + 'px';
    
    document.body.appendChild(modal);
    nodeSearchModal = modal;
    
    // Auto-focus search input
    const searchInput = modal.querySelector('.node-search-input');
    setTimeout(() => {
        searchInput.focus();
    }, 50);
    
    // Initialize search functionality
    initializeNodeSearch(searchInput, sourceConnection);
    
    // Show all nodes initially
    displaySearchResults(nodeTypes);
    
    // Close on click outside
    document.addEventListener('click', handleOutsideClick);
    
    // Close on escape
    document.addEventListener('keydown', handleEscapeKey);
}

// Initialize search functionality
function initializeNodeSearch(searchInput, sourceConnection) {
    let currentResults = nodeTypes;
    let selectedIndex = 0;
    
    searchInput.addEventListener('input', function(e) {
        const query = e.target.value.toLowerCase().trim();
        
        if (query === '') {
            currentResults = nodeTypes;
        } else {
            currentResults = nodeTypes.filter(node => 
                node.name.toLowerCase().includes(query) ||
                node.description.toLowerCase().includes(query) ||
                node.category.toLowerCase().includes(query)
            );
        }
        
        selectedIndex = 0;
        displaySearchResults(currentResults, selectedIndex);
    });
    
    searchInput.addEventListener('keydown', function(e) {
        switch(e.key) {
            case 'ArrowDown':
                e.preventDefault();
                selectedIndex = Math.min(selectedIndex + 1, currentResults.length - 1);
                displaySearchResults(currentResults, selectedIndex);
                break;
                
            case 'ArrowUp':
                e.preventDefault();
                selectedIndex = Math.max(selectedIndex - 1, 0);
                displaySearchResults(currentResults, selectedIndex);
                break;
                
            case 'Enter':
                e.preventDefault();
                if (currentResults[selectedIndex]) {
                    createNodeFromSearch(currentResults[selectedIndex], sourceConnection);
                }
                break;
                
            case 'Escape':
                e.preventDefault();
                hideSearchableNodeCreation();
                break;
        }
    });
}

// Display search results
function displaySearchResults(results, selectedIndex = 0) {
    const resultsContainer = document.getElementById('searchResults');
    
    if (results.length === 0) {
        resultsContainer.innerHTML = '<div class="no-results">No nodes found</div>';
        return;
    }
    
    const resultItems = results.map((node, index) => `
        <div class="search-result-item ${index === selectedIndex ? 'selected' : ''}" 
             data-node-type="${node.type}" 
             onclick="createNodeFromSearch(nodeTypes.find(n => n.type === '${node.type}'))">
            <div class="result-icon">
                <span class="material-icons">${node.icon}</span>
            </div>
            <div class="result-info">
                <div class="result-name">${node.name}</div>
                <div class="result-description">${node.description}</div>
            </div>
            <div class="result-category">${node.category}</div>
        </div>
    `).join('');
    
    resultsContainer.innerHTML = resultItems;
}

// Create node from search selection
function createNodeFromSearch(nodeType, sourceConnection = null) {
    if (!nodeType) return;
    
    console.log('Creating node from search:', nodeType.type);
    
    // Get modal position to place node nearby
    const modal = nodeSearchModal;
    const modalRect = modal.getBoundingClientRect();
    const x = modalRect.left + modalRect.width / 2;
    const y = modalRect.bottom + 20;
    
    // Hide modal first
    hideSearchableNodeCreation();
    
    // Show creation feedback
    showNodeCreationFeedback(x, y, nodeType.type);
    
    // If there's a source connection, show connection creation feedback
    if (sourceConnection) {
        setTimeout(() => {
            showConnectionCreationFeedback(sourceConnection, nodeType);
        }, 300);
    }
}

// Show connection creation feedback
function showConnectionCreationFeedback(sourceConnection, targetNodeType) {
    console.log('Connection created from', sourceConnection, 'to new', targetNodeType.name);
    
    // Visual feedback for connection creation
    const feedback = document.createElement('div');
    feedback.className = 'connection-feedback';
    feedback.innerHTML = `
        <span class="material-icons">link</span>
        Connected to ${targetNodeType.name}!
    `;
    
    feedback.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: var(--success-color);
        color: white;
        padding: 12px 24px;
        border-radius: var(--radius-lg);
        font-weight: bold;
        z-index: 10000;
        animation: connectionPulse 1s ease-out;
    `;
    
    document.body.appendChild(feedback);
    
    setTimeout(() => {
        feedback.remove();
    }, 1000);
}

// Hide searchable node creation modal
function hideSearchableNodeCreation() {
    if (nodeSearchModal) {
        nodeSearchModal.remove();
        nodeSearchModal = null;
        document.removeEventListener('click', handleOutsideClick);
        document.removeEventListener('keydown', handleEscapeKey);
    }
}

// Handle clicks outside modal
function handleOutsideClick(e) {
    if (nodeSearchModal && !nodeSearchModal.contains(e.target)) {
        hideSearchableNodeCreation();
    }
}

// Handle escape key
function handleEscapeKey(e) {
    if (e.key === 'Escape') {
        hideSearchableNodeCreation();
    }
}

// Add required CSS styles
if (!document.getElementById('searchableNodeStyles')) {
    const style = document.createElement('style');
    style.id = 'searchableNodeStyles';
    style.textContent = `
        .node-search-modal {
            position: fixed;
            width: 350px;
            height: 400px;
            background: var(--secondary-bg);
            border: 1px solid var(--border-color);
            border-radius: var(--radius-lg);
            box-shadow: var(--shadow-2xl);
            z-index: 10000;
            animation: modalSlideIn 0.2s ease-out;
        }
        
        @keyframes modalSlideIn {
            from { 
                opacity: 0; 
                transform: scale(0.9) translateY(-10px); 
            }
            to { 
                opacity: 1; 
                transform: scale(1) translateY(0); 
            }
        }
        
        .search-modal-content {
            height: 100%;
            display: flex;
            flex-direction: column;
        }
        
        .search-header {
            display: flex;
            align-items: center;
            padding: var(--spacing-md);
            border-bottom: 1px solid var(--border-color);
        }
        
        .node-search-input {
            flex: 1;
            padding: var(--spacing-sm) var(--spacing-md);
            background: var(--tertiary-bg);
            border: 1px solid var(--border-color);
            border-radius: var(--radius-md);
            color: var(--primary-text);
            font-size: var(--font-size-md);
        }
        
        .node-search-input:focus {
            outline: none;
            border-color: var(--success-color);
        }
        
        .close-search-btn {
            width: 32px;
            height: 32px;
            margin-left: var(--spacing-sm);
            background: transparent;
            border: none;
            color: var(--secondary-text);
            cursor: pointer;
            border-radius: var(--radius-sm);
            display: flex;
            align-items: center;
            justify-content: center;
        }
        
        .close-search-btn:hover {
            background: var(--accent-bg);
            color: var(--primary-text);
        }
        
        .search-results {
            flex: 1;
            overflow-y: auto;
            padding: var(--spacing-sm);
        }
        
        .search-result-item {
            display: flex;
            align-items: center;
            gap: var(--spacing-md);
            padding: var(--spacing-md);
            border-radius: var(--radius-md);
            cursor: pointer;
            transition: background 0.1s ease;
        }
        
        .search-result-item:hover,
        .search-result-item.selected {
            background: var(--accent-bg);
        }
        
        .result-icon {
            width: 40px;
            height: 40px;
            background: var(--tertiary-bg);
            border-radius: var(--radius-md);
            display: flex;
            align-items: center;
            justify-content: center;
            color: var(--success-color);
        }
        
        .result-info {
            flex: 1;
        }
        
        .result-name {
            font-weight: var(--font-weight-medium);
            color: var(--primary-text);
            margin-bottom: 2px;
        }
        
        .result-description {
            font-size: var(--font-size-sm);
            color: var(--tertiary-text);
        }
        
        .result-category {
            font-size: var(--font-size-xs);
            color: var(--secondary-text);
            background: var(--tertiary-bg);
            padding: 2px 6px;
            border-radius: var(--radius-sm);
        }
        
        .no-results {
            text-align: center;
            color: var(--tertiary-text);
            padding: var(--spacing-xl);
        }
        
        @keyframes connectionPulse {
            0% { 
                opacity: 0; 
                transform: translate(-50%, -50%) scale(0.8); 
            }
            50% { 
                transform: translate(-50%, -50%) scale(1.1); 
            }
            100% { 
                opacity: 1; 
                transform: translate(-50%, -50%) scale(1); 
            }
        }
    `;
    document.head.appendChild(style);
} 