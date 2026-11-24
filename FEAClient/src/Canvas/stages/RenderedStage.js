export default class RenderedStage {
    constructor() {
        this.mesh = null;
    }

    setMesh(mesh) {
        this.mesh = mesh;
    }

    clear() {
        this.mesh = null;
    }

    hasMesh() {
        return !!this.mesh;
    }

    toJSON() {
        return {
            mesh: this.mesh
        };
    }
}
