// Constants for closet component dimensions (in inches)
const DIMENSIONS = {
    MIN_BAY_WIDTH: 18,
    MAX_BAY_WIDTH: 36,
    SHELF_DEPTH: 16,
    HIGH_ROD_HEIGHT: 72,
    LOW_ROD_HEIGHT: 42,
    DRAWER_HEIGHT: 12,
    DRAWER_DEPTH: 20,
    MIN_SHELF_SPACING: 12,
    SHOE_SHELF_HEIGHT: 8,
    SHELF_SECTION_HEIGHT: 60
};

class ClosetCalculator {
    constructor(width, height, depth) {
        this.width = parseInt(width);
        this.height = parseInt(height);
        this.depth = parseInt(depth);
        this.bayTypes = [];
    }

    getRandomBayType() {
        return Math.floor(Math.random() * 3);
    }

    generateBayTypes(numBays) {
        this.bayTypes = Array(numBays).fill(0).map(() => this.getRandomBayType());
        return this.bayTypes;
    }

    calculateLayout() {
        // Calculate number of bays based on minimum width
        let numBays = Math.floor(this.width / DIMENSIONS.MIN_BAY_WIDTH);
        numBays = Math.max(1, Math.min(numBays, Math.floor(this.width / DIMENSIONS.MIN_BAY_WIDTH)));
        
        // Generate random bay widths that sum to total width
        let remainingWidth = this.width;
        let bayWidths = [];
        
        for (let i = 0; i < numBays - 1; i++) {
            const minWidth = Math.max(DIMENSIONS.MIN_BAY_WIDTH, remainingWidth - (numBays - i - 1) * DIMENSIONS.MAX_BAY_WIDTH);
            const maxWidth = Math.min(DIMENSIONS.MAX_BAY_WIDTH, remainingWidth - (numBays - i - 1) * DIMENSIONS.MIN_BAY_WIDTH);
            const width = Math.floor(minWidth + Math.random() * (maxWidth - minWidth));
            bayWidths.push(width);
            remainingWidth -= width;
        }
        bayWidths.push(remainingWidth);

        // Calculate number of shelves that can fit
        const numShelves = Math.floor(this.height / DIMENSIONS.MIN_SHELF_SPACING) - 1;

        // Calculate drawer space (bottom third of closet)
        const drawerSection = Math.floor(this.height / 3);
        const numDrawers = Math.floor(drawerSection / DIMENSIONS.DRAWER_HEIGHT);

        // Calculate average bay width for optimizations
        const avgBayWidth = this.width / numBays;
        const optimizations = this.generateOptimizations(numBays, avgBayWidth);

        return {
            numBays,
            bayWidths,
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