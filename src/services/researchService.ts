import { z } from 'zod';
import { ai, RESEARCH_MODEL } from '../lib/gemini';
import { saveJob, type ResearchJob } from '../lib/storage';
import { fetchTavily, fetchOpenAlex, fetchSemanticScholar, fetchPubMed } from './apiClients';

export const QueryClassificationSchema = z.enum([
  'general_research',
  'biomedical_research',
  'patient_specific_medical_advice',
  'grant_project_planning',
  'literature_review'
]);
export type QueryClassification = z.infer<typeof QueryClassificationSchema>;

export const ResearchPlanSchema = z.object({
  clarification: z.string(),
  classification: QueryClassificationSchema,
  objectives: z.array(z.string())
});
export type ResearchPlan = z.infer<typeof ResearchPlanSchema>;

export const SearchQuerySetSchema = z.object({
  queries: z.array(z.string())
});
export type SearchQuerySet = z.infer<typeof SearchQuerySetSchema>;

export const SourceCandidateSchema = z.object({
  url: z.string(),
  title: z.string(),
  snippet: z.string()
});
export type SourceCandidate = z.infer<typeof SourceCandidateSchema>;

export const EvidenceItemSchema = z.object({
  sourceUrl: z.string(),
  fact: z.string(),
  quote: z.string().optional()
});
export type EvidenceItem = z.infer<typeof EvidenceItemSchema>;

export const ClaimSupportSchema = z.object({
  claim: z.string(),
  source: z.object({
    url: z.string(),
    title: z.string()
  }),
  supportQuote: z.string(),
  accessDate: z.string(),
  strength: z.enum(['direct', 'indirect', 'weak', 'unsupported'])
});
export type ClaimSupport = z.infer<typeof ClaimSupportSchema>;

export const CitationSchema = z.object({
  id: z.string(),
  url: z.string(),
  title: z.string()
});
export type Citation = z.infer<typeof CitationSchema>;

export const FinalReportSchema = z.object({
  title: z.string(),
  executiveSummary: z.string(),
  sections: z.array(z.object({
    heading: z.string(),
    content: z.string(),
    claimsSupport: z.array(ClaimSupportSchema)
  })),
  citations: z.array(CitationSchema),
  uncertainClaims: z.array(z.string()).optional()
});
export type FinalReport = z.infer<typeof FinalReportSchema>;

export type PipelineStage = 'idle' | 'clarifying' | 'planning' | 'searching' | 'extracting' | 'verifying' | 'synthesizing' | 'citing' | 'exporting' | 'completed' | 'error';

export interface ResearchProgress {
  status: PipelineStage;
  message: string;
  steps: ResearchStep[];
}

export interface ResearchStep {
  id: string;
  label: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  result?: any;
}

const MODEL_CONFIG = {
  responseMimeType: "application/json",
  thinkingConfig: { thinkingLevel: "HIGH" } as any,
  maxOutputTokens: 32000,
  systemInstruction: "You are a rigorous scientific and medical deep research agent. You output strictly valid JSON matching the exact requested schema."
};

export class ResearchAgent {
  public job: ResearchJob;
  private onUpdate: (job: ResearchJob) => void;

  constructor(job: ResearchJob, onUpdate: (job: ResearchJob) => void) {
    this.job = job;
    this.onUpdate = onUpdate;
  }

  private async update(patch: Partial<ResearchJob>) {
    this.job = { ...this.job, ...patch, updatedAt: Date.now() };
    await saveJob(this.job);
    this.onUpdate(this.job);
  }

  private async updateProgress(patch: Partial<ResearchProgress>) {
    const newProgress = { ...this.job.progress, ...patch };
    await this.update({ progress: newProgress, status: newProgress.status });
  }

  private parseJsonFromText(text: string): any {
    const jsonStr = text.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(jsonStr);
  }

