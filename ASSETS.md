# Third-party assets

## Red Sports Car 3D model

- Source: https://mint.gg/free-3d-models/red-sports-car
- Runtime GLB: https://cdn.mint.gg/owned-artifacts/a48562173ee793d79703636cb0ccc623ae9b75bd3299837797fbad45f7dc6946
- Format: glTF 2.0 binary (GLB)
- License: CC0 1.0 Universal
- Usage: loaded at runtime by `src/vehicle.js`; the game keeps its procedural vehicle as a fallback if the model host or loader is unavailable.

The published model is a textured, 19,408-triangle sports coupe. The loader separates wheel geometry into independently steerable/rotating groups for the driving simulation.
