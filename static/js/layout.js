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
        let currentX = 0;
        for (let i = 0; i < layout.numBays; i++) {
            const bayWidth = layout.bayWidths[i] * SCALE;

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

            // Add bay width measurement
            const bayMeasurementClass = isMobile ? 'measurement mobile-measurement bay-width' : 'measurement bay-width';
            addMeasurement(canvas, 
                MARGIN + currentX, 
                MARGIN + layout.totalHeight * SCALE + (isMobile ? 5 : 10),
                'horizontal', 
                layout.bayWidths[i], 
                SCALE, 
                bayMeasurementClass
            );

            // Draw bay components based on type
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
                // Mixed section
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

        // Add overall measurements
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