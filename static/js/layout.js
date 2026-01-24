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

        // Download SVG as PNG image
        const svgElement = canvas.cloneNode(true);

        // Embed CSS styles directly into the SVG
        const style = document.createElementNS('http://www.w3.org/2000/svg', 'style');
        style.textContent = `
            .closet-frame {
                fill: #f8f9fa;
                stroke: #f8f9fa;
                stroke-width: 1;
            }
            .divider, .shelf {
                fill: #0dcaf0;
                stroke: #0dcaf0;
                stroke-width: 1;
            }
            .rod {
                stroke: #0dcaf0;
                stroke-width: 8;
                stroke-linecap: round;
            }
            .rod-support {
                stroke: #0dcaf0;
                stroke-width: 1;
            }
            .shelf-support {
                stroke: #0dcaf0;
                stroke-width: 2;
            }
            .drawer-handle {
                fill: #0dcaf0;
            }
            .drawer {
                fill: none;
                stroke: #0dcaf0;
                stroke-width: 2px;
            }
            .measurement {
                fill: #333333;
                font-size: 12px;
                text-anchor: middle;
                font-family: Arial, sans-serif;
            }
            .mobile-measurement {
                font-size: 8px;
            }
        `;
        svgElement.insertBefore(style, svgElement.firstChild);

        const svgData = new XMLSerializer().serializeToString(svgElement);
        const svgBlob = new Blob([svgData], {type: 'image/svg+xml;charset=utf-8'});
        const svgUrl = URL.createObjectURL(svgBlob);

        const img = new Image();
        img.onload = function() {
            const pngCanvas = document.createElement('canvas');
            pngCanvas.width = svgElement.width.baseVal.value;
            pngCanvas.height = svgElement.height.baseVal.value;
            const ctx = pngCanvas.getContext('2d');

            // White background
            ctx.fillStyle = 'white';
            ctx.fillRect(0, 0, pngCanvas.width, pngCanvas.height);

            // Draw SVG
            ctx.drawImage(img, 0, 0);

            // Convert to PNG and download
            pngCanvas.toBlob(function(blob) {
                const imageFilename = `closet-layout-${currentLayout.totalWidth}x${currentLayout.totalHeight}x${currentLayout.totalDepth}.png`;
                const imageUrl = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = imageUrl;
                a.download = imageFilename;
                a.style.display = 'none';
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(imageUrl);
            });

            URL.revokeObjectURL(svgUrl);
        };
        img.src = svgUrl;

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

        // Create and trigger download for text file (using data URI for better mobile support)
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
        const MATERIAL_THICKNESS = 0.75; // 3/4" material thickness

        // Set SVG dimensions
        const svgWidth = layout.totalWidth * SCALE + MARGIN * 2;
        const svgHeight = layout.totalHeight * SCALE + MARGIN * 2.5;

        canvas.setAttribute('width', svgWidth);
        canvas.setAttribute('height', svgHeight);
        canvas.setAttribute('viewBox', `0 0 ${svgWidth} ${svgHeight}`);
        canvas.innerHTML = '';

        // Draw outer closet frame with 3/4" thickness as complete panels
        const thickness = MATERIAL_THICKNESS * SCALE;

        // Left wall panel (vertical rectangle - full height)
        const leftWall = createSVGElement('rect', {
            x: MARGIN,
            y: MARGIN,
            width: thickness,
            height: layout.totalHeight * SCALE,
            class: 'closet-frame'
        });
        canvas.appendChild(leftWall);

        // Right wall panel (vertical rectangle - full height)
        const rightWall = createSVGElement('rect', {
            x: MARGIN + layout.totalWidth * SCALE - thickness,
            y: MARGIN,
            width: thickness,
            height: layout.totalHeight * SCALE,
            class: 'closet-frame'
        });
        canvas.appendChild(rightWall);

        // Top panel (horizontal rectangle - fits between side panels)
        const topPanel = createSVGElement('rect', {
            x: MARGIN + thickness,
            y: MARGIN,
            width: layout.totalWidth * SCALE - thickness * 2,
            height: thickness,
            class: 'closet-frame'
        });
        canvas.appendChild(topPanel);

        // Bottom panel (horizontal rectangle - fits between side panels)
        const bottomPanel = createSVGElement('rect', {
            x: MARGIN + thickness,
            y: MARGIN + layout.totalHeight * SCALE - thickness,
            width: layout.totalWidth * SCALE - thickness * 2,
            height: thickness,
            class: 'closet-frame'
        });
        canvas.appendChild(bottomPanel);

        // Draw bays (start inside the left wall)
        let currentX = MARGIN + thickness;
        layout.bays.forEach((bay, i) => {
            const bayWidth = bay.width * SCALE;

            // Draw bay dividers with 3/4" thickness as complete panels
            if (i > 0) {
                const divider = createSVGElement('rect', {
                    x: currentX - thickness / 2,
                    y: MARGIN + thickness,
                    width: thickness,
                    height: layout.totalHeight * SCALE - thickness * 2,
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
                    // Shelves only occupy space above drawers, below top panel
                    const shelfSpacing = availableHeight * SCALE / (component.count + 1);
                    for (let j = 1; j <= component.count; j++) {
                        const shelfY = MARGIN + thickness + j * shelfSpacing;

                        // Shelf should fit between dividers/walls, not overlap them
                        // All bays lose thickness on total (thickness/2 per side):
                        // - Left side: half-thickness for wall or divider
                        // - Right side: half-thickness for divider or wall
                        const isFirstBay = i === 0;
                        const isLastBay = i === layout.bays.length - 1;
                        const shelfX = isFirstBay ? currentX : currentX + thickness / 2;
                        const shelfWidth = bayWidth - (isFirstBay || isLastBay ? thickness * 1.5 : thickness);

                        // Draw shelf as complete horizontal panel
                        const shelf = createSVGElement('rect', {
                            x: shelfX,
                            y: shelfY - thickness / 2,
                            width: shelfWidth,
                            height: thickness,
                            class: 'shelf'
                        });
                        canvas.appendChild(shelf);

                        // Add center support for wide shelves (industry standard: >36")
                        if (component.needsCenterSupport) {
                            const support = createSVGElement('line', {
                                x1: currentX + bayWidth / 2,
                                y1: shelfY + thickness / 2,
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

                    // Rod should fit between dividers/walls with padding
                    const isFirstBay = i === 0;
                    const isLastBay = i === layout.bays.length - 1;
                    const rodStartX = (isFirstBay ? currentX : currentX + thickness / 2) + 10;
                    const rodWidth = bayWidth - (isFirstBay || isLastBay ? thickness * 1.5 : thickness);
                    const rodEndX = rodStartX + rodWidth - 20;
                    const rodSpan = rodEndX - rodStartX;

                    // Determine support positions based on rod span
                    const supportPositions = component.needsCenterSupport
                        ? [0, 0.5, 1]  // End + center supports for wide spans
                        : [0, 1];       // Just end supports for narrow spans

                    rodHeights.forEach(rodY => {
                        // Draw rod as thick line (below top panel)
                        const rod = createSVGElement('line', {
                            x1: rodStartX,
                            y1: MARGIN + thickness + rodY * SCALE,
                            x2: rodEndX,
                            y2: MARGIN + thickness + rodY * SCALE,
                            class: 'rod'
                        });
                        canvas.appendChild(rod);

                        // Draw rod supports
                        supportPositions.forEach(pos => {
                            const support = createSVGElement('line', {
                                x1: rodStartX + rodSpan * pos,
                                y1: MARGIN + thickness + (rodY - rodSpacing) * SCALE,
                                x2: rodStartX + rodSpan * pos,
                                y2: MARGIN + thickness + (rodY + rodSpacing) * SCALE,
                                class: 'rod-support'
                            });
                            canvas.appendChild(support);
                        });
                    });
                } else if (component.type === 'drawers') {
                    // Drawers are only placed in bays <= MAX_DRAWER_WIDTH (24")
                    for (let j = 0; j < component.count; j++) {
                        const drawerY = MARGIN + layout.totalHeight * SCALE - thickness - (j + 1) * DIMENSIONS.DRAWER_HEIGHT * SCALE;

                        // Drawer should fit between dividers/walls with padding
                        const isFirstBay = i === 0;
                        const isLastBay = i === layout.bays.length - 1;
                        const drawerX = (isFirstBay ? currentX : currentX + thickness / 2) + 5;
                        const drawerWidth = bayWidth - (isFirstBay || isLastBay ? thickness * 1.5 : thickness) - 10;

                        // Draw drawer box
                        const drawer = createSVGElement('rect', {
                            x: drawerX,
                            y: drawerY,
                            width: drawerWidth,
                            height: DIMENSIONS.DRAWER_HEIGHT * SCALE - 2,
                            class: 'drawer'
                        });
                        canvas.appendChild(drawer);

                        // Draw drawer handle
                        const handleWidth = Math.min(30, drawerWidth / 3);
                        const handle = createSVGElement('rect', {
                            x: drawerX + (drawerWidth - handleWidth) / 2,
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