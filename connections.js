// Proximity-based connection system
let isTrackingProximity = false;
let proximityThreshold = 30; // pixels
let activeBubbles = new Map();

// Initialize proximity detection for connections
function initializeConnectionProximity() {
    const canvas = document.getElementById('canvas');
    
    // Track mouse movement for proximity detection
    canvas.addEventListener('mousemove', handleConnectionProximity);
    canvas.addEventListener('mouseleave', clearAllConnectionIndicators);
    
    console.log('Connection proximity system initialized');
}

// Handle proximity detection for connection points
function handleConnectionProximity(e) {
    const rect = e.currentTarget.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    
    // Convert to canvas coordinates
    const canvasX = (mouseX - canvasTransform.x) / canvasTransform.scale;
    const canvasY = (mouseY - canvasTransform.y) / canvasTransform.scale;
    
    // Check all connection points for proximity
    const connectionPoints = document.querySelectorAll('.connection-point');
    let foundProximity = false;
    
    connectionPoints.forEach(point => {
        const pointRect = point.getBoundingClientRect();
        const pointCenterX = (pointRect.left + pointRect.width / 2 - rect.left - canvasTransform.x) / canvasTransform.scale;
        const pointCenterY = (pointRect.top + pointRect.height / 2 - rect.top - canvasTransform.y) / canvasTransform.scale;
        
        const distance = Math.sqrt(
            Math.pow(canvasX - pointCenterX, 2) + 
            Math.pow(canvasY - pointCenterY, 2)
        );
        
        if (distance <= proximityThreshold) {
            activateConnectionPoint(point, canvasX, canvasY);
            foundProximity = true;
        } else {
            deactivateConnectionPoint(point);
        }
    });
    
    if (!foundProximity) {
        clearAllConnectionIndicators();
    }
}

// Activate connection point with proximity
function activateConnectionPoint(point, mouseX, mouseY) {
    if (!point.classList.contains('proximity-active')) {
        point.classList.add('proximity-active');
        
        // Create popped-off bubble after a brief delay
        setTimeout(() => {
            if (point.classList.contains('proximity-active')) {
                createConnectionBubble(point, mouseX, mouseY);
            }
        }, 100);
    }
}

// Deactivate connection point
function deactivateConnectionPoint(point) {
    if (point.classList.contains('proximity-active')) {
        point.classList.remove('proximity-active');
        removeConnectionBubble(point);
    }
}

// Create popped-off connection bubble
function createConnectionBubble(point, mouseX, mouseY) {
    const pointId = point.dataset.pointId || generatePointId(point);
    
    // Don't create if bubble already exists
    if (activeBubbles.has(pointId)) return;
    
    const canvas = document.getElementById('canvas');
    const bubble = document.createElement('div');
    bubble.className = 'connection-bubble';
    bubble.dataset.sourcePoint = pointId;
    
    // Position bubble slightly offset from connection point
    const pointRect = point.getBoundingClientRect();
    const canvasRect = canvas.getBoundingClientRect();
    
    const offsetX = point.classList.contains('input') ? -25 : 25;
    const offsetY = 0;
    
    bubble.style.left = (pointRect.left - canvasRect.left + pointRect.width / 2 + offsetX) + 'px';
    bubble.style.top = (pointRect.top - canvasRect.top + pointRect.height / 2 + offsetY) + 'px';
    
    canvas.appendChild(bubble);
    
    // Animate bubble appearance
    requestAnimationFrame(() => {
        bubble.classList.add('active');
    });
    
    // Add drag functionality
    makeBubbleDraggable(bubble, point);
    
    activeBubbles.set(pointId, bubble);
}

// Remove connection bubble
function removeConnectionBubble(point) {
    const pointId = point.dataset.pointId || generatePointId(point);
    const bubble = activeBubbles.get(pointId);
    
    if (bubble) {
        bubble.classList.remove('active');
        setTimeout(() => {
            if (bubble.parentNode) {
                bubble.parentNode.removeChild(bubble);
            }
        }, 150);
        activeBubbles.delete(pointId);
    }
}

