export default class LayerManager {
    constructor() {
        this.layers = [];
    }

    addLayer(layer) {
        this.layers.push(layer);
    }

    removeLayer(layerId) {
        this.layers =
            this.layers.filter(
                l => l.id !== layerId
            );
    }

    getLayer(layerId) {
        return this.layers.find(
            l => l.id === layerId
        );
    }

    getPolyLayers() {
        return this.layers.filter(
            l => l.layerKind === "poly"
        );
    }

    getMeshLayers() {
        return this.layers.filter(
            l => l.layerKind === "mesh"
        );
    }
}
