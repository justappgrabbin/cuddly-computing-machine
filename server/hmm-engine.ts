/**
 * HMM Inference Engine: Resonance Engine for Ego Circuit
 * Implements Forward, Forward-Backward, and Viterbi algorithms
 * for real-time trust, reputation, and vessel alignment scoring
 */

export interface HMMParams {
  transitionMatrix: number[][];  // A: state transition probabilities
  emissionMatrix: number[][];    // B: observation emission probabilities
  initialState: number[];        // π: initial state distribution
  stateNames: string[];
  observationNames: string[];
}

export interface ForwardResult {
  alpha: number[][];             // Forward probabilities
  likelihood: number;            // P(O | λ)
  realTimeScore: number;         // Probability of "honest" state at time T
}

export interface SmoothingResult {
  gamma: number[][];             // Smoothed state probabilities
  reputationScore: number;       // Average probability of "honest" state
}

export interface ViterbiResult {
  path: number[];                // Most likely state sequence
  likelihood: number;            // P(Q*, O | λ)
  alignmentScore?: number;       // Alignment with another path
}

/**
 * Forward Algorithm: Compute real-time trust score
 * α_t(i) = P(O_{1:t}, Q_t = i | λ)
 */
export function forwardAlgorithm(
  observations: number[],
  params: HMMParams,
  honestStateIdx: number = 0
): ForwardResult {
  const T = observations.length;
  const N = params.stateNames.length;
  
  // Initialize alpha
  const alpha: number[][] = Array(T).fill(null).map(() => Array(N).fill(0));
  
  // Initialization: α_1(i) = π_i * B(O_1, i)
  for (let i = 0; i < N; i++) {
    alpha[0][i] = params.initialState[i] * params.emissionMatrix[i][observations[0]];
  }
  
  // Recursion: α_t(i) = B(O_t, i) * Σ_j [α_{t-1}(j) * A(j, i)]
  for (let t = 1; t < T; t++) {
    for (let i = 0; i < N; i++) {
      let sum = 0;
      for (let j = 0; j < N; j++) {
        sum += alpha[t - 1][j] * params.transitionMatrix[j][i];
      }
      alpha[t][i] = params.emissionMatrix[i][observations[t]] * sum;
    }
  }
  
  // Termination: P(O) = Σ_i α_T(i)
  const likelihood = alpha[T - 1].reduce((a, b) => a + b, 0);
  
  // Real-time score: probability of "honest" state at time T
  const realTimeScore = alpha[T - 1][honestStateIdx] / likelihood;
  
  return { alpha, likelihood, realTimeScore };
}

/**
 * Forward-Backward Algorithm: Compute reputation score
 * γ_k(i) = P(Q_k = i | O_{1:t}, λ)
 */
export function forwardBackwardAlgorithm(
  observations: number[],
  params: HMMParams,
  honestStateIdx: number = 0
): SmoothingResult {
  const T = observations.length;
  const N = params.stateNames.length;
  
  // Forward pass
  const { alpha, likelihood } = forwardAlgorithm(observations, params, honestStateIdx);
  
  // Backward pass: β_t(i) = Σ_j [B(O_{t+1}, j) * A(i, j) * β_{t+1}(j)]
  const beta: number[][] = Array(T).fill(null).map(() => Array(N).fill(0));
  
  // Initialization: β_T(i) = 1
  for (let i = 0; i < N; i++) {
    beta[T - 1][i] = 1;
  }
  
  // Recursion (backward)
  for (let t = T - 2; t >= 0; t--) {
    for (let i = 0; i < N; i++) {
      let sum = 0;
      for (let j = 0; j < N; j++) {
        sum += params.transitionMatrix[i][j] * 
               params.emissionMatrix[j][observations[t + 1]] * 
               beta[t + 1][j];
      }
      beta[t][i] = sum;
    }
  }
  
  // Smoothed probability: γ_k(i) = [α_k(i) * β_k(i)] / P(O)
  const gamma: number[][] = Array(T).fill(null).map(() => Array(N).fill(0));
  for (let t = 0; t < T; t++) {
    for (let i = 0; i < N; i++) {
      gamma[t][i] = (alpha[t][i] * beta[t][i]) / likelihood;
    }
  }
  
  // Reputation score: average probability of "honest" state across history
  let reputationScore = 0;
  for (let t = 0; t < T; t++) {
    reputationScore += gamma[t][honestStateIdx];
  }
  reputationScore /= T;
  
  return { gamma, reputationScore };
}

