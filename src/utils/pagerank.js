import * as math from 'mathjs';

/**
 * Normalize the adjacency matrix to be a probability matrix.
 * @param {Array<Array<number>>} A_raw - Adjacency matrix as a raw 2D array
 * @returns {math.Matrix} Normalized matrix
 */
export function normalizeAdjacencyMatrix(A_raw) {
  const rows = A_raw.length;
  const cols = A_raw[0].length;

  if (rows !== cols) {
    throw new Error("Adjacency matrix must be square (rows must equal columns).");
  }

  // Create a copy to work with
  const normalized = math.matrix(A_raw, 'dense');
  const n = rows;

  for (let j = 0; j < n; j++) {
    // Extract column j
    let sumOfCol = 0;
    for (let i = 0; i < n; i++) {
      sumOfCol += normalized.get([i, j]);
    }

    if (sumOfCol === 0) {
      // Dangling node: distribute probability equally
      for (let i = 0; i < n; i++) {
        normalized.set([i, j], 1 / n);
      }
    } else {
      // Normalize column
      for (let i = 0; i < n; i++) {
        const val = normalized.get([i, j]);
        normalized.set([i, j], val / sumOfCol);
      }
    }
  }

  return normalized;
}

/**
 * Apply damping factor.
 * @param {math.Matrix} A - Normalized adjacency matrix
 * @param {number} dampingFactor - Usually 0.85
 * @returns {math.Matrix} Damping matrix M
 */
export function dampingMatrix(A, dampingFactor = 0.85) {
  const size = A.size();
  const n = size[0];
  
  // M = d*A + (1-d)*Q where Q is a teleportation matrix with all entries 1/n
  const Q = math.multiply(math.ones(n, n), (1 - dampingFactor) / n);
  const dA = math.multiply(A, dampingFactor);
  
  return math.add(dA, Q);
}

/**
 * Find the steady state vector (PageRank) using power iteration.
 */
export function findSteadyState(M, tol = 1e-8, maxIter = 1000) {
  const n = M.size()[0];
  
  // Initial rank vector (uniform: 1/n)
  // Use a dense matrix for consistent operations
  let v = math.matrix(math.ones(n, 1).map(val => val / n), 'dense');
  
  for (let i = 0; i < maxIter; i++) {
    const nextV = math.multiply(M, v);
    
    // Calculate L1 norm of the difference for convergence check
    const diff = math.subtract(nextV, v);
    const error = math.sum(math.abs(diff));
    
    v = nextV;
    
    if (error < tol) break;
  }
  
  // Flatten result to a simple array
  return v.toArray().map(row => row[0]);
}

/**
 * Main PageRank entry point.
 */
export function pageRank(A, dampingFactor = 0.85) {
  if (!A || A.length === 0) return [];
  const normalizedA = normalizeAdjacencyMatrix(A);
  const M = dampingMatrix(normalizedA, dampingFactor);
  return findSteadyState(M);
}
