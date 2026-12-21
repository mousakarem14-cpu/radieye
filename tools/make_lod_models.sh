#!/usr/bin/env bash
set -euo pipefail

# Generates multi-level LOD GLB assets while preserving organ node names (-kn).
# Requires Node.js (npx) with internet access to fetch gltfpack.
# Usage: bash tools/make_lod_models.sh

for name in anatomy-male anatomy-female; do
  src="models/${name}.glb"
  if [[ ! -f "$src" ]]; then
    echo "Missing $src — skipping."
    continue
  fi
  echo "Generating LOD1 (35% triangles) for ${name}..."
  npx gltfpack -i "$src" -o "models/${name}-lod1.glb" -si 0.35 -cc -kn
  node tools/check_model.mjs "models/${name}-lod1.glb"

  echo "Generating LOD2 (15% triangles, weak phones) for ${name}..."
  npx gltfpack -i "$src" -o "models/${name}-lod2.glb" -si 0.15 -cc -kn
  node tools/check_model.mjs "models/${name}-lod2.glb"
done

echo "Done! All LOD models generated and verified against ORGAN_TO_MESHES."