// Make bubble draggable for connection creation
function makeBubbleDraggable(bubble, sourcePoint) {
    let isDragging = false;
    let dragLine = null;
    
    bubble.addEventListener('mousedown', function(e) {
        e.stopPropagation();
        isDragging = true;
        
        // Create temporary connection line
        createDragLine(bubble, e);
        
        document.addEventListener('mousemove', handleBubbleDrag);
        document.addEventListener('mouseup', handleBubbleRelease);
    });
    
    function handleBubbleDrag(e) {
        if (!isDragging) return;
        
        // Update bubble position
        const canvas = document.getElementById('canvas');
        const rect = canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        bubble.style.left = x + 'px';
        bubble.style.top = y + 'px';
        
        // Update drag line
        updateDragLine(dragLine, bubble, e);
        
        // Check for connection targets
        highlightConnectionTargets(e);
    }
    
    function handleBubbleRelease(e) {
        if (!isDragging) return;
        
        isDragging = false;
        document.removeEventListener('mousemove', handleBubbleDrag);
        document.removeEventListener('mouseup', handleBubbleRelease);
        
        // Remove drag line
        if (dragLine) {
            dragLine.remove();
            dragLine = null;
        }
        
        // Check for valid connection target
        const target = findConnectionTarget(e);
        if (target) {
            createConnection(sourcePoint, target);
        } else {
            // If no target, show searchable node creation with source connection
            showSearchableNodeCreation(e.clientX, e.clientY, sourcePoint);
        }
        
        // Remove bubble
        bubble.remove();
        const pointId = sourcePoint.dataset.pointId || generatePointId(sourcePoint);
        activeBubbles.delete(pointId);
        
        // Clear highlights
        clearConnectionTargetHighlights();
    }
}

// Create visual drag line
function createDragLine(bubble, startEvent) {
    const canvas = document.getElementById('canvas');
    const svg = document.getElementById('connections');
    
    if (!svg) return;
    
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line.setAttribute('stroke', '#4caf50');
    line.setAttribute('stroke-width', '3');
    line.setAttribute('stroke-dasharray', '5,5');
    line.setAttribute('opacity', '0.8');
    
    svg.appendChild(line);
    return line;
}

// Update drag line position
function updateDragLine(line, bubble, mouseEvent) {
    if (!line) return;
    
    const canvas = document.getElementById('canvas');
    const rect = canvas.getBoundingClientRect();
    
    const startX = parseFloat(bubble.style.left);
    const startY = parseFloat(bubble.style.top);
    const endX = mouseEvent.clientX - rect.left;
    const endY = mouseEvent.clientY - rect.top;
    
    line.setAttribute('x1', startX);
    line.setAttribute('y1', startY);
    line.setAttribute('x2', endX);
    line.setAttribute('y2', endY);
}

// Find connection target under mouse
function findConnectionTarget(e) {
    const elements = document.elementsFromPoint(e.clientX, e.clientY);
    return elements.find(el => 
        el.classList.contains('connection-point') && 
        el.classList.contains('proximity-active')
    );
}

// Highlight potential connection targets
function highlightConnectionTargets(e) {
    const target = findConnectionTarget(e);
    
    // Clear existing highlights
    document.querySelectorAll('.connection-point.highlight').forEach(el => {
        el.classList.remove('highlight');
    });
    
    if (target) {
        target.classList.add('highlight');
    }
}

// Clear connection target highlights
function clearConnectionTargetHighlights() {
    document.querySelectorAll('.connection-point.highlight').forEach(el => {
        el.classList.remove('highlight');
    });
}

// Create actual connection between points
function createConnection(sourcePoint, targetPoint) {
    console.log('Creating connection:', sourcePoint, targetPoint);
    // This would integrate with your existing connection system
    showConnectionFeedback();
}

// Show connection creation feedback
function showConnectionFeedback() {
    // Visual feedback for successful connection
    console.log('Connection created successfully!');
}

// This function is now implemented in searchable-nodes.js

// Clear all connection indicators
function clearAllConnectionIndicators() {
    document.querySelectorAll('.connection-point.proximity-active').forEach(point => {
        deactivateConnectionPoint(point);
    });
}

// Generate unique point ID
function generatePointId(point) {
    const node = point.closest('.flow-node');
    const nodeId = node ? node.id || 'node-' + Date.now() : 'unknown';
    const type = point.classList.contains('input') ? 'input' : 'output';
    const id = nodeId + '-' + type;
    point.dataset.pointId = id;
    return id;
}

// CSS for connection highlights
if (!document.getElementById('connectionStyles')) {
    const style = document.createElement('style');
    style.id = 'connectionStyles';
    style.textContent = `
        .connection-point.highlight {
            border-color: #ffeb3b !important;
            box-shadow: 0 0 10px rgba(255, 235, 59, 0.6);
            transform: scale(1.3);
        }
    `;
    document.head.appendChild(style);
} 