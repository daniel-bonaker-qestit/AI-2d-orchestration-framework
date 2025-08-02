// Node selection and interaction
function initializeNodeSelection() {
    document.querySelectorAll('.flow-node').forEach(node => {
        node.addEventListener('click', function() {
            // Remove selection from other nodes
            document.querySelectorAll('.flow-node').forEach(n => n.classList.remove('selected'));
            // Add selection to clicked node
            this.classList.add('selected');
            
            // Show node properties popup
            showNodeProperties(this);
        });
    });
}

function showNodeProperties(node) {
    const nodeId = node.dataset.nodeId;
    const nodeTitle = node.querySelector('.node-title').textContent;
    const nodeType = node.classList[1]; // get the second class (node type)
    
    console.log(`Selected node: ${nodeTitle} (ID: ${nodeId}, Type: ${nodeType})`);
    // Here you would show a properties panel or modal
}

// Drag and drop functionality for node templates
let dragOffset = { x: 0, y: 0 };

function initializeDragAndDrop() {
    document.querySelectorAll('.node-template').forEach(template => {
        template.addEventListener('dragstart', function(e) {
            e.dataTransfer.setData('text/plain', this.dataset.type);
            
            // Calculate offset from cursor to center of element
            const rect = this.getBoundingClientRect();
            dragOffset.x = e.clientX - rect.left - rect.width / 2;
            dragOffset.y = e.clientY - rect.top - rect.height / 2;
            
            // Create drag image centered on cursor
            const dragImage = this.cloneNode(true);
            dragImage.style.transform = 'rotate(5deg)';
            dragImage.style.opacity = '0.8';
            dragImage.style.pointerEvents = 'none';
            document.body.appendChild(dragImage);
            e.dataTransfer.setDragImage(dragImage, rect.width / 2, rect.height / 2);
            
            setTimeout(() => document.body.removeChild(dragImage), 0);
            this.style.opacity = '0.5';
        });

        template.addEventListener('dragend', function(e) {
            this.style.opacity = '';
        });
    });

    const canvas = document.getElementById('canvas');
    const canvasContainer = document.querySelector('.canvas-container');
    
    canvasContainer.addEventListener('dragover', function(e) {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'copy';
        
        // Show drop preview
        showDragPreview(e);
    });
    
    canvasContainer.addEventListener('dragleave', function(e) {
        hideDragPreview();
    });

    canvasContainer.addEventListener('drop', function(e) {
        e.preventDefault();
        hideDragPreview();
        
        const nodeType = e.dataTransfer.getData('text/plain');
        const rect = canvas.getBoundingClientRect();
        
        // Calculate precise position accounting for canvas transform and drag offset
        const x = (e.clientX - rect.left - canvasTransform.x - dragOffset.x) / canvasTransform.scale;
        const y = (e.clientY - rect.top - canvasTransform.y - dragOffset.y) / canvasTransform.scale;
        
        console.log(`Dropped node type: ${nodeType} at (${Math.round(x)}, ${Math.round(y)})`);
        // Here you would create a new node at the drop position
        showDropFeedback(x, y, nodeType);
    });
}

function showDragPreview(e) {
    let preview = document.getElementById('dragPreview');
    if (!preview) {
        preview = document.createElement('div');
        preview.id = 'dragPreview';
        preview.style.cssText = `
            position: fixed;
            width: 160px;
            height: 80px;
            background: rgba(76, 175, 80, 0.2);
            border: 2px dashed #4caf50;
            border-radius: 8px;
            pointer-events: none;
            z-index: 1000;
            transform: translate(-50%, -50%);
        `;
        document.body.appendChild(preview);
    }
    
    preview.style.left = e.clientX + 'px';
    preview.style.top = e.clientY + 'px';
    preview.style.display = 'block';
}

function hideDragPreview() {
    const preview = document.getElementById('dragPreview');
    if (preview) {
        preview.style.display = 'none';
    }
}

function showDropFeedback(x, y, nodeType) {
    const canvas = document.getElementById('canvas');
    const feedback = document.createElement('div');
    feedback.style.cssText = `
        position: absolute;
        left: ${x}px;
        top: ${y}px;
        width: 160px;
        height: 80px;
        background: rgba(76, 175, 80, 0.8);
        border: 2px solid #4caf50;
        border-radius: 8px;
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        font-weight: bold;
        font-size: 12px;
        animation: dropPulse 0.6s ease-out;
        z-index: 100;
    `;
    feedback.textContent = `${nodeType} added!`;
    canvas.appendChild(feedback);
    
    setTimeout(() => feedback.remove(), 600);
} 