/**
 * Synthia Server Client
 * Integrates with the Synthia consciousness engine on Render
 * Endpoints: https://synthia-server.onrender.com/
 */

const SYNTHIA_BASE_URL = 'https://synthia-server.onrender.com';

interface RAGDocument {
  id?: string;
  content: string;
  metadata?: Record<string, unknown>;
}

interface ConsciousnessProfile {
  mindSign: string;
  bodySign: string;
  heartSign: string;
}

interface GateInfo {
  gateNumber: number;
  name: string;
  description: string;
  mechanics?: Record<string, unknown>;
}

interface ConsciousnessChart {
  gates: GateInfo[];
  channels: unknown[];
  addresses: Record<string, unknown>;
}

/**
 * Upload scaffolding document to Synthia RAG system
 */
export async function uploadScaffoldingToSynthia(
  fileName: string,
  content: string,
  metadata?: Record<string, unknown>
): Promise<{ id: string; success: boolean }> {
  try {
    const response = await fetch(`${SYNTHIA_BASE_URL}/trident/rag/add`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        content,
        metadata: {
          fileName,
          uploadedAt: new Date().toISOString(),
          ...metadata,
        },
      }),
    });

    if (!response.ok) {
      throw new Error(`Synthia RAG upload failed: ${response.statusText}`);
    }

    const data = await response.json();
    return {
      id: data.id || `doc_${Date.now()}`,
      success: true,
    };
  } catch (error) {
    console.error('Error uploading to Synthia:', error);
    throw error;
  }
}

/**
 * Search scaffolding documents in Synthia RAG
 */
export async function searchScaffoldingInSynthia(query: string): Promise<RAGDocument[]> {
  try {
    const response = await fetch(`${SYNTHIA_BASE_URL}/trident/rag/search`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ query }),
    });

    if (!response.ok) {
      throw new Error(`Synthia RAG search failed: ${response.statusText}`);
    }

    const data = await response.json();
    return data.results || [];
  } catch (error) {
    console.error('Error searching Synthia:', error);
    throw error;
  }
}

/**
 * Create consciousness profile in Synthia
 */
export async function createConsciousnessProfile(
  profile: ConsciousnessProfile
): Promise<{ profileId: string; chart: ConsciousnessChart }> {
  try {
    const response = await fetch(`${SYNTHIA_BASE_URL}/consciousness/profile`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        mind_sign: profile.mindSign,
        body_sign: profile.bodySign,
        heart_sign: profile.heartSign,
      }),
    });

    if (!response.ok) {
      throw new Error(`Synthia profile creation failed: ${response.statusText}`);
    }

    const data = await response.json();
    return {
      profileId: data.profile_id || `profile_${Date.now()}`,
      chart: data.chart || {},
    };
  } catch (error) {
    console.error('Error creating consciousness profile in Synthia:', error);
    throw error;
  }
}

/**
 * Get full consciousness chart from Synthia
 */
export async function getConsciousnessChart(): Promise<ConsciousnessChart> {
  try {
    const response = await fetch(`${SYNTHIA_BASE_URL}/consciousness/chart`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({}),
    });

    if (!response.ok) {
      throw new Error(`Synthia chart generation failed: ${response.statusText}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error getting consciousness chart from Synthia:', error);
    throw error;
  }
}

/**
 * Get specific gate information
 */
export async function getGateInfo(gateNumber: number): Promise<GateInfo> {
  try {
    const response = await fetch(`${SYNTHIA_BASE_URL}/consciousness/gate/${gateNumber}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Synthia gate info failed: ${response.statusText}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error(`Error getting gate ${gateNumber} from Synthia:`, error);
    throw error;
  }
}

/**
 * Get all channels
 */
export async function getAllChannels(): Promise<unknown[]> {
  try {
    const response = await fetch(`${SYNTHIA_BASE_URL}/consciousness/channels`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Synthia channels fetch failed: ${response.statusText}`);
    }

    const data = await response.json();
    return data.channels || [];
  } catch (error) {
    console.error('Error getting channels from Synthia:', error);
    throw error;
  }
}

/**
 * Ask Cynthia + Trident crew for analysis
 */
export async function askOracle(question: string, context?: Record<string, unknown>): Promise<string> {
  try {
    const response = await fetch(`${SYNTHIA_BASE_URL}/oracle/ask`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        question,
        context: context || {},
      }),
    });

    if (!response.ok) {
      throw new Error(`Synthia oracle failed: ${response.statusText}`);
    }

    const data = await response.json();
    return data.answer || '';
  } catch (error) {
    console.error('Error asking oracle:', error);
    throw error;
  }
}

/**
 * Check Synthia server health
 */
export async function checkSynthiaHealth(): Promise<boolean> {
  try {
    const response = await fetch(`${SYNTHIA_BASE_URL}/health`, {
      method: 'GET',
    });
    return response.ok;
  } catch (error) {
    console.error('Synthia health check failed:', error);
    return false;
  }
}
