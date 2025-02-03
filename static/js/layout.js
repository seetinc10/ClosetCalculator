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