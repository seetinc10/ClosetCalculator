// Constants for closet component dimensions (in inches)
const DIMENSIONS = {
    MIN_BAY_WIDTH: 24,
    MAX_BAY_WIDTH: 36,
    SHELF_DEPTH: 16,
    ROD_HEIGHT: 54,  // Lowered to allow space below
    DRAWER_HEIGHT: 12, // Increased drawer height
    DRAWER_DEPTH: 20,
    MIN_SHELF_SPACING: 12,
    OPTIMAL_HANGING_SPACE: 72,
    SHOE_SHELF_HEIGHT: 8,
    FOLDED_SPACE_BELOW_ROD: 24 // Space for folded items below rod
};

class ClosetCalculator {
    constructor(width, height, depth) {
        this.width = parseInt(width);
        this.height = parseInt(height);
        this.depth = parseInt(depth);
    }

    calculateLayout() {
        // Calculate number of bays based on width
        const numBays = Math.floor(this.width / DIMENSIONS.MAX_BAY_WIDTH) || 1;
        const bayWidth = Math.min(
            Math.max(this.width / numBays, DIMENSIONS.MIN_BAY_WIDTH),
            DIMENSIONS.MAX_BAY_WIDTH
        );

        // Calculate number of shelves that can fit
        const numShelves = Math.floor(this.height / DIMENSIONS.MIN_SHELF_SPACING) - 1;

        // Calculate drawer space (bottom third of closet)
        const drawerSection = Math.floor(this.height / 3);
        const numDrawers = Math.floor(drawerSection / DIMENSIONS.DRAWER_HEIGHT);

        const optimizations = this.generateOptimizations(numBays, bayWidth);

        return {
            numBays,
            bayWidth,
            numShelves,
            numDrawers,
            totalWidth: this.width,
            totalHeight: this.height,
            totalDepth: this.depth,
            optimizations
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