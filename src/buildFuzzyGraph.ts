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

import { UMAP } from './umap';
import { adaptChromaToUmapKNN, ChromaRow } from './adapter';

export type FuzzyGraphEdge = [number, number, number]; // [source, target, weight]

export interface FuzzyGraphOptions {
  k?: number;
  localConnectivity?: number;
  setOpMixRatio?: number;
}

/**
 * Build a fuzzy simplicial set (weighted graph) from Chroma neighbor lists
 * using UMAP's graph construction algorithm without performing 2D embedding.
 * 
 * @param neighborLists - Chroma neighbor lists with cosine distances
 * @param options - UMAP parameters for graph construction
 * @returns Array of weighted edges [source, target, weight]
 */
export function buildFuzzyGraphFromChroma(
  neighborLists: ChromaRow[],
  {
    k = 15,
    localConnectivity = 1.0,
    setOpMixRatio = 1.0
  }: FuzzyGraphOptions = {}
): FuzzyGraphEdge[] {
  const { knnIndices, knnDistances } = adaptChromaToUmapKNN(neighborLists, k);

  const umap = new UMAP({
    nNeighbors: k,
    localConnectivity,
    setOpMixRatio
  });

  // Set precomputed kNN data (cosine distances direct from Chroma)
  umap.setPrecomputedKNN(knnIndices, knnDistances);
  
  // Build the fuzzy graph without running the optimizer
  // Supply dummy X; only the length matters for graph construction
  const X = Array.from({ length: knnIndices.length }, () => [0]);
  umap.initializeFit(X);

  // Extract the sparse graph and emit edges for D3
  // Note: accessing internal graph property for edge extraction
  const graph = (umap as any).graph;
  
  const edges: FuzzyGraphEdge[] = [];
  for (const { row, col, value } of graph.getAll()) {
    // Only emit upper triangular entries with positive weights
    if (row < col && value > 0) {
      edges.push([row, col, value]);
    }
  }
  
  return edges;
}