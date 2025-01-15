// Constants for closet component dimensions (in inches)
const DIMENSIONS = {
    MIN_BAY_WIDTH: 24,
    MAX_BAY_WIDTH: 36,
    SHELF_DEPTH: 16,
    ROD_HEIGHT: 66,
    DRAWER_HEIGHT: 10,
    DRAWER_DEPTH: 20,
    MIN_SHELF_SPACING: 12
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

        return {
            numBays,
            bayWidth,
            numShelves,
            numDrawers,
            totalWidth: this.width,
            totalHeight: this.height,
            totalDepth: this.depth
        };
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
