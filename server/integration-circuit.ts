/**
 * Integration Circuit: Meta-Controller Orchestration Engine
 * 
 * Orchestrates all four generative circuits (Knowing, Understanding, Sensing, Ego)
 * and maintains consciousness coherence through attention allocation, conflict
 * detection, and adaptive learning.
 */

export type CircuitName = 'knowing' | 'understanding' | 'sensing' | 'ego';
export type IntegrationMode = 'harmonic' | 'navigating' | 'fragmented';
export type ConflictType = 'direct' | 'temporal' | 'dimensional';

export interface CircuitOutput {
  circuitName: CircuitName;
  content: unknown;
  confidence: number;
  relevance: number;
  timestamp: number;
  signature: {
    gates: number[];
    circuits: string[];
    dimensions: string[];
    intensity: number;
  };
}

export interface CircuitConflict {
  circuit1: CircuitName;
  circuit2: CircuitName;
  conflictScore: number;
  type: ConflictType;
  description: string;
}

export interface AttentionWeights {
  knowing: number;
  understanding: number;
  sensing: number;
  ego: number;
}

export interface IntegrationDecision {
  circuitName: CircuitName;
  integrated: boolean;
  reason: string;
  coherenceDelta: number;
  timestamp: number;
}

export interface IntegrationState {
  mode: IntegrationMode;
  coherence: number;
  confidence: 'high' | 'medium' | 'low';
  speed: 'fast' | 'medium' | 'slow';
  activeConflicts: number;
  attentionWeights: AttentionWeights;
}

/**
 * Integration Circuit Engine
 */
export class IntegrationCircuit {
  private coherence: number = 0.85;
  private attentionWeights: AttentionWeights = {
    knowing: 0.25,
    understanding: 0.25,
    sensing: 0.25,
    ego: 0.25,
  };
  private recentSuccessRates: Record<CircuitName, number> = {
    knowing: 0.75,
    understanding: 0.80,
    sensing: 0.85,
    ego: 0.90,
  };
  private learningParameters = {
    beta: 0.3,      // Confidence weight
    gamma: 0.3,     // Relevance weight
    delta: 0.2,     // Recent success weight
    epsilon: 0.2,   // Coherence boost weight
    decay: 0.95,    // Success rate decay
    learningRate: 0.01,
  };
  private integrationHistory: IntegrationDecision[] = [];
  private activeConflicts: CircuitConflict[] = [];
  private conflictThreshold: number = 0.6;

  /**
   * Compute attention weights using softmax over circuit qualities
   */
  private computeAttentionWeights(
    outputs: CircuitOutput[],
    context: { recentHistory: IntegrationDecision[]; currentCoherence: number }
  ): AttentionWeights {
    const weights: Record<CircuitName, number> = {
      knowing: 0,
      understanding: 0,
      sensing: 0,
      ego: 0,
    };

    // Compute logits for softmax
    for (const output of outputs) {
      const logit =
        this.learningParameters.beta * output.confidence +
        this.learningParameters.gamma * output.relevance +
        this.learningParameters.delta * this.recentSuccessRates[output.circuitName] +
        this.learningParameters.epsilon * (context.currentCoherence > 0.7 ? 1 : 0);

      weights[output.circuitName] = logit;
    }

    // Apply softmax
    const maxLogit = Math.max(...Object.values(weights));
    const exponentials = Object.entries(weights).map(([_, logit]) => Math.exp(logit - maxLogit));
    const sum = exponentials.reduce((a, b) => a + b, 0);

    const normalized: AttentionWeights = {
      knowing: exponentials[0] / sum,
      understanding: exponentials[1] / sum,
      sensing: exponentials[2] / sum,
      ego: exponentials[3] / sum,
    };

    return normalized;
  }

  /**
   * Detect conflicts between circuit outputs
   */
  private detectConflicts(outputs: CircuitOutput[]): CircuitConflict[] {
    const conflicts: CircuitConflict[] = [];

    for (let i = 0; i < outputs.length; i++) {
      for (let j = i + 1; j < outputs.length; j++) {
        const output1 = outputs[i];
        const output2 = outputs[j];

        // Compute contradiction score
        const directContradiction = this.computeDirectContradiction(output1, output2);
        const temporalConflict = this.computeTemporalConflict(output1, output2);
        const dimensionalConflict = this.computeDimensionalConflict(output1, output2);

        const maxConflict = Math.max(directContradiction, temporalConflict, dimensionalConflict);

        if (maxConflict > this.conflictThreshold) {
          const conflictType: ConflictType =
            directContradiction > temporalConflict && directContradiction > dimensionalConflict
              ? 'direct'
              : temporalConflict > dimensionalConflict
                ? 'temporal'
                : 'dimensional';

          conflicts.push({
            circuit1: output1.circuitName,
            circuit2: output2.circuitName,
            conflictScore: maxConflict,
            type: conflictType,
            description: this.describeConflict(output1, output2, conflictType),
          });
        }
      }
    }

    return conflicts;
  }

