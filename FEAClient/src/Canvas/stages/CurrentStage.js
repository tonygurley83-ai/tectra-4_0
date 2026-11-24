export default class CurrentStage {
    constructor() {
        this.polys = [];
        this.holes = [];

        this.renderType = "triangle";
    }

    clear() {
        this.polys = [];
        this.holes = [];
    }

    addPolygon(poly) {
        this.polys.push(poly);
    }

    addHole(hole) {
        this.holes.push(hole);
    }

    toJSON() {
        return {
            polys: this.polys,
            holes: this.holes,
            renderType: this.renderType
        };
    }
}
