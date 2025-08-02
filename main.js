// Clean Proximity Dot Brightness - No Halo, Only Enhanced Dots
function initializeColorTrail() {
    const canvasContainer = document.querySelector('.canvas-container');
    
    if (!canvasContainer) return;
    
    canvasContainer.addEventListener('mousemove', (e) => {
        const rect = canvasContainer.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        // Enhanced dots only - no overlay effects
        const proximityDots = `
            radial-gradient(60px circle at ${x}px ${y}px, 
                rgba(255, 255, 255, 0.2) 0%, 
                rgba(255, 255, 255, 0.14) 30%, 
                rgba(255, 255, 255, 0.08) 60%, 
                transparent 80%),
            radial-gradient(circle at center, rgba(255, 255, 255, 0.08) 1px, transparent 1px)
        `;
        
        canvasContainer.style.backgroundImage = proximityDots;
        canvasContainer.style.backgroundSize = '60px 60px, 50px 50px';
        canvasContainer.style.backgroundPosition = `${x % 50}px ${y % 50}px, 0 0`;
    });
    
    canvasContainer.addEventListener('mouseleave', () => {
        // Reset to standard dot pattern with increased visibility
        canvasContainer.style.backgroundImage = 'radial-gradient(circle at center, rgba(255, 255, 255, 0.15) 1px, transparent 1px)';
        canvasContainer.style.backgroundSize = '50px 50px';
        canvasContainer.style.backgroundPosition = '0 0';
    });
}

// Main application initialization
document.addEventListener('DOMContentLoaded', function() {
    // Initialize all functionality
    drawConnections();
    initializeCanvasInteraction();
    initializeNodeSelection();
    initializeDragAndDrop();
    initializeNavigation(); // This now includes the floating variables menu
    initializeColorTrail(); // Enhanced cursor trail with proximity dots
    
    // Auto-select first node
    setTimeout(() => {
        const firstNode = document.querySelector('.flow-node');
        if (firstNode) {
            firstNode.classList.add('selected');
        }
    }, 500);
}); 