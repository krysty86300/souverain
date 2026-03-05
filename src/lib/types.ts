// ============================================
// Types partagés pour Souverain
// ============================================

export interface UserProfile {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string | null;
  address: string | null;
  sovereigntyScore: number;
  comfortClarity: number;
  comfortControl: number;
  comfortCoverage: number;
  comfortCompliance: number;
  comfortConfidence: number;
  potentialGain: number;
}

export interface DashboardData {
  user: UserProfile;
  potentialGain: number;
  sovereigntyScore: number;
  comfortC5: {
    clarity: number;
    control: number;
    coverage: number;
    compliance: number;
    confidence: number;
  };
  nextCriticalAction: {
    title: string;
    description: string;
    urgency: "high" | "medium" | "low";
    deadline: string | null;
  };
  recentEvents: TimelineEventData[];
  stats: {
    documentsCount: number;
    auditsCompleted: number;
    lettersSent: number;
    pendingActions: number;
  };
}

export interface TimelineEventData {
  id: string;
  title: string;
  description: string | null;
  domain: string;
  severity: string;
  correlationKey: string | null;
  eventDate: string;
}

export interface DocumentData {
  id: string;
  title: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  status: string;
  documentDate: string | null;
  uploadedAt: string;
  documentType: {
    code: string;
    name: string;
    category: string;
  };
}

export interface AuditResult {
  id: string;
  auditType: string;
  status: string;
  score: number | null;
  findings: AuditFinding[];
  startedAt: string;
  completedAt: string | null;
}

export interface AuditFinding {
  mention: string;
  found: boolean;
  details: string;
  severity: "ok" | "warning" | "critical";
}

export interface LetterTemplateData {
  id: string;
  code: string;
  name: string;
  category: string;
  requiredVars: string[];
}

export interface GeneratedLetter {
  id: string;
  recipient: string;
  subject: string;
  body: string;
  status: string;
  generatedAt: string;
  templateName: string;
}
