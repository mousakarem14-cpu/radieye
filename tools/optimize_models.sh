#!/usr/bin/env bash
set -euo pipefail

# Requires Node.js (npx) with internet access to fetch gltfpack.
# Reduces triangle count by 50%, applies meshopt compression, and preserves node names (-kn).
echo "Optimizing male model..."
npx gltfpack -i models/anatomy-male.glb -o models/anatomy-male.opt.glb -si 0.5 -cc -kn
node tools/check_model.mjs models/anatomy-male.opt.glb
mv models/anatomy-male.opt.glb models/anatomy-male.glb

echo "Optimizing female model..."
npx gltfpack -i models/anatomy-female.glb -o models/anatomy-female.opt.glb -si 0.5 -cc -kn
node tools/check_model.mjs models/anatomy-female.opt.glb
mv models/anatomy-female.opt.glb models/anatomy-female.glb

echo "Done! Visually inspect the models, then bump CACHE in sw.js before deploying."
