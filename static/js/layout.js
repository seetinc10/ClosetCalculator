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
        const bayWidth = layout.totalWidth / layout.numBays * SCALE;
        for (let i = 0; i < layout.numBays; i++) {
            // Draw bay dividers
            if (i > 0) {
                const divider = createSVGElement('line', {
                    x1: MARGIN + i * bayWidth,
                    y1: MARGIN,
                    x2: MARGIN + i * bayWidth,
                    y2: MARGIN + layout.totalHeight * SCALE,
                    class: 'divider'
                });
                canvas.appendChild(divider);
            }

            // Draw shelves
            const shelfSpacing = layout.totalHeight * SCALE / (layout.numShelves + 1);
            for (let j = 1; j <= layout.numShelves; j++) {
                const shelf = createSVGElement('line', {
                    x1: MARGIN + i * bayWidth,
                    y1: MARGIN + j * shelfSpacing,
                    x2: MARGIN + (i + 1) * bayWidth,
                    y2: MARGIN + j * shelfSpacing,
                    class: 'shelf'
                });
                canvas.appendChild(shelf);
            }

            // Draw closet rod
            const rod = createSVGElement('line', {
                x1: MARGIN + i * bayWidth + 10,
                y1: MARGIN + DIMENSIONS.ROD_HEIGHT * SCALE,
                x2: MARGIN + (i + 1) * bayWidth - 10,
                y2: MARGIN + DIMENSIONS.ROD_HEIGHT * SCALE,
                class: 'rod'
            });
            canvas.appendChild(rod);
        }

        // Add measurements with smaller text for mobile
        const measurementClass = isMobile ? 'measurement mobile-measurement' : 'measurement';
        addMeasurement(canvas, MARGIN - (isMobile ? 10 : 30), MARGIN, 'vertical', layout.totalHeight, SCALE, measurementClass);
        addMeasurement(canvas, MARGIN, MARGIN - (isMobile ? 10 : 30), 'horizontal', layout.totalWidth, SCALE, measurementClass);

        // Add optimization overlays
        layout.optimizations.forEach((opt, index) => {
            const overlay = createOptimizationOverlay(opt, layout, SCALE, MARGIN, isMobile);
            if (overlay) {
                canvas.appendChild(overlay);
            }
        });
    }

    function createOptimizationOverlay(optimization, layout, SCALE, MARGIN, isMobile) {
        let overlay;
        const tooltipPadding = isMobile ? 5 : 10;

        switch (optimization.type) {
            case 'double_rod':
                // Create overlay for double hanging section
                overlay = createSVGElement('rect', {
                    x: MARGIN + tooltipPadding,
                    y: MARGIN + DIMENSIONS.ROD_HEIGHT * SCALE / 2,
                    width: layout.totalWidth * SCALE - tooltipPadding * 2,
                    height: DIMENSIONS.ROD_HEIGHT * SCALE,
                    class: 'optimization-overlay'
                });
                addTooltip(overlay, optimization.message, isMobile);
                break;

            case 'shoe_shelf':
                // Create overlay for shoe storage section
                overlay = createSVGElement('rect', {
                    x: MARGIN + tooltipPadding,
                    y: MARGIN + layout.totalHeight * SCALE - DIMENSIONS.SHOE_SHELF_HEIGHT * SCALE * 3,
                    width: layout.totalWidth * SCALE - tooltipPadding * 2,
                    height: DIMENSIONS.SHOE_SHELF_HEIGHT * SCALE * 3,
                    class: 'optimization-overlay'
                });
                addTooltip(overlay, optimization.message, isMobile);
                break;

            case 'high_storage':
                // Create overlay for high storage section
                overlay = createSVGElement('rect', {
                    x: MARGIN + tooltipPadding,
                    y: MARGIN + tooltipPadding,
                    width: layout.totalWidth * SCALE - tooltipPadding * 2,
                    height: DIMENSIONS.SHOE_SHELF_HEIGHT * SCALE * 2,
                    class: 'optimization-overlay'
                });
                addTooltip(overlay, optimization.message, isMobile);
                break;
        }

        return overlay;
    }

    function addTooltip(overlay, message, isMobile) {
        const tooltipPadding = isMobile ? 5 : 8;
        const maxWidth = isMobile ? 120 : 200;

        overlay.addEventListener('mouseenter', function(e) {
            const bbox = overlay.getBBox();
            const tooltip = createSVGElement('g', {
                class: 'optimization-tooltip'
            });

            const text = createSVGElement('text', {
                x: bbox.x + bbox.width / 2,
                y: bbox.y - tooltipPadding,
                class: 'tooltip-text'
            });

            // Word wrap the message
            const words = message.split(' ');
            let line = '';
            let lineNumber = 0;
            const lineHeight = isMobile ? 12 : 14;

            words.forEach(word => {
                const testLine = line + word + ' ';
                if (testLine.length * (isMobile ? 6 : 7) > maxWidth) {
                    text.appendChild(createTextLine(line, lineNumber * lineHeight));
                    line = word + ' ';
                    lineNumber++;
                } else {
                    line = testLine;
                }
            });
            text.appendChild(createTextLine(line, lineNumber * lineHeight));

            tooltip.appendChild(text);
            canvas.appendChild(tooltip);
        });

        overlay.addEventListener('mouseleave', function(e) {
            const tooltips = canvas.getElementsByClassName('optimization-tooltip');
            while (tooltips.length > 0) {
                tooltips[0].remove();
            }
        });
    }

    function createTextLine(text, y) {
        const tspan = document.createElementNS('http://www.w3.org/2000/svg', 'tspan');
        tspan.setAttribute('x', '50%');
        tspan.setAttribute('dy', y);
        tspan.textContent = text;
        return tspan;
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