  async resume() {
    try {
      if (['idle', 'clarifying', 'planning'].includes(this.job.status)) {
        await this.runPlan();
      }
      if (['searching', 'extracting'].includes(this.job.status)) {
        await this.runSearchAndExtract();
      }
      if (this.job.status === 'verifying') {
        await this.runVerify();
      }
      if (['synthesizing', 'citing', 'exporting'].includes(this.job.status)) {
        await this.runSynthesizeAndExport();
      }
    } catch (error) {
      console.error("Research failed:", error);
      await this.updateProgress({ status: 'error', message: `Pipeline disruption: ${error instanceof Error ? error.message : 'Unknown error'}` });
    }
  }

  private async runPlan() {
    await this.updateProgress({ status: 'clarifying', message: 'Clarifying query...', steps: [] });
    await this.updateProgress({ status: 'planning', message: 'Structuring research plan...' });
    
    const planRes = await ai.models.generateContent({
      model: RESEARCH_MODEL,
      contents: `Deconstruct this research query: "${this.job.query}". Return JSON matching this structure: { "clarification": string, "classification": "general_research" | "biomedical_research" | "patient_specific_medical_advice" | "grant_project_planning" | "literature_review", "objectives": string[] }`,
      config: MODEL_CONFIG
    });
    
    const planParsed = this.parseJsonFromText(planRes.text || "{}");
    const plan = ResearchPlanSchema.parse(planParsed);

    const steps: ResearchStep[] = plan.objectives.map((obj, i) => ({
      id: `obj-${i}`,
      label: obj,
      status: 'pending'
    }));

    await this.update({ plan });
    await this.updateProgress({ steps, status: 'searching' });
  }

