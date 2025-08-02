// Canvas pan and zoom functionality
let canvasTransform = { x: 0, y: 0, scale: 1 };
let isDragging = false;
let lastMousePos = { x: 0, y: 0 };
let animationId = null;

// Initialize connections
function drawConnections() {
    const svg = document.getElementById('connections');
    const connections = [
        { from: 1, to: 2 },
        { from: 2, to: 3 },
        { from: 2, to: 4 },
        { from: 3, to: 5 },
        { from: 4, to: 5 },
        { from: 5, to: 6 }
    ];

    connections.forEach(conn => {
        const fromNode = document.querySelector(`[data-node-id="${conn.from}"]`);
        const toNode = document.querySelector(`[data-node-id="${conn.to}"]`);
        
        if (fromNode && toNode) {
            const fromRect = fromNode.getBoundingClientRect();
            const toRect = toNode.getBoundingClientRect();
            const canvasRect = document.getElementById('canvas').getBoundingClientRect();
            
            const x1 = fromRect.right - canvasRect.left;
            const y1 = fromRect.top + fromRect.height / 2 - canvasRect.top;
            const x2 = toRect.left - canvasRect.left;
            const y2 = toRect.top + toRect.height / 2 - canvasRect.top;
            
            const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
            
            // Create curved path
            const midX = (x1 + x2) / 2;
            const d = `M ${x1} ${y1} Q ${midX} ${y1} ${x2} ${y2}`;
            
            path.setAttribute('d', d);
            path.setAttribute('class', 'connection-line data-flow');
            svg.appendChild(path);
        }
    });
}

// Canvas pan and zoom
function initializeCanvasInteraction() {
    const canvas = document.getElementById('canvas');
    const canvasContainer = document.querySelector('.canvas-container');

    // Mouse wheel zoom
    canvasContainer.addEventListener('wheel', function(e) {
        e.preventDefault();
        
        const rect = canvasContainer.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;
        
        const scaleFactor = e.deltaY > 0 ? 0.9 : 1.1;
        const newScale = Math.max(0.1, Math.min(3, canvasTransform.scale * scaleFactor));
        
        // Zoom towards mouse position
        canvasTransform.x = mouseX - (mouseX - canvasTransform.x) * (newScale / canvasTransform.scale);
        canvasTransform.y = mouseY - (mouseY - canvasTransform.y) * (newScale / canvasTransform.scale);
        canvasTransform.scale = newScale;
        
        // Use requestAnimationFrame for smooth zooming
        if (animationId) {
            cancelAnimationFrame(animationId);
        }
        animationId = requestAnimationFrame(updateCanvasTransform);
    });

    // Mouse pan
    canvasContainer.addEventListener('mousedown', function(e) {
        if (e.target === canvasContainer || e.target === canvas) {
            isDragging = true;
            lastMousePos = { x: e.clientX, y: e.clientY };
            canvasContainer.style.cursor = 'grabbing';
        }
    });

    document.addEventListener('mousemove', function(e) {
        if (isDragging) {
            const deltaX = e.clientX - lastMousePos.x;
            const deltaY = e.clientY - lastMousePos.y;
            
            canvasTransform.x += deltaX;
            canvasTransform.y += deltaY;
            
            lastMousePos = { x: e.clientX, y: e.clientY };
            
            // Use requestAnimationFrame for smooth rendering
            if (animationId) {
                cancelAnimationFrame(animationId);
            }
            animationId = requestAnimationFrame(updateCanvasTransform);
        }
    });

    document.addEventListener('mouseup', function() {
        if (isDragging) {
            isDragging = false;
            canvasContainer.style.cursor = '';
        }
    });
}

function updateCanvasTransform() {
    const canvas = document.getElementById('canvas');
    // Use translate3d for hardware acceleration and better performance
    canvas.style.transform = `translate3d(${canvasTransform.x}px, ${canvasTransform.y}px, 0) scale(${canvasTransform.scale})`;
} 