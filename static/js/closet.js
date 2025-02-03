// Constants for closet component dimensions (in inches)
const DIMENSIONS = {
    MIN_BAY_WIDTH: 18,
    MAX_BAY_WIDTH: 36,
    SHELF_DEPTH: 16,
    ROD_HEIGHT: 66,
    DRAWER_HEIGHT: 10,
    DRAWER_DEPTH: 20,
    MIN_SHELF_SPACING: 12,
    OPTIMAL_HANGING_SPACE: 72, // Optimal space for hanging clothes
    SHOE_SHELF_HEIGHT: 8,
    FOLDED_CLOTHES_HEIGHT: 14
};

class ClosetCalculator {
    constructor(width, height, depth) {
        this.width = parseInt(width);
        this.height = parseInt(height);
        this.depth = parseInt(depth);
    }

    calculateLayout() {
        // Calculate flexible bay sizes
        const minBays = Math.max(1, Math.floor(this.width / DIMENSIONS.MAX_BAY_WIDTH));
        const maxBays = Math.floor(this.width / DIMENSIONS.MIN_BAY_WIDTH);
        const numBays = Math.floor(Math.random() * (maxBays - minBays + 1)) + minBays;
        
        // Randomize bay widths while maintaining total width
        let remainingWidth = this.width;
        const bayWidths = [];
        
        for (let i = 0; i < numBays; i++) {
            const isLastBay = i === numBays - 1;
            if (isLastBay) {
                bayWidths.push(remainingWidth);
            } else {
                const minWidth = Math.max(DIMENSIONS.MIN_BAY_WIDTH, remainingWidth - (numBays - i - 1) * DIMENSIONS.MAX_BAY_WIDTH);
                const maxWidth = Math.min(DIMENSIONS.MAX_BAY_WIDTH, remainingWidth - (numBays - i - 1) * DIMENSIONS.MIN_BAY_WIDTH);
                const bayWidth = Math.floor(Math.random() * (maxWidth - minWidth + 1)) + minWidth;
                bayWidths.push(bayWidth);
                remainingWidth -= bayWidth;
            }
        }

        // Randomize component placement per bay
        const bays = bayWidths.map(width => {
            const useDoubleRod = Math.random() > 0.5 && this.height >= DIMENSIONS.OPTIMAL_HANGING_SPACE * 1.5;
            const useDrawers = Math.random() > 0.3;
            
            let availableHeight = this.height;
            let components = [];
            
            if (useDrawers) {
                const maxDrawers = Math.floor(availableHeight / (DIMENSIONS.DRAWER_HEIGHT * 3));
                const numDrawers = Math.floor(Math.random() * maxDrawers) + 1;
                components.push({ type: 'drawers', count: numDrawers });
                availableHeight -= numDrawers * DIMENSIONS.DRAWER_HEIGHT;
            }
            
            if (useDoubleRod) {
                components.push({ type: 'double_rod' });
            } else {
                const maxShelves = Math.floor(availableHeight / DIMENSIONS.MIN_SHELF_SPACING) - 1;
                const numShelves = Math.floor(Math.random() * maxShelves) + 1;
                components.push({ type: 'shelves', count: numShelves });
            }
            
            return { width, components };
        });

        return {
            numBays,
            bays,
            totalWidth: this.width,
            totalHeight: this.height,
            totalDepth: this.depth,
            optimizations: this.generateOptimizations(numBays, Math.min(...bayWidths))
        };
    }

    generateOptimizations(numBays, bayWidth) {
        const suggestions = [];

        // Check if space is suitable for double hanging rods
        if (this.height >= DIMENSIONS.OPTIMAL_HANGING_SPACE * 2) {
            suggestions.push({
                type: 'double_rod',
                message: 'Consider installing double hanging rods to maximize hanging space',
                benefit: 'Doubles your hanging capacity'
            });
        }

        // Suggest shoe organization for wider bays
        if (bayWidth >= 30) {
            suggestions.push({
                type: 'shoe_shelf',
                message: 'Add angled shoe shelves in the bottom section',
                benefit: 'Can store 6-8 pairs of shoes per shelf'
            });
        }

        // Optimize for deeper closets
        if (this.depth >= 24) {
            suggestions.push({
                type: 'deep_storage',
                message: 'Install double-depth hanging rods',
                benefit: 'Maximizes deep closet space for seasonal storage'
            });
        }

        // Optimize for taller closets
        if (this.height >= 84) {
            suggestions.push({
                type: 'high_storage',
                message: 'Add high shelves for seasonal or occasional items',
                benefit: 'Utilizes vertical space for less-accessed items'
            });
        }

        // Multi-bay optimization
        if (numBays >= 2) {
            suggestions.push({
                type: 'bay_organization',
                message: 'Dedicate different bays for different purposes (hanging, shelving, drawers)',
                benefit: 'Creates organized zones for better accessibility'
            });
        }

        return suggestions;
    }

    validate() {
        const errors = [];
        if (this.width < DIMENSIONS.MIN_BAY_WIDTH) {
            errors.push(`Width must be at least ${DIMENSIONS.MIN_BAY_WIDTH} inches`);
        }
        if (this.height < DIMENSIONS.MIN_SHELF_SPACING * 2) {
            errors.push(`Height must be at least ${DIMENSIONS.MIN_SHELF_SPACING * 2} inches`);
        }
        if (this.depth < DIMENSIONS.SHELF_DEPTH) {
            errors.push(`Depth must be at least ${DIMENSIONS.SHELF_DEPTH} inches`);
        }
        return errors;
    }
}