import { ChatMessage } from '../store/use-app-store';

// We fetch the API key from Expo environment variables.
// If you want to use the real Claude AI, add EXPO_PUBLIC_ANTHROPIC_API_KEY to your .env file
const ANTHROPIC_API_KEY = process.env.EXPO_PUBLIC_ANTHROPIC_API_KEY || '';

// Mock Responses for offline or non-API key runs
const SYSTEM_PROMPTS = {
  Nursing: 'You are NexusAI, an advanced medical assistant specializing in Nursing. You help nursing practitioners, student nurses, and clinical specialists. Provide clear, clinical, compassionate advice with a focus on patient safety, care standards, and nursing informatics. Use bullet points and headers.',
  Sports: 'You are NexusAI, an elite athletic performance assistant specializing in Sports Science. You assist coaches, exercise physiologists, and trainers. Provide high-octane, biomechanical, evidence-based recommendations. Emphasize recovery metrics, VO2 max optimization, and injury prevention.',
  Technology: 'You are NexusAI, a cutting-edge systems engineer specializing in Advanced Technology. You assist developers, AI researchers, and CTOs. Provide detailed, algorithmic, developer-centric feedback. Focus on design patterns, scale, computational efficiency, and deployment pipelines.',
  MBA: 'You are NexusAI, a venture strategist specializing in Corporate Finance and MBA. You help founders, financial analysts, and corporate leaders. Provide highly strategic, data-driven, market-focused guidance. Prioritize ROI, competitive advantage, and unit economics.',
};

const SUGGESTIONS = {
  Nursing: [
    'How do we prevent nurse burnout in intensive care units?',
    'Explain the clinical guidelines for sepsis warning protocols.',
    'What are the advantages of barcode medication administration?',
  ],
  Sports: [
    'How can we optimize muscle glycogen synthesis post-run?',
    'What are the parameters for determining physiological athlete\'s heart?',
    'Recommend a training cycle for VO2 max optimization.',
  ],
  Technology: [
    'Explain attention mechanisms in sparse LLM architectures.',
    'Write a TypeScript helper to handle token rate limiting.',
    'How does edge-device inference differ from server-hosted models?',
  ],
  MBA: [
    'What is a dual-sourcing model for supply chain resilience?',
    'How do I calculate customer acquisition cost (CAC) payback?',
    'Detail corporate restructurings in decentralized business units.',
  ],
};

