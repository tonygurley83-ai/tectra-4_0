export default class CurrentStageManager {
    constructor() {
        this.polys = [];
        this.holes = [];

        this.renderType = "triangle";
    }

    addPolygon(poly) {
        this.polys.push(poly);
    }

    addHole(hole) {
        this.holes.push(hole);
    }

    removePolygon(id) {
        this.polys =
            this.polys.filter(
                p => p.id !== id
            );
    }

    removeHole(id) {
        this.holes =
            this.holes.filter(
                h => h.id !== id
            );
    }

    clear() {
        this.polys = [];
        this.holes = [];
    }

    serialize() {
        return {
            polys: this.polys,
            holes: this.holes,
            renderType: this.renderType
        };
    }
}