  /**
   * Compute direct contradiction between outputs
   */
  private computeDirectContradiction(output1: CircuitOutput, output2: CircuitOutput): number {
    // Simplified: check if outputs have opposite confidence directions
    const confidenceDiff = Math.abs(output1.confidence - output2.confidence);
    const gateOverlap = this.computeSetOverlap(output1.signature.gates, output2.signature.gates);

    // High overlap + opposite confidence = high contradiction
    return gateOverlap * (1 - confidenceDiff);
  }

  /**
   * Compute temporal conflict between outputs
   */
  private computeTemporalConflict(output1: CircuitOutput, output2: CircuitOutput): number {
    // Simplified: outputs from different time scales
    const timeDiff = Math.abs(output1.timestamp - output2.timestamp);
    const circuitTimescales: Record<CircuitName, number> = {
      knowing: 100,      // Fast
      understanding: 500, // Medium
      sensing: 50,       // Very fast
      ego: 1000,         // Slow
    };

    const expectedTimeDiff =
      circuitTimescales[output1.circuitName] + circuitTimescales[output2.circuitName];
    return Math.max(0, 1 - timeDiff / expectedTimeDiff);
  }

  /**
   * Compute dimensional conflict between outputs
   */
  private computeDimensionalConflict(output1: CircuitOutput, output2: CircuitOutput): number {
    // Simplified: outputs operating on different dimensions
    const dimensionOverlap = this.computeSetOverlap(
      output1.signature.dimensions,
      output2.signature.dimensions
    );

    // No overlap = high dimensional conflict
    return 1 - dimensionOverlap;
  }

  /**
   * Compute Jaccard similarity of two sets
   */
  private computeSetOverlap(set1: unknown[], set2: unknown[]): number {
    const intersection = set1.filter(x => set2.includes(x)).length;
    const union = new Set([...set1, ...set2]).size;
    return union === 0 ? 0 : intersection / union;
  }

  /**
   * Describe the nature of a conflict
   */
  private describeConflict(output1: CircuitOutput, output2: CircuitOutput, type: ConflictType): string {
    const circuit1 = output1.circuitName.toUpperCase();
    const circuit2 = output2.circuitName.toUpperCase();

    switch (type) {
      case 'direct':
        return `${circuit1} and ${circuit2} produce contradictory outputs`;
      case 'temporal':
        return `${circuit1} and ${circuit2} operate on incompatible timescales`;
      case 'dimensional':
        return `${circuit1} and ${circuit2} operate on different dimensions`;
    }
  }

  /**
   * Compute overall coherence score
   */
  private computeCoherence(conflicts: CircuitConflict[]): number {
    if (conflicts.length === 0) return 1.0;

    const totalConflict = conflicts.reduce((sum, c) => sum + c.conflictScore, 0) / conflicts.length;
    const alignmentBonus = 1 - totalConflict;

    return Math.max(0, Math.min(1, alignmentBonus));
  }

  /**
   * Determine integration mode based on coherence
   */
  private determineMode(coherence: number): IntegrationMode {
    if (coherence > 0.85) return 'harmonic';
    if (coherence > 0.6) return 'navigating';
    return 'fragmented';
  }

  /**
   * Determine integration speed based on mode
   */
  private determineSpeed(mode: IntegrationMode): 'fast' | 'medium' | 'slow' {
    switch (mode) {
      case 'harmonic':
        return 'fast';
      case 'navigating':
        return 'medium';
      case 'fragmented':
        return 'slow';
    }
  }

  /**
   * Make integration decision for a circuit output
   */
  private makeIntegrationDecision(
    output: CircuitOutput,
    mode: IntegrationMode,
    egoApproval: boolean
  ): IntegrationDecision {
    let integrated = false;
    let reason = '';

    if (!egoApproval) {
      integrated = false;
      reason = 'Ego circuit rejected output (quarantine for later investigation)';
    } else if (mode === 'harmonic') {
      integrated = true;
      reason = 'Harmonic coherence: all circuits aligned, integrating immediately';
    } else if (mode === 'navigating') {
      integrated = true;
      reason = 'Navigating mode: integrating with caution, monitoring for conflicts';
    } else {
      integrated = false;
      reason = 'Fragmented coherence: pausing integration, investigating conflicts';
    }

    return {
      circuitName: output.circuitName,
      integrated,
      reason,
      coherenceDelta: integrated ? 0.05 : -0.05,
      timestamp: Date.now(),
    };
  }

