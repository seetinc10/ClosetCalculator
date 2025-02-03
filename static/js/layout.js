document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('dimensionsForm');
    const canvas = document.getElementById('closetLayout');

    form.addEventListener('submit', function(e) {
        e.preventDefault();
        generateLayout();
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
            return;
        }

        const layout = calculator.calculateLayout();
        drawLayout(layout);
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

            // Draw components for this bay
            // Calculate drawer space if present
            const drawerSpace = bay.components.find(c => c.type === 'drawers')?.count * DIMENSIONS.DRAWER_HEIGHT || 0;

            bay.components.forEach(component => {
                if (component.type === 'shelves') {
                    const drawerComponent = bay.components.find(c => c.type === 'drawers');
                    const drawerHeight = (drawerComponent?.count || 0) * DIMENSIONS.DRAWER_HEIGHT;
                    const minShelfY = MARGIN + (drawerHeight + DIMENSIONS.MIN_SHELF_SPACING) * SCALE;
                    const availableHeight = layout.totalHeight * SCALE - (minShelfY - MARGIN);
                    const shelfSpacing = availableHeight / (component.count + 1);

                    for (let j = 1; j <= component.count; j++) {
                        const shelfY = minShelfY + j * shelfSpacing;
                        const shelf = createSVGElement('line', {
                            x1: currentX,
                            y1: shelfY,
                            x2: currentX + bayWidth,
                            y2: shelfY,
                            class: 'shelf'
                        });
                        canvas.appendChild(shelf);
                    }
                } else if (component.type === 'double_rod') {
                    const rodSpacing = 5;
                    const rodHeights = [0.6, 1.2];

                    rodHeights.forEach(heightFactor => {
                        // Draw rod as thick line
                        const rod = createSVGElement('line', {
                            x1: currentX + 10,
                            y1: MARGIN + (DIMENSIONS.ROD_HEIGHT * heightFactor) * SCALE,
                            x2: currentX + bayWidth - 10,
                            y2: MARGIN + (DIMENSIONS.ROD_HEIGHT * heightFactor) * SCALE,
                            class: 'rod'
                        });
                        canvas.appendChild(rod);

                        // Draw rod supports
                        [0, 0.5, 1].forEach(pos => {
                            const support = createSVGElement('line', {
                                x1: currentX + 10 + (bayWidth - 20) * pos,
                                y1: MARGIN + (DIMENSIONS.ROD_HEIGHT * heightFactor - rodSpacing) * SCALE,
                                x2: currentX + 10 + (bayWidth - 20) * pos,
                                y2: MARGIN + (DIMENSIONS.ROD_HEIGHT * heightFactor + rodSpacing) * SCALE,
                                class: 'rod-support'
                            });
                            canvas.appendChild(support);
                        });
                    });
                } else if (component.type === 'drawers') {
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