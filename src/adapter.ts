/**
 * @license
 *
 * Copyright 2019 Google LLC. All Rights Reserved.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * ==============================================================================
 */

export type ChromaNeighbor = { j: number; d: number };
export type ChromaRow = ChromaNeighbor[];

/**
 * Convert Chroma neighbor lists (cosine distances) into umap-js AoA format.
 * Prepends self at column 0 to match umap-js smoothing conventions.
 * 
 * @param neighborLists - Array of neighbor lists from Chroma, one per node
 * @param k - Number of neighbors to keep (excluding self)
 * @returns kNN indices and distances arrays for umap-js
 */
export function adaptChromaToUmapKNN(
  neighborLists: ChromaRow[],
  k: number
): { knnIndices: number[][]; knnDistances: number[][] } {
  const N = neighborLists.length;
  const knnIndices: number[][] = new Array(N);
  const knnDistances: number[][] = new Array(N);

  for (let i = 0; i < N; i++) {
    const rows = neighborLists[i]
      .slice()
      .sort((a, b) => a.d - b.d)
      .slice(0, k);

    // Prepend self at col 0 (distance 0), matching umap-js smoothing conventions
    knnIndices[i] = [i, ...rows.map(r => r.j)];
    knnDistances[i] = [0, ...rows.map(r => r.d)];
  }

  return { knnIndices, knnDistances };
}