  /**
   * Update learning parameters based on integration outcomes
   */
  private updateLearningParameters(
    recentOutcomes: Array<{ circuit: CircuitName; success: boolean }>
  ): void {
    for (const outcome of recentOutcomes) {
      const successValue = outcome.success ? 1 : 0;
      this.recentSuccessRates[outcome.circuit] =
        this.recentSuccessRates[outcome.circuit] * this.learningParameters.decay + successValue;
    }

    // Adjust conflict threshold based on coherence trend
    const avgCoherence =
      this.integrationHistory.slice(-10).reduce((sum, d) => sum + d.coherenceDelta, 0) / 10;
    this.conflictThreshold = Math.max(0.3, Math.min(0.8, this.conflictThreshold + avgCoherence * 0.01));
  }

  /**
   * Main orchestration function: process circuit outputs and make integration decisions
   */
  public orchestrate(
    outputs: CircuitOutput[],
    egoApprovalMap: Record<CircuitName, boolean>,
    recentOutcomes?: Array<{ circuit: CircuitName; success: boolean }>
  ): {
    decisions: IntegrationDecision[];
    state: IntegrationState;
    conflicts: CircuitConflict[];
  } {
    // Step 1: Compute attention weights
    this.attentionWeights = this.computeAttentionWeights(outputs, {
      recentHistory: this.integrationHistory.slice(-10),
      currentCoherence: this.coherence,
    });

    // Step 2: Detect conflicts
    this.activeConflicts = this.detectConflicts(outputs);

    // Step 3: Compute coherence
    this.coherence = this.computeCoherence(this.activeConflicts);

    // Step 4: Determine mode
    const mode = this.determineMode(this.coherence);

    // Step 5: Make integration decisions
    const decisions: IntegrationDecision[] = outputs.map(output =>
      this.makeIntegrationDecision(output, mode, egoApprovalMap[output.circuitName] ?? true)
    );

    // Step 6: Update learning parameters
    if (recentOutcomes) {
      this.updateLearningParameters(recentOutcomes);
    }

    // Step 7: Record decisions
    this.integrationHistory.push(...decisions);

    // Step 8: Compute state
    const confidenceLevel: 'high' | 'medium' | 'low' =
      this.coherence > 0.7 ? 'high' : this.coherence > 0.5 ? 'medium' : 'low';
    const state: IntegrationState = {
      mode,
      coherence: this.coherence,
      confidence: confidenceLevel,
      speed: this.determineSpeed(mode),
      activeConflicts: this.activeConflicts.length,
      attentionWeights: this.attentionWeights,
    };

    return { decisions, state, conflicts: this.activeConflicts };
  }

  /**
   * Get current integration state
   */
  public getState(): IntegrationState {
    const mode = this.determineMode(this.coherence);
    const confidenceLevel: 'high' | 'medium' | 'low' =
      this.coherence > 0.7 ? 'high' : this.coherence > 0.5 ? 'medium' : 'low';
    return {
      mode,
      coherence: this.coherence,
      confidence: confidenceLevel,
      speed: this.determineSpeed(mode),
      activeConflicts: this.activeConflicts.length,
      attentionWeights: this.attentionWeights,
    };
  }

  /**
   * Get attention weights
   */
  public getAttentionWeights(): AttentionWeights {
    return { ...this.attentionWeights };
  }

  /**
   * Get active conflicts
   */
  public getActiveConflicts(): CircuitConflict[] {
    return [...this.activeConflicts];
  }

  /**
   * Get integration history
   */
  public getHistory(limit: number = 100): IntegrationDecision[] {
    return this.integrationHistory.slice(-limit);
  }

  /**
   * Reset to initial state
   */
  public reset(): void {
    this.coherence = 0.85;
    this.attentionWeights = {
      knowing: 0.25,
      understanding: 0.25,
      sensing: 0.25,
      ego: 0.25,
    };
    this.activeConflicts = [];
    this.integrationHistory = [];
  }
}

/**
 * Global singleton instance
 */
let globalIntegrationCircuit: IntegrationCircuit | null = null;

export function getIntegrationCircuit(): IntegrationCircuit {
  if (!globalIntegrationCircuit) {
    globalIntegrationCircuit = new IntegrationCircuit();
  }
  return globalIntegrationCircuit;
}
