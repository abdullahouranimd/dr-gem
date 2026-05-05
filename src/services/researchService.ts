import { ai, RESEARCH_MODEL } from '../lib/gemini';

export interface ResearchProgress {
  status: 'idle' | 'planning' | 'searching' | 'synthesizing' | 'completed' | 'error';
  message: string;
  steps: ResearchStep[];
}

export interface ResearchStep {
  id: string;
  label: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  result?: string;
}

export interface ResearchReport {
  title: string;
  summary: string;
  sections: {
    heading: string;
    content: string;
  }[];
  sources: {
    title: string;
    url: string;
  }[];
}

export class ResearchAgent {
  private onUpdate: (progress: ResearchProgress) => void;
  private progress: ResearchProgress = {
    status: 'idle',
    message: '',
    steps: []
  };

  constructor(onUpdate: (progress: ResearchProgress) => void) {
    this.onUpdate = onUpdate;
  }

  private update(patch: Partial<ResearchProgress>) {
    this.progress = { ...this.progress, ...patch };
    this.onUpdate(this.progress);
  }

  async performResearch(query: string) {
    try {
      this.update({ status: 'planning', message: 'Analyzing query and creating research plan...', steps: [] });

      // Step 1: Planning
      const planResponse = await ai.models.generateContent({
        model: RESEARCH_MODEL,
        contents: `I want to perform deep research on: "${query}". 
        Break this down into 3-5 specific research objectives or sub-questions that would provide a comprehensive answer. 
        Return as a JSON list of strings.`,
        config: {
          responseMimeType: "application/json",
          systemInstruction: "You are a research director. Plan thorough investigations."
        }
      });

      const objectives: string[] = JSON.parse(planResponse.text || "[]");
      const initialSteps: ResearchStep[] = objectives.map((obj, i) => ({
        id: `step-${i}`,
        label: obj,
        status: 'pending'
      }));

      this.update({ status: 'searching', message: 'Executing research plan...', steps: initialSteps });

      const findings: string[] = [];

      // Step 2: Recursive Search
      for (let i = 0; i < initialSteps.length; i++) {
        const step = initialSteps[i];
        this.update({
          message: `Investigating: ${step.label}`,
          steps: initialSteps.map((s, idx) => idx === i ? { ...s, status: 'running' } : s)
        });

        const searchResponse = await ai.models.generateContent({
          model: RESEARCH_MODEL,
          contents: `Research objective: ${step.label}. Based on the context of the overall query: ${query}. 
          Provide a detailed factual summary of findings with references where possible.`,
          config: {
            tools: [{ googleSearch: {} }]
          }
        });

        const finding = searchResponse.text || "No specific data found for this section.";
        findings.push(finding);

        initialSteps[i] = { ...step, status: 'completed', result: finding };
        this.update({ steps: [...initialSteps] });
      }

      // Step 3: Synthesis
      this.update({ status: 'synthesizing', message: 'Synthesizing report...' });

      const synthesisResponse = await ai.models.generateContent({
        model: RESEARCH_MODEL,
        contents: `Overall Research Query: ${query}
        
        Raw Findings:
        ${findings.join('\n\n---\n\n')}
        
        Create a comprehensive, professional research report in Markdown. 
        Include:
        1. A clear Title
        2. Executive Summary
        3. Detailed sections for each research objective
        4. Key Takeaways
        5. A "Sources & Recommended Reading" section at the end if applicable.
        Use scientific or investigative tone.`,
        config: {
          systemInstruction: "You are an expert technical writer and researcher. Your reports are objective, detailed, and well-structured."
        }
      });

      this.update({ 
        status: 'completed', 
        message: 'Research complete.',
        result: synthesisResponse.text 
      } as any);

    } catch (error) {
      console.error("Research failed:", error);
      this.update({ status: 'error', message: `Research aborted: ${error instanceof Error ? error.message : 'Unknown error'}` });
    }
  }
}