/**
 * Viterbi Algorithm: Compute most likely state sequence (vessel alignment)
 * δ_t(i) = max_{Q_{1:t-1}} P(Q_{1:t-1}, Q_t = i, O_{1:t} | λ)
 */
export function viterbiAlgorithm(
  observations: number[],
  params: HMMParams
): ViterbiResult {
  const T = observations.length;
  const N = params.stateNames.length;
  
  // Initialize delta and psi
  const delta: number[][] = Array(T).fill(null).map(() => Array(N).fill(0));
  const psi: number[][] = Array(T).fill(null).map(() => Array(N).fill(0));
  
  // Initialization: δ_1(i) = π_i * B(O_1, i)
  for (let i = 0; i < N; i++) {
    delta[0][i] = params.initialState[i] * params.emissionMatrix[i][observations[0]];
  }
  
  // Recursion: δ_t(i) = B(O_t, i) * max_j [δ_{t-1}(j) * A(j, i)]
  for (let t = 1; t < T; t++) {
    for (let i = 0; i < N; i++) {
      let maxDelta = -Infinity;
      let maxJ = 0;
      
      for (let j = 0; j < N; j++) {
        const candidate = delta[t - 1][j] * params.transitionMatrix[j][i];
        if (candidate > maxDelta) {
          maxDelta = candidate;
          maxJ = j;
        }
      }
      
      delta[t][i] = params.emissionMatrix[i][observations[t]] * maxDelta;
      psi[t][i] = maxJ;
    }
  }
  
  // Termination: find best final state
  let maxFinalDelta = -Infinity;
  let bestFinalState = 0;
  for (let i = 0; i < N; i++) {
    if (delta[T - 1][i] > maxFinalDelta) {
      maxFinalDelta = delta[T - 1][i];
      bestFinalState = i;
    }
  }
  
  // Path reconstruction
  const path: number[] = Array(T);
  path[T - 1] = bestFinalState;
  for (let t = T - 2; t >= 0; t--) {
    path[t] = psi[t + 1][path[t + 1]];
  }
  
  return {
    path,
    likelihood: maxFinalDelta,
  };
}

/**
 * Compute P2P Tier Assignment based on reputation score
 */
export function assignP2PTier(reputationScore: number): 'P2P' | 'B2P' | 'B2B' {
  if (reputationScore > 0.70) return 'P2P';
  if (reputationScore > 0.40) return 'B2P';
  return 'B2B';
}

/**
 * Compute vessel alignment between two Viterbi paths
 */
export function computeVesselAlignment(path1: number[], path2: number[]): number {
  const minLen = Math.min(path1.length, path2.length);
  let matches = 0;
  
  for (let t = 0; t < minLen; t++) {
    if (path1[t] === path2[t]) matches++;
  }
  
  return matches / minLen;
}

/**
 * Compute composite resonance score from three components
 */
export function computeCompositeResonance(
  realTimeResonance: number,
  reputationResonance: number,
  vesselAlignment: number,
  weights: { realTime: number; reputation: number; vessel: number } = {
    realTime: 0.3,
    reputation: 0.5,
    vessel: 0.2,
  }
): number {
  return (
    weights.realTime * realTimeResonance +
    weights.reputation * reputationResonance +
    weights.vessel * vesselAlignment
  );
}

/**
 * Log-space Forward Algorithm (numerically stable)
 * Prevents underflow by working in log space
 */
