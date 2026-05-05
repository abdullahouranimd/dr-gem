# Dr-Gem 🧬

**Auditable Deep Research & Evidence Extraction Protocol**

![Dr-Gem Architecture](https://via.placeholder.com/1000x400/141414/ffffff?text=Dr-Gem+Dashboard)

## Why This Exists

Generic AI chat models provide generalized answers, often lacking in deep scientific rigor, and are prone to hallucinations without verifiable citations. 

**Dr-Gem** was built to solve this by providing:
*   **Auditable Deep Research**: Every data point is traced back to a specific search grounding constraint.
*   **Evidence Extraction**: Auto-compiles specific metrics, statistics, and findings from deep-web sources.
*   **Citation Verification**: Directly links findings to specific primary digital nodes.
*   **Medical & Scientific Rigor**: Optimized for complex scientific, bio-tech, and pharmaceutical research domains. 

> ⚠️ **DISCLAIMER:** Dr-Gem is a research assistant tool designed to assist professionals in parsing publicly available research. It is **NOT** clinical decision software. Do not use this tool for medical diagnosis, treatment planning, or direct patient care.

## Problem Statement & Target Users

*   **The Problem**: Researchers, biotech analysts, and scientific journalists spend hundreds of hours searching, parsing, and synthesizing complex information across highly technical domains. Existing LLM workflows lack the recursive depth and structural rigidity required for high-stakes intelligence gathering.
*   **Target Users**: Bio-tech investment analysts, grant-writers, academic researchers, and life-sciences strategists who need rigorous, verified data extraction without the noise of generic chat interfaces.

## Example Workflow

1.  **Objective Input**: User inputs a high-level systemic query (e.g., *"Impact of synthetic biology on pharmaceutical manufacturing costs 2024-2030"*).
2.  **Autonomous Breakdown**: Dr-Gem deconstructs the query into 3-5 hyper-specific research nodes.
3.  **Recursive Grounding**: The engine performs independent concurrent grounding searches using the Gemini Search tool for each node.
4.  **Evidence Synthesis**: Deep analysis merges findings, extracts conflicting evidence, and synthesizes a master report.
5.  **Export & Audit**: User exports the timeline in PDF/Markdown and verifies individual nodes against cited entities.

## Architecture 

```mermaid
graph TD
    A[User Query] --> B{Node Planner - LLM}
    B -->|Objective 1| C(Grounding Engine)
    B -->|Objective 2| D(Grounding Engine)
    B -->|Objective N| E(Grounding Engine)
    C --> F[Raw Data Node]
    D --> G[Raw Data Node]
    E --> H[Raw Data Node]
    F --> I[Synthesis Matrix - LLM]
    G --> I
    H --> I
    I --> J(Executive Report + Citations)
    J --> K[PDF / Markdown Export]
```

## Example Generated Report

**Query:** *Epigenetic clocks and their validity in measuring biological age vs chronological age.*

> ### Executive Intelligence Summary
> Synthesis of recent peer-reviewed findings indicates that first-generation epigenetic clocks (e.g., Horvath's) showed high correlation with chronological age (r = 0.96) but lacked predictive power for age-related morbidities. Second-generation clocks (GrimAge, PhenoAge) have shifted focus...
> 
> ### Critical Vulnerabilities Identified
> *   Tissue-specific variability alters clock acceleration metrics by up to 14%.
> *   Lack of standardized multi-omics integration in longitudinal clinical trials.
> 
> *Citations:*
> 1. [S-01] "Second-generation epigenetic clocks" - Nature Aging (2023)
> 2. [S-02] In-vivo biomarker tracking - Cell (2024)

## Demo / UI Preview

*(Placeholders for actual GIF / Screenshots)*
*   👉 **[GIF: Initiating a Deep Research Task]**
*   👉 **[Screenshot: Live Pipeline Execution Console]**
*   👉 **[Screenshot: Exporting and Saving PDF Reports]**

## Limitations

*   **Real-time Paywalls**: Grounding tools rely on publicly indexed data. Papers behind strict academic paywalls are analyzed via abstracts unless openly available (e.g., PubMed PMC).
*   **Latency**: Deep recursive searches are compute/time-intensive. A complex query may take 15-45 seconds to synthesize fully.
*   **Context Windows**: Synthesis is bound by the model's output limits; highly expansive queries force brevity.

## Roadmap

- [x] Integrate Google Search Grounding natively inside Gemini
- [x] Local storage of historical archives
- [x] Markdown and PDF generation pipelines
- [ ] Add direct PubMed API extraction integration for rigorous Medical verification
- [ ] Multi-agent "Debate" mode for handling conflicting clinical trial data
- [ ] Uploadable PDF context bounds (Chat with local papers + web)