  private async runSearchAndExtract() {
    const plan = this.job.plan;
    if (!plan) throw new Error("Missing plan");

    await this.updateProgress({ status: 'searching', message: 'Initiating recursive deep web searches...' });
    
    let allEvidence: EvidenceItem[] = this.job.evidence || [];
    const steps = [...this.job.progress.steps];

    for (let i = 0; i < plan.objectives.length; i++) {
      if (steps[i].status === 'completed') continue; // Resume logic

      const objective = plan.objectives[i];
      
      await this.updateProgress({ 
        status: 'extracting',
        message: `Grounding specific data for: ${objective}`,
        steps: steps.map((s, idx) => idx === i ? { ...s, status: 'running' } : s)
      });

      let systemPromptExtra = "";
      if (plan.classification === 'biomedical_research' || plan.classification === 'patient_specific_medical_advice' || plan.classification === 'literature_review') {
        systemPromptExtra = `
        Enforce source hierarchy: prefer clinical guidelines, systematic reviews, and RCTs over cohort studies or preprints.
        Pay critical attention to dates of publication.
        Extract Population, Intervention, Comparator, and Outcomes (PICO) if applicable.
        Note any key contraindications or safety caveats.
        `;
      }

      const promptTemplate = (sourceName: string, rawData: string) => `Use the provided raw data from ${sourceName} to fully investigate this objective: "${objective}" as part of the broader research: "${this.job.query}". 
        ${systemPromptExtra}
        Extract specific facts, statistics, and statements. 
        Raw Data: ${rawData}
        Return a JSON object with this exact structure:
        {
          "queries": ["Extract data directly from content, no new queries needed"],
          "evidence": [
             { "sourceUrl": "https://...", "fact": "The specific finding", "quote": "Optional direct quote" }
          ]
        }`;

      try {
        // 1. Google Grounding
        const pGoogle = ai.models.generateContent({
          model: RESEARCH_MODEL,
          contents: `Use google Search to fully investigate this objective: "${objective}" as part of the broader research: "${this.job.query}". 
          ${systemPromptExtra}
          Extract specific facts, statistics, and statements. 
          Return a JSON object with this exact structure:
          {
            "queries": ["string", "string"],
            "evidence": [
               { "sourceUrl": "https://...", "fact": "The specific finding", "quote": "Optional direct quote" }
            ]
          }`,
          config: { ...MODEL_CONFIG, tools: [{ googleSearch: {} }] }
        }).then(r => this.parseJsonFromText(r.text || "{}").evidence || []).catch(e => []);

        // 2. Tavily
        const pTavily = fetchTavily(objective).then(data => {
          if (!data || !data.length) return [];
          return ai.models.generateContent({ model: RESEARCH_MODEL, contents: promptTemplate('Tavily Search', JSON.stringify(data)), config: MODEL_CONFIG })
            .then(r => this.parseJsonFromText(r.text || "{}").evidence || []);
        }).catch(e => []);

        // 3. OpenAlex
        const pOpenAlex = fetchOpenAlex(objective).then(data => {
          if (!data || !data.length) return [];
          return ai.models.generateContent({ model: RESEARCH_MODEL, contents: promptTemplate('OpenAlex', JSON.stringify(data)), config: MODEL_CONFIG })
            .then(r => this.parseJsonFromText(r.text || "{}").evidence || []);
        }).catch(e => []);

        // 4. Semantic Scholar
        const pSemSchol = fetchSemanticScholar(objective).then(data => {
          if (!data || !data.length) return [];
          return ai.models.generateContent({ model: RESEARCH_MODEL, contents: promptTemplate('Semantic Scholar', JSON.stringify(data)), config: MODEL_CONFIG })
            .then(r => this.parseJsonFromText(r.text || "{}").evidence || []);
        }).catch(e => []);

        // 5. PubMed
        const pPubMed = fetchPubMed(objective).then(data => {
          if (!data || (Array.isArray(data) && !data.length)) return [];
          return ai.models.generateContent({ model: RESEARCH_MODEL, contents: promptTemplate('PubMed/NCBI', JSON.stringify(data)), config: MODEL_CONFIG })
            .then(r => this.parseJsonFromText(r.text || "{}").evidence || []);
        }).catch(e => []);

        // Wait for all 5 to complete
        const results = await Promise.all([pGoogle, pTavily, pOpenAlex, pSemSchol, pPubMed]);
        
        // 6. Ensembler LLM
        const combinedRaw = results.flat();
        const ensemblerRes = await ai.models.generateContent({
          model: RESEARCH_MODEL,
          contents: `You are the final Evidence Ensembler. I am providing you with evidence items gathered from 5 distinct sources (Google, Tavily, OpenAlex, Semantic Scholar, PubMed) for the objective: "${objective}".
          Your task is to deduplicate, cross-verify, and consolidate this evidence into a single highly verified JSON list of evidence items. Provide only the most high-confidence, unique facts.
          ${systemPromptExtra}
          Raw Combined Evidence: ${JSON.stringify(combinedRaw)}
          Return JSON matching:
          {
            "queries": ["Ensembled multi-tool queries"],
            "evidence": [
               { "sourceUrl": "https://...", "fact": "The specific finding", "quote": "Optional direct quote" }
            ]
          }`,
          config: MODEL_CONFIG
        });

        const ensemblerParsed = this.parseJsonFromText(ensemblerRes.text || "{}");
        const querySet = SearchQuerySetSchema.parse({ queries: ensemblerParsed.queries || ["Ensembled evidence"] });
        const evidenceArr = z.array(EvidenceItemSchema).parse(ensemblerParsed.evidence || []);
        
        allEvidence.push(...evidenceArr);
        await this.update({ evidence: allEvidence }); // Checkpoint

        steps[i] = { ...steps[i], status: 'completed', result: { queries: querySet, evidence: evidenceArr } };
        await this.updateProgress({ steps: [...steps] });
      } catch (e) {
        console.error("Failed to parse evidence for objective:", objective, e);
        steps[i] = { ...steps[i], status: 'failed' };
        await this.updateProgress({ steps: [...steps] });
      }
    }

    await this.updateProgress({ status: 'verifying' });
  }

