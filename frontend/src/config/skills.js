import {
  FileSearch,
  Users,
  Building2,
  FilePenLine,
  ShieldCheck,
  MessageSquare,
} from "lucide-react";

export const skills = [
  {
    id: "rfp_analyzer",
    name: "RFP Analyzer",
    description:
      "Extract project requirements, evaluation criteria, qualifications and submission risks.",
    icon: FileSearch,
    color: "blue",
    path: "/skills/rfp_analyzer",
    category: "Procurement",
    prompt:
      "Analyze RFP-2026-014 for the Brookfield Avenue Corridor Improvements. Identify requirements, evaluation criteria, personnel qualifications and submission risks.",
  },
  {
    id: "personnel_matcher",
    name: "Personnel Matcher",
    description:
      "Identify qualified engineering personnel and uncover credential gaps.",
    icon: Users,
    color: "teal",
    path: "/skills/personnel_matcher",
    category: "Resource Planning",
    prompt:
      "Match available engineering personnel against the requirements of RFP-2026-014. Identify experience, licensing and certification gaps.",
  },
  {
    id: "project_matcher",
    name: "Project Matcher",
    description:
      "Discover relevant historical projects to strengthen technical proposals.",
    icon: Building2,
    color: "violet",
    path: "/skills/project_matcher",
    category: "Experience",
    prompt:
      "Identify and rank the most relevant historical projects for the Brookfield Avenue Corridor Improvements RFP. Explain their relevance using supporting evidence.",
  },
  {
    id: "proposal_generator",
    name: "Proposal Generator",
    description:
      "Generate structured, evidence-based technical proposal drafts.",
    icon: FilePenLine,
    color: "blue",
    path: "/skills/proposal_generator",
    category: "Document Generation",
    prompt:
      "Generate a concise technical proposal for RFP-2026-014 on behalf of Crestline Civil Engineering. Include all ten mandatory sections, source citations and qualification gaps. Limit the proposal to 800-1000 words. Label it DRAFT - FOR HUMAN REVIEW.",
  },
  {
    id: "compliance_auditor",
    name: "Compliance Auditor",
    description:
      "Review proposal compliance, qualification gaps and submission readiness.",
    icon: ShieldCheck,
    color: "amber",
    path: "/skills/compliance_auditor",
    category: "Quality Assurance",
    prompt:
      "Audit the supplied proposal against RFP-2026-014. Identify missing requirements, unsupported claims and qualification gaps. Provide prioritized corrective actions and a readiness assessment.",
  },
];

export const knowledgeAssistant = {
  id: "knowledge_assistant",
  name: "Knowledge Assistant",
  description:
    "Ask questions across internal engineering documents with evidence-based citations.",
  icon: MessageSquare,
  color: "teal",
  path: "/assistant",
  category: "Knowledge Intelligence",
};

export const allTools = [
  ...skills,
  knowledgeAssistant,
];