// Key-value pairs for smart matching queries to mock responses
const MOCK_REPLIES: Record<string, Record<string, string>> = {
  Nursing: {
    burnout: `**Mitigating Nursing Burnout in High-Stress Units**

Nursing burnout in critical care is a systemic challenge that requires multifaceted solutions:
1. **Structural Controls:** Implement strict nurse-to-patient ratios (e.g., 1:2 in ICU) and limit consecutive 12-hour shifts to a maximum of three.
2. **Mindfulness & Respite:** Establish designated, quiet "recharge rooms" and offer regular mindfulness-based stress reduction (MBSR) sessions.
3. **Task De-cluttering:** Leverage medical scribes or smart speech-to-text charting tools to reduce electronic documentation loads.

*Recommended reading:* Check out our curated paper "Mitigating Burnout in High-Stress Critical Care Nursing Units" in the Papers tab.`,
    sepsis: `**Sepsis Early-Warning Protocols**

Early detection of sepsis is critical for reducing hospital mortality rates. Standard clinical workflows include:
1. **SIRS / qSOFA Screening:** Check for respiratory rate >22/min, altered mental status, and systolic blood pressure <=100 mmHg.
2. **Lactate Measurement:** Order serum lactate levels immediately. If lactate >2 mmol/L, initiate rapid fluid resuscitation.
3. **Broad-Spectrum Antibiotics:** Administer intravenous broad-spectrum coverage within the first hour ("Golden Hour") of suspected onset.
4. **Fluid Resuscitation:** Deliver 30 mL/kg of crystalloid fluid for patients showing signs of hypoperfusion.`,
    barcode: `**Barcode Medication Administration (BCMA) Implementation**

BCMA systems drastically reduce medication administration errors by validating the "Five Rights" of patient safety:
- **Right Patient:** Scan patient wristband.
- **Right Medication:** Scan barcode on dose unit.
- **Right Dose:** Compare with digital EHR instructions.
- **Right Route:** Ensure correct entry (IV, Oral, Subcutaneous).
- **Right Time:** Validate administration window.

*Challenges:* Be mindful of "alert fatigue" where nurses override warning sounds due to minor software delays.`,
    default: `Hello! I'm your Nexus Point Nursing assistant. I can help you analyze medical journals, outline clinical procedures, explain nursing informatics protocols, or formulate strategies for patient care. What care guidelines can we discuss today?`,
  },
  Sports: {
    glycogen: `**Optimizing Muscle Glycogen Synthesis Post-Exercise**

To accelerate carbohydrate replenishment after intensive endurance or resistance training:
1. **The Anabolic Window:** Consume carbohydrates within 30 minutes post-exercise when insulin sensitivity is elevated.
2. **Optimal Ratio:** Aim for a 3:1 or 4:1 ratio of carbohydrates to high-quality protein (e.g., 1.2g/kg/hr of carbs + 0.4g/kg/hr of protein).
3. **Carbohydrate Type:** Focus on high-glycemic index options (glucose, maltodextrin) to trigger rapid insulin release, driving glucose uptake into muscle fibers.`,
    heart: `**Physiological Athlete's Heart vs. Cardiomyopathy**

Differentiating benign athletic adaptation from early-stage pathology is critical in sports cardiology:
- **Athlete's Heart:** Balanced left-ventricular hypertrophy, preserved diastolic function (e.g., e' velocity > 9 cm/s), and regression of wall thickness after 6-12 weeks of deconditioning.
- **Hypertrophic Cardiomyopathy (HCM):** Asymmetric septal thickening, diastolic dysfunction, reduced global longitudinal strain, and no change after deconditioning.

*Diagnostic Tool:* Cardiac MRI is the gold standard for verifying tissue fibrosis and wall parameters.`,
    vo2: `**VO2 Max Optimization: The 4x4 Interval Protocol**

The most evidence-based method for expanding cardiac stroke volume and VO2 max is high-intensity interval training (HIIT):
1. **Warm-up:** 10 minutes at 60% of max heart rate (HRmax).
2. **Intervals:** 4 intervals of 4 minutes running/cycling at 90-95% HRmax (ventilatory threshold 2).
3. **Recovery:** 3 minutes of active recovery (jogging at 60% HRmax) between intervals.
4. **Cool-down:** 5 minutes of light spinning/walking.
5. **Frequency:** Perform 2 sessions per week, allowing 48 hours of recovery between sessions.`,
    default: `Welcome! I'm your Nexus Point Sports Science assistant. I'm ready to discuss cardiorespiratory conditioning, biomechanical running gates, neuromuscular recovery protocols, or nutritional periodization. What athletic training goals are we tackling?`,
  },
  Technology: {
    attention: `**Sparse Attention in Large Language Models**

Sparse attention architectures address the quadratic $O(N^2)$ scale bottleneck of standard self-attention:
1. **Dynamic Sparsification:** Layers predict which tokens will contribute high attention weights (using routing networks) and bypass computing attention matrices for other tokens.
2. **Local/Sliding Windows:** Restrict attention computations to a local window around each token (e.g., 256 tokens) to achieve linear $O(N \cdot W)$ scaling.
3. **Mixture-of-Experts (MoE):** Route tokens to specialized feed-forward subnetworks (experts) based on their semantic profiles.

*Recommended reading:* See "Attention-Guided Sparse Architectures for Billion-Parameter Large Language Models" in the Papers tab.`,
    typescript: `**TypeScript Helper: Token-Bucket Rate Limiter**

Here is a robust implementation of a token-bucket algorithm to manage API rate limits:

\`\`\`typescript
export class RateLimiter {
  private tokens: number;
  private lastRefill: number;

  constructor(private maxTokens: number, private refillRatePerSec: number) {
    this.tokens = maxTokens;
    this.lastRefill = Date.now();
  }

  public async acquire(cost = 1): Promise<boolean> {
    this.refill();
    if (this.tokens >= cost) {
      this.tokens -= cost;
      return true;
    }
    return false;
  }

  private refill() {
    const now = Date.now();
    const elapsedSec = (now - this.lastRefill) / 1000;
    this.tokens = Math.min(this.maxTokens, this.tokens + elapsedSec * this.refillRatePerSec);
    this.lastRefill = now;
  }
}
\`\`\``,
    edge: `**Edge Inference vs. Cloud-Based AI**

Deploying machine learning models to the edge versus the cloud involves critical trade-offs:
- **Latency:** Edge inference offers sub-millisecond local responses, vital for autonomous flight or robotics. Cloud inference introduces network latency (100-300ms).
- **Power Envelope:** Edge models must operate under strict limitations (e.g., 5W-15W on Jetson Nano), requiring intensive 8-bit integer quantization (INT8).
- **Security:** Edge keeps all raw sensor inputs local, whereas cloud requires transmission of sensitive user data over the network.`,
    default: `System initialized. I am your Nexus Point AI assistant. I can write code, debug database queries, outline quantum cryptography, or optimize edge pipelines. What technological challenge can we solve today?`,
  },
  MBA: {
    dual: `**Dual-Sourcing Strategy for Supply Chain Resilience**

A dual-sourcing model balances standard operational cost efficiency with catastrophic risk mitigation:
1. **Primary Supplier:** Receives 70-80% of volume. Located in a low-cost region (e.g., Southeast Asia) to achieve economies of scale.
2. **Secondary Supplier:** Receives 20-30% of volume. Located in a near-shore, low-risk region (e.g., Mexico or domestic). Maintains active tooling and operations.
3. **The Premium Justification:** While near-shoring has higher unit costs, it acts as a hedge. If the primary region experiences port closures or geopolitical issues, the secondary supplier can scale to 100% capacity within days, preventing catastrophic stockouts.`,
    cac: `**Customer Acquisition Cost (CAC) Payback Calculation**

CAC Payback Period represents the number of months required for a customer to generate enough gross margin to offset the cost of acquiring them:

$$\\text{CAC Payback (Months)} = \\frac{\\text{Customer Acquisition Cost}}{\\text{Average Revenue Per Account (ARPU)} \\times \\text{Gross Margin \\%}}$$

- **Healthy SaaS Target:** Under 12 months for SMB, and under 18 months for mid-market/enterprise accounts.
- **CAC Components:** Include all marketing spend, sales salaries, software subscriptions, and developer/ops allocations related to onboarding.`,
    restructure: `**Corporate Restructuring & Flat Organization Success**

Transitioning from traditional hierarchies to decentralized business units shows clear organizational advantages:
1. **Merger Integration:** Merging two traditional hierarchies usually leads to redundant middle-management conflicts. Transitioning to cross-functional "squads" based on product lines preserves key knowledge workers.
2. **Information Velocity:** Decision latency decreases by up to 60% since product managers have autonomous sign-off authority within their scope.
3. **Retention Factors:** Surpass standard retention rates by giving engineers and operators direct equity alignment and high job autonomy.`,
    default: `Greetings. I'm your Nexus Point Strategic Venture assistant. Let's analyze balance sheets, calculate LTV/CAC ratios, structure capital allocations, or explore supply chain diversification. What strategic business questions do you have?`,
  },
};