  private async runVerify() {
    if (!this.job.evidence) throw new Error("Missing evidence");

    await this.updateProgress({ status: 'verifying', message: 'Performing rigorous citation audit...' });
    
    const verifyRes = await ai.models.generateContent({
      model: RESEARCH_MODEL,
      contents: `Review the following evidence items extracted from web searches. 
      Perform a strictly rigorous **Citation Audit**. Group the evidence into consolidated claims.
      For each claim, evaluate if the evidence directly, indirectly, or weakly supports it. If a claim has no real support, mark it unsupported.
      
      Return JSON object with exactly this structure:
      {
        "verifiedClaims": [
          {
            "claim": "The specific factual statement",
            "source": { "url": "url from evidence", "title": "source title or domain" },
            "supportQuote": "Exact quote or strong summary from the evidence",
            "accessDate": "${new Date().toISOString().split('T')[0]}",
            "strength": "direct" | "indirect" | "weak" | "unsupported"
          }
        ],
        "unsupportedClaims": [ "statement 1", "statement 2" ]
      }
      
      Evidence: ${JSON.stringify(this.job.evidence)}`,
      config: MODEL_CONFIG
    });

    const verifyParsed = this.parseJsonFromText(verifyRes.text || "{}");
    const verifiedClaims = z.array(ClaimSupportSchema).parse(verifyParsed.verifiedClaims || []);
    const unsupportedClaims = z.array(z.string()).parse(verifyParsed.unsupportedClaims || []);

    await this.update({ verifiedClaims, unsupportedClaims });
    await this.updateProgress({ status: 'synthesizing' });
  }

  private async runSynthesizeAndExport() {
    if (!this.job.verifiedClaims) throw new Error("Missing verified claims");

    const plan = this.job.plan;
    if (!plan) throw new Error("Missing plan");

    await this.updateProgress({ status: 'synthesizing', message: 'Synthesizing verified claims into final structure...' });
    
    let synthesisPromptExtra = "";
    if (plan.classification === 'biomedical_research' || plan.classification === 'literature_review') {
      synthesisPromptExtra = `
      Because this is a biomedical query, you MUST structure your sections to include:
      - A PICO summary (Population, Intervention, Comparator, Outcome) if applicable.
      - An evidence table summary.
      - Limitations of the current evidence.
      - Clinical applicability and research gaps.
      `;
    } else if (plan.classification === 'patient_specific_medical_advice') {
      synthesisPromptExtra = `
      CRITICAL: Because this query appears to be patient-specific medical advice, you MUST dedicate a section heavily warning the user that this is NOT clinical advice, and include any relevant contraindications or safety caveats.
      Include a "Not Clinical Advice" warning section.
      `;
    }

    const synthesizeRes = await ai.models.generateContent({
      model: RESEARCH_MODEL,
      contents: `Using these verified claims, synthesize a comprehensive Final Report for the query: "${this.job.query}".
      Create a title, executive summary, sections with detailed paragraphs, and a citation list.
      ${synthesisPromptExtra}
      
      Every section MUST include its relevant 'claimsSupport' array (copy the exact verified claim objects that support that section).
      If 'unsupportedClaims' are contextually important, include them in 'uncertainClaims'.
      
      Important: Every piece of data MUST be cited using inline citation markers like [1][2] which map exactly to the provided citations list 'id' field.
      
      Verified Claims: ${JSON.stringify(this.job.verifiedClaims)}
      Unsupported Claims: ${JSON.stringify(this.job.unsupportedClaims)}
      
      Return JSON with exact structure:
      {
        "title": "string",
        "executiveSummary": "string",
        "sections": [ { "heading": "string", "content": "string", "claimsSupport": [ /* matched verified claim objects */ ] } ],
        "citations": [ { "id": "[1]", "url": "string", "title": "string" } ],
        "uncertainClaims": ["string"]
      }`,
      config: MODEL_CONFIG
    });

    await this.updateProgress({ status: 'citing', message: 'Resolving references and building evidence tables...' });
    const reportParsed = this.parseJsonFromText(synthesizeRes.text || "{}");
    const finalReportJson = FinalReportSchema.parse(reportParsed);

    await this.updateProgress({ status: 'exporting', message: 'Generating report artifact...' });
    
    const markdown = `
# ${finalReportJson.title}
> **Executive Summary**
> ${finalReportJson.executiveSummary}

${finalReportJson.sections.map(s => `## ${s.heading}\n${s.content}\n`).join('\n')}

---
**Citations:**
${finalReportJson.citations.map(c => `${c.id} [${c.title}](${c.url})`).join('\n')}
    `.trim();

    await this.update({ finalReport: finalReportJson, markdown });
    
    await this.updateProgress({ 
      status: 'completed', 
      message: 'Research successfully finalized.'
    });
  }
}