export function forwardAlgorithmLogSpace(
  observations: number[],
  params: HMMParams,
  honestStateIdx: number = 0
): ForwardResult {
  const T = observations.length;
  const N = params.stateNames.length;
  
  // Convert to log space
  const logA = params.transitionMatrix.map(row => row.map(p => Math.log(p + 1e-10)));
  const logB = params.emissionMatrix.map(row => row.map(p => Math.log(p + 1e-10)));
  const logPi = params.initialState.map(p => Math.log(p + 1e-10));
  
  // Initialize log alpha
  const logAlpha: number[][] = Array(T).fill(null).map(() => Array(N).fill(-Infinity));
  
  // Initialization
  for (let i = 0; i < N; i++) {
    logAlpha[0][i] = logPi[i] + logB[i][observations[0]];
  }
  
  // Recursion
  for (let t = 1; t < T; t++) {
    for (let i = 0; i < N; i++) {
      let maxLogSum = -Infinity;
      for (let j = 0; j < N; j++) {
        const logSum = logAlpha[t - 1][j] + logA[j][i];
        if (logSum > maxLogSum) maxLogSum = logSum;
      }
      
      // Log-sum-exp trick
      let sumExp = 0;
      for (let j = 0; j < N; j++) {
        sumExp += Math.exp(logAlpha[t - 1][j] + logA[j][i] - maxLogSum);
      }
      
      logAlpha[t][i] = logB[i][observations[t]] + maxLogSum + Math.log(sumExp);
    }
  }
  
  // Convert back from log space
  const alpha: number[][] = logAlpha.map(row => row.map(logP => Math.exp(logP)));
  const likelihood = Math.exp(logAlpha[T - 1][0]); // Approximation
  const realTimeScore = alpha[T - 1][honestStateIdx] / (likelihood + 1e-10);
  
  return { alpha, likelihood, realTimeScore };
}

/**
 * Channel-specific HMM configuration generators
 */

export function createBinaryHMM(): HMMParams {
  return {
    transitionMatrix: [
      [0.99, 0.01],  // Alive -> Alive, Alive -> Dead
      [0.00, 1.00],  // Dead -> Dead (absorbing)
    ],
    emissionMatrix: [
      [0.95, 0.05],  // Alive: Survived, Failure
      [0.10, 0.90],  // Dead: Survived, Failure
    ],
    initialState: [0.99, 0.01],
    stateNames: ['Alive', 'Dead'],
    observationNames: ['Survived', 'Failure'],
  };
}

export function createSwitchingHMM(): HMMParams {
  return {
    transitionMatrix: [
      [0.90, 0.10],  // Genuine -> Genuine, Genuine -> Manipulative
      [0.15, 0.85],  // Manipulative -> Genuine, Manipulative -> Manipulative
    ],
    emissionMatrix: [
      [0.95, 0.05],  // Genuine: Match, Contradict
      [0.20, 0.80],  // Manipulative: Match, Contradict
    ],
    initialState: [0.80, 0.20],
    stateNames: ['Genuine', 'Manipulative'],
    observationNames: ['Match', 'Contradict'],
  };
}

export function createContinuousHMM(): HMMParams {
  // Simplified: discretize into bins
  return {
    transitionMatrix: [
      [0.85, 0.10, 0.05],  // Low -> Low, Medium, High
      [0.10, 0.80, 0.10],  // Medium -> Low, Medium, High
      [0.05, 0.10, 0.85],  // High -> Low, Medium, High
    ],
    emissionMatrix: [
      [0.90, 0.05, 0.05],  // Low value: emit Low, Medium, High
      [0.05, 0.90, 0.05],  // Medium value: emit Low, Medium, High
      [0.05, 0.05, 0.90],  // High value: emit Low, Medium, High
    ],
    initialState: [0.33, 0.33, 0.34],
    stateNames: ['Low', 'Medium', 'High'],
    observationNames: ['LowDelivery', 'MediumDelivery', 'HighDelivery'],
  };
}
