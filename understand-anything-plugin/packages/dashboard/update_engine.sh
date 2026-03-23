#!/bin/bash
sed -i '' '/interface DragState {/,/^}/d' src/core/engine.tsx
sed -i '' '/function findStateKeyForProp/,/^}/d' src/core/engine.tsx
