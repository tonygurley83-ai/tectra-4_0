export default class HoleTool {
    constructor() {
        this.points = [];
    }

    addPoint(point) {
        this.points.push(point);
    }

    clear() {
        this.points = [];
    }

    complete() {
        return {
            type: "hole",
            points: [...this.points]
        };
    }
}
