document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('dimensionsForm');
    const canvas = document.getElementById('closetLayout');
    const actionButtons = document.getElementById('actionButtons');
    const regenerateBtn = document.getElementById('regenerateBtn');
    const downloadBtn = document.getElementById('downloadBtn');

    let currentLayout = null;

    form.addEventListener('submit', function(e) {
        e.preventDefault();
        generateLayout();
    });

    regenerateBtn.addEventListener('click', function() {
        generateLayout();
    });

    downloadBtn.addEventListener('click', function() {
        downloadLayout();
    });

    function generateLayout() {
        const width = document.getElementById('width').value;
        const height = document.getElementById('height').value;
        const depth = document.getElementById('depth').value;

        const calculator = new ClosetCalculator(width, height, depth);
        const errors = calculator.validate();

        const errorDiv = document.getElementById('errors');
        errorDiv.innerHTML = '';

        if (errors.length > 0) {
            errors.forEach(error => {
                errorDiv.innerHTML += `<div class="alert alert-danger">${error}</div>`;
            });
            actionButtons.classList.add('d-none');
            return;
        }

        const layout = calculator.calculateLayout();
        currentLayout = layout;
        drawLayout(layout);
        actionButtons.classList.remove('d-none');
    }

    function downloadLayout() {
        if (!currentLayout) return;

        // Generate layout summary text
        let content = `Closet Layout Specifications\n`;
        content += `============================\n\n`;
        content += `Overall Dimensions:\n`;
        content += `  Width:  ${currentLayout.totalWidth}"\n`;
        content += `  Height: ${currentLayout.totalHeight}"\n`;
        content += `  Depth:  ${currentLayout.totalDepth}"\n\n`;
        content += `Number of Bays: ${currentLayout.numBays}\n\n`;

        currentLayout.bays.forEach((bay, index) => {
            content += `Bay ${index + 1} (${bay.width}" wide):\n`;
            bay.components.forEach(comp => {
                if (comp.type === 'shelves') {
                    content += `  - ${comp.count} shelf(s)\n`;
                } else if (comp.type === 'drawers') {
                    content += `  - ${comp.count} drawer(s)\n`;
                } else if (comp.type === 'double_rod') {
                    content += `  - Double hanging rods\n`;
                }
            });
            content += `\n`;
        });

        if (currentLayout.optimizations && currentLayout.optimizations.length > 0) {
            content += `Optimization Suggestions:\n`;
            currentLayout.optimizations.forEach(opt => {
                content += `  - ${opt.message}\n`;
                content += `    Benefit: ${opt.benefit}\n`;
            });
        }

        // Create and trigger download (using data URI for better mobile support)
        const filename = `closet-layout-${currentLayout.totalWidth}x${currentLayout.totalHeight}x${currentLayout.totalDepth}.txt`;
        const dataUri = 'data:text/plain;charset=utf-8,' + encodeURIComponent(content);
        const a = document.createElement('a');
        a.href = dataUri;
        a.download = filename;
        a.style.display = 'none';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    }

    function drawLayout(layout) {
        // Scale factors for SVG (1 inch = 4 pixels for desktop, 2 pixels for mobile)
        const isMobile = window.innerWidth < 576;
        const SCALE = isMobile ? 2 : 3.5;
        const MARGIN = isMobile ? 35 : 80;

        // Set SVG dimensions
        const svgWidth = layout.totalWidth * SCALE + MARGIN * 2;
        const svgHeight = layout.totalHeight * SCALE + MARGIN * 2.5;

        canvas.setAttribute('width', svgWidth);
        canvas.setAttribute('height', svgHeight);
        canvas.setAttribute('viewBox', `0 0 ${svgWidth} ${svgHeight}`);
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
        let currentX = MARGIN;
        layout.bays.forEach((bay, i) => {
            const bayWidth = bay.width * SCALE;

            // Draw bay dividers
            if (i > 0) {
                const divider = createSVGElement('line', {
                    x1: currentX,
                    y1: MARGIN,
                    x2: currentX,
                    y2: MARGIN + layout.totalHeight * SCALE,
                    class: 'divider'
                });
                canvas.appendChild(divider);
            }

            // Calculate drawer height for this bay to offset other components
            const drawerHeight = bay.drawerHeight || 0;
            const availableHeight = layout.totalHeight - drawerHeight;

            // Draw components for this bay
            bay.components.forEach(component => {
                if (component.type === 'shelves') {
                    // Shelves only occupy space above drawers
                    const shelfSpacing = availableHeight * SCALE / (component.count + 1);
                    for (let j = 1; j <= component.count; j++) {
                        const shelfY = MARGIN + j * shelfSpacing;
                        const shelf = createSVGElement('line', {
                            x1: currentX,
                            y1: shelfY,
                            x2: currentX + bayWidth,
                            y2: shelfY,
                            class: 'shelf'
                        });
                        canvas.appendChild(shelf);

                        // Add center support for wide shelves (industry standard: >36")
                        if (component.needsCenterSupport) {
                            const support = createSVGElement('line', {
                                x1: currentX + bayWidth / 2,
                                y1: shelfY,
                                x2: currentX + bayWidth / 2,
                                y2: shelfY + shelfSpacing * 0.3,
                                class: 'shelf-support'
                            });
                            canvas.appendChild(support);
                        }
                    }
                } else if (component.type === 'double_rod') {
                    const rodSpacing = 5;
                    // Position rods within available height (above drawers)
                    const rodY1 = availableHeight * 0.35;
                    const rodY2 = availableHeight * 0.7;
                    const rodHeights = [rodY1, rodY2];

                    // Determine support positions based on rod span
                    const supportPositions = component.needsCenterSupport
                        ? [0, 0.5, 1]  // End + center supports for wide spans
                        : [0, 1];       // Just end supports for narrow spans

                    rodHeights.forEach(rodY => {
                        // Draw rod as thick line
                        const rod = createSVGElement('line', {
                            x1: currentX + 10,
                            y1: MARGIN + rodY * SCALE,
                            x2: currentX + bayWidth - 10,
                            y2: MARGIN + rodY * SCALE,
                            class: 'rod'
                        });
                        canvas.appendChild(rod);

                        // Draw rod supports
                        supportPositions.forEach(pos => {
                            const support = createSVGElement('line', {
                                x1: currentX + 10 + (bayWidth - 20) * pos,
                                y1: MARGIN + (rodY - rodSpacing) * SCALE,
                                x2: currentX + 10 + (bayWidth - 20) * pos,
                                y2: MARGIN + (rodY + rodSpacing) * SCALE,
                                class: 'rod-support'
                            });
                            canvas.appendChild(support);
                        });
                    });
                } else if (component.type === 'drawers') {
                    // Drawers are only placed in bays <= MAX_DRAWER_WIDTH (24")
                    for (let j = 0; j < component.count; j++) {
                        const drawerY = MARGIN + layout.totalHeight * SCALE - (j + 1) * DIMENSIONS.DRAWER_HEIGHT * SCALE;

                        // Draw drawer box
                        const drawer = createSVGElement('rect', {
                            x: currentX + 5,
                            y: drawerY,
                            width: bayWidth - 10,
                            height: DIMENSIONS.DRAWER_HEIGHT * SCALE - 2,
                            class: 'drawer'
                        });
                        canvas.appendChild(drawer);

                        // Draw drawer handle
                        const handleWidth = Math.min(30, (bayWidth - 20) / 3);
                        const handle = createSVGElement('rect', {
                            x: currentX + (bayWidth - handleWidth) / 2,
                            y: drawerY + (DIMENSIONS.DRAWER_HEIGHT * SCALE - 2) / 3,
                            width: handleWidth,
                            height: 2,
                            class: 'drawer-handle'
                        });
                        canvas.appendChild(handle);
                    }
                }
            });

            currentX += bayWidth;
        });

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