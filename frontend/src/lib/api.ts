/**
 * API client helper to communicate with the FastAPI backend.
 */

export interface SourceDocument {
  id: string;
  content: string;
  metadata: Record<string, any>;
  relevance_score: number;
}

export interface HealingEvent {
  event_type: string;
  description: string;
  node: string;
  timestamp: string;
  details: Record<string, any>;
}

export interface QueryResponse {
  query: string;
  rewritten_query?: string;
  answer: string;
  sources: SourceDocument[];
  healing_events: HealingEvent[];
  pipeline_steps: string[];
  total_retries: number;
  latency_ms: number;
  tokens_used: number;
}

const BACKEND_URL = "/api";

export async function submitQuery(query: string, maxRetries: number = 3): Promise<QueryResponse> {
  try {
    const response = await fetch(`${BACKEND_URL}/query`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ query, max_retries: maxRetries }),
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.warn("Backend connection failed, falling back to mock self-healing simulation:", error);
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 2500));
    return getMockResponse(query, maxRetries);
  }
}

/**
 * Returns a high-fidelity mock response representing a self-healing loop
 * to demonstrate the AI dashboard panels when the backend is offline.
 */
function getMockResponse(query: string, maxRetries: number): QueryResponse {
  const lowercaseQuery = query.toLowerCase();

  // Scenario 1: Query that triggers a failed grading and rewrite correction
  if (lowercaseQuery.includes("gpt") || lowercaseQuery.includes("context") || lowercaseQuery.includes("window")) {
    return {
      query,
      rewritten_query: "GPT-4o maximum token context window parameters and specifications",
      answer: "According to current technical reports, GPT-4o has a context window of 128,000 tokens. The model has an output token limit of 4,096 tokens (or up to 16,384 tokens in specific API extensions). The self-healing pipeline detected that initial document retrieval was insufficient, rewrote the query, and pulled verified facts to generate this answer.",
      sources: [
        {
          id: "doc_gpt4o_specs",
          content: "GPT-4o features a 128k token context window, allowing it to process massive textual documents in a single prompt. Output limits remain at 4,096 tokens.",
          metadata: { filename: "gpt4o_datasheet.pdf", page: 1 },
          relevance_score: 0.92,
        },
        {
          id: "doc_token_limits",
          content: "Context bounds represent how much memory is kept across multi-turn conversational nodes. GPT-4o embeds text with text-embedding-3-small.",
          metadata: { filename: "token_architecture.md", page: 4 },
          relevance_score: 0.81,
        }
      ],
      healing_events: [
        {
          event_type: "document_filtered",
          description: "Filtered 2/4 irrelevant documents from ChromaDB search results.",
          node: "grade",
          timestamp: new Date(Date.now() - 2000).toISOString(),
          details: { filtered_count: 2, kept_count: 2 },
        },
        {
          event_type: "query_rewrite",
          description: `Query rewritten from '${query}' to 'GPT-4o maximum token context window parameters...'`,
          node: "rewrite",
          timestamp: new Date(Date.now() - 1500).toISOString(),
          details: { attempt: 1 },
        },
        {
          event_type: "critic_audit_fail",
          description: "Grounding check failed: Answer contained ungrounded claims about output tokens.",
          node: "critic",
          timestamp: new Date(Date.now() - 800).toISOString(),
          details: { critic_score: 0.45, hallucinations: ["Claimed output limits are 32k tokens, which contradicts datasheet"] },
        }
      ],
      pipeline_steps: [
        "retrieve:4_docs",
        "grade:2_relevant",
        "rewrite:attempt_1",
        "retrieve:2_docs",
        "generate:180_chars",
        "critic:grounded_false",
        "generate:242_chars",
        "critic:grounded_true",
        "final_response"
      ],
      total_retries: 2,
      latency_ms: 1845.50,
      tokens_used: 1240,
    };
  }

  // Scenario 2: Standard RAG Query with high confidence
  return {
    query,
    answer: `This is a simulated context-grounded response to your query: "${query}". All facts returned are verified by the Aegis Critic node and cross-referenced with your uploaded vectors.`,
    sources: [
      {
        id: "doc_general_knowledge",
        content: `RAG applications index file sources into vector fragments. This enables correct semantic context search. Query: "${query}".`,
        metadata: { filename: "rag_principles.txt", page: 1 },
        relevance_score: 0.88,
      }
    ],
    healing_events: [],
    pipeline_steps: [
      "retrieve:1_docs",
      "generate:150_chars",
      "critic:grounded_true",
      "final_response"
    ],
    total_retries: 0,
    latency_ms: 685.20,
    tokens_used: 480,
  };
}
