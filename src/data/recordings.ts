// 2026 virtual recordings, added in December 2026, after the archive was frozen.
// They live in code (not in Sanity's `youtube` field) so the change is reviewed in a
// PR and the archive doesn't depend on later edits to the `summit` dataset.
//
// Keyed by the Sanity `event` _id. The first video replaces `youtube`; any further
// videos (the Seqera Product Keynote has several segments) render below it.
// Sources: playlist "Nextflow Summit 2026 Virtual" (PLAgeqHCniq9k) and, for talks
// not in that playlist yet, the Nextflow channel's uploads.

export type Recording = { id: string; title: string };

export const RECORDINGS: Record<string, Recording[]> = {
  // Seqera Product Keynote
  '111e45b0-9800-4d80-a106-9dd419b9e754': [
    { id: 'THLbOzspcOo', title: "Evan Floden: What's new in Seqera Platform" },
    { id: '9ju_OMDcfCo', title: 'Introducing Nextflow Frontier: A Recursive, Closed-loop Discovery System' },
    { id: 'Pj23zzsFNzc', title: 'Sasha Dagayev: Two years of AI at Seqera, and where agents go next' },
    { id: '90bWJ4tjAUw', title: 'Drew DiPalma: From Data to Analysis, Faster' },
    { id: 'eyE83cazh2k', title: 'Michael Tansini: Seqera Intelligent Compute' },
  ],
  // Nextflow Keynote
  'd17e9cb1-8153-47dc-bebc-b94b2af631c4': [
    { id: 'DKzLFf_4l8o', title: "Ben Sherman: What's new in Nextflow 26.10" },
  ],
  // From Bottleneck to Benchmark: scaling Bioinformatics at ALLOX
  '33e0b30c-de9a-48e3-8e59-3b9318f214d4': [
    { id: 'h0-020FxY88', title: 'ALLOX and Nextflow Frontier: Predicting How Mutations Change Protein Binding' },
  ],
  'a55b82c9-2238-4431-9149-a57b77debdfc': [
    { id: 'jcl_q6howp4', title: 'Daniel Fabian: Leveraging Nextflow to Advance Therapeutic Molecule Manufacturing Solutions' },
  ],
  'fb840a4a-2e16-4d38-a043-de9c2db7af5c': [
    { id: 'BwcPyJKqDk4', title: 'Albert Palleja Caro: Multiomics Data Infrastructure for Reproducible & Scalable Biofoundry Research' },
  ],
  'c56003c8-fec5-4ec3-a41c-d87b77fcfd9e': [
    { id: 'dds5RqXCN_g', title: 'Matthew Gordon: How the Anthony Nolan Research Institute uses Nextflow for sequencing analysis' },
  ],
  '6bef09fb-edeb-431a-9986-02ecaf3448f9': [
    { id: 'miITKHJK13I', title: 'Ziad Al Bkhetan: Nextflow Across Australian BioCommons: Training, Services and Community' },
  ],
  'ef865c0a-16a8-4e23-9f15-c252d83132c3': [
    { id: 'ZavIDnh74f4', title: 'Jose Espejo Valle-Inclan: Scaling Pancreatic Cancer Genomics with Nextflow' },
  ],
  '03ce965f-7c49-4e97-bb0c-bd1151647852': [
    { id: 'P3_YRD-RemY', title: 'Barbara Novak: NASA GeneLab Workflows: Using Nextflow to Enable Processing Across Platforms' },
  ],
  // Not in the playlist yet; from the Nextflow channel uploads.
  '8f1a5fbb-ae99-40f9-a4cf-fd0543051990': [
    { id: 'Rhxa77B3J1w', title: 'Hongo Koffi Anderson: PlastizymeFinder: a pipeline for predicting plastic-degrading enzymes' },
  ],
  '3029decc-c6ca-48e8-ad84-10bb9b33561f': [
    { id: 'zEul_XSrTOY', title: 'Simon Jeanneau: HTTM: bringing genome-wide digenic interaction screens to nf-core' },
  ],
  '1ed62a69-ca87-4ef2-b52d-70ce4651a860': [
    { id: 'b6VLYLahbiA', title: 'Maxime Garcia: Building a Unified Genomics Pipeline Ecosystem at Core Facilities' },
  ],
  'df3924c9-cf83-4776-9e0c-197ca0006797': [
    { id: '8_8mqV8-n1E', title: 'Fernando Falat: IS Sentinel: detecting novel insertion sequence elements in bacterial genomes' },
  ],
  '0277510c-e22b-4146-a5a0-b352932ea2f0': [
    { id: '0JRZMkscXqQ', title: 'Carlos Ruiz: CBRA: A community-driven bioinformatics infrastructure for standardized rare disease diagnostics' },
  ],
  '807a9d78-ceab-4d21-83a0-0d3a9047ef8d': [
    { id: 'zoLgnXcYT68', title: 'Dhvnit Mehta: ONT Long-Read NGS detects SARS-CoV-2 Variants via Wastewater-based epidemiology' },
  ],
  '4d479c83-65e2-4586-bc8d-779f8850ec69': [
    { id: 'E5JgE5zNYKM', title: 'William Gardner: Needles in the Metagenomic Haystack: Environmental Pathogen Detection with Nextflow' },
  ],
  '9983e601-bf46-4d3e-90fc-11747565ae57': [
    { id: 'tLRhdFN18EA', title: 'Daniel Garbozo: Plastier: A Nextflow Pipeline for Confidence-Calibrated Plasmid–Chromosome Assignment' },
  ],
  '0f53df5d-c884-4b25-8c7d-feff579486ae': [
    { id: 'Pu8BsSgRegs', title: 'Ben Elsworth: Processing genetic data at Our Future Health' },
  ],
  'd89e6909-8b2c-4380-b762-bb623008554f': [
    { id: 'w4ngUUlciSY', title: 'Abdoallah Sharaf: GeneForge v2.1 A Comprehensive Nextflow Pipeline for Eukaryotic Genome Annotation' },
  ],
  '8d7d01cb-8885-4260-b82b-b7004dcea0ef': [
    { id: 'PbR8avx9oJA', title: 'Suleyman Ucuncuoglu: Scaling Upstream Genomics Analysis with Nextflow and Seqera Platform' },
  ],
};

/** Adds the recordings above to an event: `youtube` = first video, `recordings` = all. */
export function withRecordings<T extends { _id?: string; youtube?: string }>(
  event: T,
): T & { recordings?: Recording[] } {
  const recordings = event?._id ? RECORDINGS[event._id] : undefined;
  if (!recordings?.length) return event;
  return { ...event, youtube: recordings[0].id, recordings };
}
