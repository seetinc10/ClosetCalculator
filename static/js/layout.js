document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('dimensionsForm');
    const canvas = document.getElementById('closetLayout');
    const layoutHistory = [];
    let currentLayoutIndex = -1;
    let calculator = null;

    // Add buttons to the form
    const buttonsHtml = `
        <div class="btn-group mt-2 w-100">
            <button type="button" id="regenerateBtn" class="btn btn-secondary">New Layout</button>
            <button type="button" id="undoBtn" class="btn btn-outline-secondary" disabled>Undo</button>
            <button type="button" id="redoBtn" class="btn btn-outline-secondary" disabled>Redo</button>
        </div>`;
    form.insertAdjacentHTML('beforeend', buttonsHtml);

    const regenerateBtn = document.getElementById('regenerateBtn');
    const undoBtn = document.getElementById('undoBtn');
    const redoBtn = document.getElementById('redoBtn');

    function updateButtons() {
        undoBtn.disabled = currentLayoutIndex <= 0;
        redoBtn.disabled = currentLayoutIndex >= layoutHistory.length - 1;
    }

    regenerateBtn.addEventListener('click', () => {
        if (calculator) {
            const layout = calculator.calculateLayout();
            layout.bayTypes = calculator.generateBayTypes(layout.numBays);
            addToHistory(layout);
            drawLayout(layout);
        }
    });

    undoBtn.addEventListener('click', () => {
        if (currentLayoutIndex > 0) {
            currentLayoutIndex--;
            drawLayout(layoutHistory[currentLayoutIndex]);
            updateButtons();
        }
    });

    redoBtn.addEventListener('click', () => {
        if (currentLayoutIndex < layoutHistory.length - 1) {
            currentLayoutIndex++;
            drawLayout(layoutHistory[currentLayoutIndex]);
            updateButtons();
        }
    });

    function addToHistory(layout) {
        currentLayoutIndex++;
        layoutHistory.splice(currentLayoutIndex);
        layoutHistory.push(JSON.parse(JSON.stringify(layout)));
        updateButtons();
    }

    form.addEventListener('submit', function(e) {
        e.preventDefault();
        generateLayout();
    });

    function generateLayout() {
        const width = document.getElementById('width').value;
        const height = document.getElementById('height').value;
        const depth = document.getElementById('depth').value;

        calculator = new ClosetCalculator(width, height, depth);
        const errors = calculator.validate();

        const errorDiv = document.getElementById('errors');
        errorDiv.innerHTML = '';

        if (errors.length > 0) {
            errors.forEach(error => {
                errorDiv.innerHTML += `<div class="alert alert-danger">${error}</div>`;
            });
            return;
        }

        const layout = calculator.calculateLayout();
        layout.bayTypes = calculator.generateBayTypes(layout.numBays);
        addToHistory(layout);
        drawLayout(layout);
        displayOptimizations(layout.optimizations);
    }

    function displayOptimizations(optimizations) {
        const container = document.getElementById('optimizations');
        container.innerHTML = '<h3 class="mb-3">Space Optimization Suggestions:</h3>';

        if (optimizations.length === 0) {
            container.innerHTML += '<p class="text-muted">No additional optimization suggestions available for these dimensions.</p>';
            return;
        }

        const list = document.createElement('div');
        list.className = 'list-group';

        optimizations.forEach(opt => {
            const item = document.createElement('div');
            item.className = 'list-group-item';
            item.innerHTML = `
                <div class="d-flex w-100 justify-content-between">
                    <h5 class="mb-1">${opt.message}</h5>
                </div>
                <p class="mb-1 text-success">Benefit: ${opt.benefit}</p>
            `;
            list.appendChild(item);
        });

        container.appendChild(list);
    }

    function drawLayout(layout) {
        // Scale factors for SVG (1 inch = 4 pixels for desktop, 2 pixels for mobile)
        const isMobile = window.innerWidth < 576;
        const SCALE = isMobile ? 2 : 4;
        const MARGIN = isMobile ? 15 : 40;

        // Set SVG dimensions
        const svgWidth = layout.totalWidth * SCALE + MARGIN * 2;
        const svgHeight = layout.totalHeight * SCALE + MARGIN * 2;

        canvas.setAttribute('width', svgWidth);
        canvas.setAttribute('height', svgHeight);
        canvas.innerHTML = '';

        // Draw outer closet frame
        const frame = createSVGElement('rect', {
            x: MARGIN,
            y: MARGIN,
            width: layout.totalWidth * SCALE,
            height: layout.totalHeight * SCALE,
            class: 'closet-frame'
        });
        canvas.appendChild(frame);

        // Draw bays
        let currentX = 0; // Initialize currentX
        const bayWidth = layout.totalWidth / layout.numBays * SCALE;
        for (let i = 0; i < layout.numBays; i++) {
            // Draw bay dividers
            if (i > 0) {
                const divider = createSVGElement('line', {
                    x1: MARGIN + currentX,
                    y1: MARGIN,
                    x2: MARGIN + currentX,
                    y2: MARGIN + layout.totalHeight * SCALE,
                    class: 'divider'
                });
                canvas.appendChild(divider);
            }

            // Use the stored random bay type
            const bayType = layout.bayTypes[i];

            if (bayType === 0) {
                // Double-rod section
                const highRod = createSVGElement('line', {
                    x1: MARGIN + currentX + 10,
                    y1: MARGIN + DIMENSIONS.HIGH_ROD_HEIGHT * SCALE,
                    x2: MARGIN + currentX + bayWidth - 10,
                    y2: MARGIN + DIMENSIONS.HIGH_ROD_HEIGHT * SCALE,
                    class: 'rod'
                });
                canvas.appendChild(highRod);

                const lowRod = createSVGElement('line', {
                    x1: MARGIN + currentX + 10,
                    y1: MARGIN + DIMENSIONS.LOW_ROD_HEIGHT * SCALE,
                    x2: MARGIN + currentX + bayWidth - 10,
                    y2: MARGIN + DIMENSIONS.LOW_ROD_HEIGHT * SCALE,
                    class: 'rod'
                });
                canvas.appendChild(lowRod);
            } else if (bayType === 1) {
                // All shelves section
                const numShelves = Math.floor(layout.totalHeight / DIMENSIONS.MIN_SHELF_SPACING);
                const shelfSpacing = layout.totalHeight * SCALE / (numShelves + 1);

                for (let j = 1; j <= numShelves; j++) {
                    const shelf = createSVGElement('line', {
                        x1: MARGIN + currentX,
                        y1: MARGIN + j * shelfSpacing,
                        x2: MARGIN + currentX + bayWidth,
                        y2: MARGIN + j * shelfSpacing,
                        class: 'shelf'
                    });
                    canvas.appendChild(shelf);
                }
            } else {
                // Mixed section - shelf on top, rod in middle, drawers at bottom
                const shelf = createSVGElement('line', {
                    x1: MARGIN + currentX,
                    y1: MARGIN + 20 * SCALE,
                    x2: MARGIN + currentX + bayWidth,
                    y2: MARGIN + 20 * SCALE,
                    class: 'shelf'
                });
                canvas.appendChild(shelf);

                const rod = createSVGElement('line', {
                    x1: MARGIN + currentX + 10,
                    y1: MARGIN + DIMENSIONS.HIGH_ROD_HEIGHT * SCALE,
                    x2: MARGIN + currentX + bayWidth - 10,
                    y2: MARGIN + DIMENSIONS.HIGH_ROD_HEIGHT * SCALE,
                    class: 'rod'
                });
                canvas.appendChild(rod);
            }

            // Draw drawers in bottom section
            const drawerStartY = layout.totalHeight - (layout.numDrawers * DIMENSIONS.DRAWER_HEIGHT);
            for (let k = 0; k < layout.numDrawers; k++) {
                const drawer = createSVGElement('rect', {
                    x: MARGIN + currentX + 2,
                    y: MARGIN + (drawerStartY + k * DIMENSIONS.DRAWER_HEIGHT) * SCALE,
                    width: bayWidth - 4,
                    height: DIMENSIONS.DRAWER_HEIGHT * SCALE - 2,
                    class: 'drawer'
                });
                canvas.appendChild(drawer);

                // Drawer handle
                const handle = createSVGElement('line', {
                    x1: MARGIN + currentX + bayWidth/3,
                    x2: MARGIN + currentX + (2*bayWidth/3),
                    y1: MARGIN + (drawerStartY + (k + 0.5) * DIMENSIONS.DRAWER_HEIGHT) * SCALE,
                    y2: MARGIN + (drawerStartY + (k + 0.5) * DIMENSIONS.DRAWER_HEIGHT) * SCALE,
                    class: 'drawer-handle'
                });
                canvas.appendChild(handle);
            }
            currentX += bayWidth;
        }

        // Add measurements with smaller text for mobile
        const measurementClass = isMobile ? 'measurement mobile-measurement' : 'measurement';
        addMeasurement(canvas, MARGIN - (isMobile ? 10 : 30), MARGIN, 'vertical', layout.totalHeight, SCALE, measurementClass);
        addMeasurement(canvas, MARGIN, MARGIN - (isMobile ? 10 : 30), 'horizontal', layout.totalWidth, SCALE, measurementClass);
    }

    function createSVGElement(type, attributes) {
        const element = document.createElementNS('http://www.w3.org/2000/svg', type);
        for (const [key, value] of Object.entries(attributes)) {
            element.setAttribute(key, value);
        }
        return element;
    }

    function addMeasurement(svg, x, y, orientation, value, scale, className) {
        const text = createSVGElement('text', {
            x: x + (orientation === 'horizontal' ? value * scale / 2 : 0),
            y: y + (orientation === 'vertical' ? value * scale / 2 : 0),
            class: className,
            transform: orientation === 'vertical' ? `rotate(-90,${x},${y + value * scale / 2})` : ''
        });
        text.textContent = `${value}"`;
        svg.appendChild(text);
    }
});