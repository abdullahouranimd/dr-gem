import { openDB, DBSchema } from 'idb';
import type { PipelineStage, ResearchPlan, EvidenceItem, ClaimSupport, FinalReport, ResearchProgress } from '../services/researchService';

export interface ResearchJob {
  id: string;
  query: string;
  createdAt: number;
  updatedAt: number;
  status: PipelineStage;
  progress: ResearchProgress;
  
  // Intermediates
  plan?: ResearchPlan;
  evidence?: EvidenceItem[];
  verifiedClaims?: ClaimSupport[];
  unsupportedClaims?: string[];
  finalReport?: FinalReport;
  markdown?: string;
  error?: string;
}

interface DrGemDB extends DBSchema {
  jobs: {
    key: string;
    value: ResearchJob;
    indexes: {
      'by-updated': number;
    };
  };
}

const dbPromise = openDB<DrGemDB>('dr_gem_db', 1, {
  upgrade(db) {
    const store = db.createObjectStore('jobs', { keyPath: 'id' });
    store.createIndex('by-updated', 'updatedAt');
  },
});

export const saveJob = async (job: ResearchJob) => {
  const db = await dbPromise;
  await db.put('jobs', job);
};

export const getJobs = async (): Promise<ResearchJob[]> => {
  const db = await dbPromise;
  const jobs = await db.getAllFromIndex('jobs', 'by-updated');
  return jobs.reverse(); // Newest first
};

export const getJob = async (id: string): Promise<ResearchJob | undefined> => {
  const db = await dbPromise;
  return db.get('jobs', id);
};

export const deleteJob = async (id: string) => {
  const db = await dbPromise;
  await db.delete('jobs', id);
};