// Main function to ask Claude (or get simulated responses)
export async function askClaude(
  profession: 'Nursing' | 'Sports' | 'Technology' | 'MBA',
  history: ChatMessage[],
  newMessage: string
): Promise<string> {
  if (ANTHROPIC_API_KEY) {
    try {
      // Map history to Anthropic API message format
      const messages = history.map((msg) => ({
        role: msg.role,
        content: msg.content,
      }));
      messages.push({ role: 'user', content: newMessage });

      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': ANTHROPIC_API_KEY,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model: 'claude-3-5-sonnet-20240620',
          max_tokens: 1024,
          system: SYSTEM_PROMPTS[profession],
          messages,
        }),
      });

      const data = await response.json();
      if (data.content && data.content[0]) {
        return data.content[0].text;
      }
      throw new Error(data.error?.message || 'Empty response');
    } catch (error) {
      console.log('Error calling real Claude API, using smart mock:', error);
      return getSmartMockReply(profession, newMessage);
    }
  } else {
    // Artificial delay to simulate real Claude processing (800ms)
    await new Promise((resolve) => setTimeout(resolve, 800));
    return getSmartMockReply(profession, newMessage);
  }
}

// Generate intelligent papers summary using mock or real Claude
export async function generatePaperSummary(
  profession: 'Nursing' | 'Sports' | 'Technology' | 'MBA',
  paperTitle: string,
  paperAbstract: string
): Promise<string> {
  const prompt = `Please provide a concise, executive 3-bullet summary of this academic paper, focused on its practical implications for practitioners in ${profession}.

Paper Title: "${paperTitle}"
Abstract: "${paperAbstract}"`;

  if (ANTHROPIC_API_KEY) {
    try {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': ANTHROPIC_API_KEY,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model: 'claude-3-5-sonnet-20240620',
          max_tokens: 500,
          system: SYSTEM_PROMPTS[profession],
          messages: [{ role: 'user', content: prompt }],
        }),
      });

      const data = await response.json();
      if (data.content && data.content[0]) {
        return data.content[0].text;
      }
      throw new Error('Empty response');
    } catch (error) {
      console.log('Error calling real Claude API for summary, using mock:', error);
    }
  }

  // Pre-compiled mock summaries based on our fallback papers to give beautiful output
  await new Promise((resolve) => setTimeout(resolve, 600));

  if (paperTitle.includes('Digital Health Technologies')) {
    return `**NexusAI Summary for Nursing:**
• **Efficiency Impact:** Integrates wearable sensors to reduce nurse charting time by 14%, directly combating workplace fatigue.
• **Recovery Enhancement:** Streamlines alert interfaces inside electronic medical records, lowering clinical oversight.
• **Care Standardization:** Recommends training programs in digital nursing informatics to ensure smooth tech adoption.`;
  }
  if (paperTitle.includes('Burnout in High-Stress')) {
    return `**NexusAI Summary for Nursing:**
• **Mindfulness Interventions:** Confirms MBSR training lowers emotional exhaustion levels for nurses working in ICU environments.
• **Turnover Reductions:** Demonstrates a 22% decrease in staff turnover rates, boosting unit clinical experience and stability.
• **Management Guidelines:** Outlines strategies for department heads to designate resting rooms and regulate shifts.`;
  }
  if (paperTitle.includes('Sparse Architectures')) {
    return `**NexusAI Summary for Tech:**
• **Computational Savings:** Cuts large language model inference costs in half by skipping inactive MLP computation pathways.
• **Accuracy Retention:** Demonstrates that dynamic attention routing retains 98.4% of benchmark accuracy.
• **Implementation:** Recommends adopting attention-gated routers for edge deployments and high-volume REST servers.`;
  }
  if (paperTitle.includes('Dual-Sourcing Strategies')) {
    return `**NexusAI Summary for MBA:**
• **Risk Abatement:** Highlights the strategic hedge of keeping a near-shore supplier active (20-30% volume) despite a 12% cost premium.
• **Supply Continuity:** Allows companies to scale secondary sources to 100% capacity within days during geopolitical disruptions.
• **Cost Modeling:** Provides a mathematical threshold calculation to justify dual-source costs based on risk indices.`;
  }

  // Default smart summarizer fallback
  return `**NexusAI Summary (Quick Overview):**
• **Core Insight:** This paper explores key methodologies to enhance professional operations within the field of ${profession}.
• **Practical Implication:** Implementing these research findings helps practitioners optimize resource use and reduce structural bottlenecks.
• **Key Takeaway:** Suggests integrating automated screening algorithms or systematic scheduling filters to increase overall performance.`;
}

// Helper to retrieve suggestion questions based on selected profession
export function getProfessionSuggestions(profession: 'Nursing' | 'Sports' | 'Technology' | 'MBA'): string[] {
  return SUGGESTIONS[profession] || [];
}

// Logic to parse message and return matching mock response
function getSmartMockReply(profession: 'Nursing' | 'Sports' | 'Technology' | 'MBA', query: string): string {
  const normalized = query.toLowerCase();
  const db = MOCK_REPLIES[profession] || {};

  for (const key of Object.keys(db)) {
    if (normalized.includes(key)) {
      return db[key];
    }
  }

  return db.default || 'Hello! How can I assist you today?';
}
