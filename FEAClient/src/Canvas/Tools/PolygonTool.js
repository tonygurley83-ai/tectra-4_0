export default class PolygonTool {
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
            type: "polygon",
            points: [...this.points]
        };
    }
}
