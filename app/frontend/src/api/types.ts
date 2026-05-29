export type ApiResult<T> = {
  ok: boolean;
  data?: T;
  error?: string;
};

export type Health = {
  ok: boolean;
  name: string;
  version: string;
  port: number;
  root: string;
  desktopOutputDir: string;
  databasePath: string;
  counts: {
    sources: number;
    candidates: number;
    articles: number;
    tasks: number;
  };
};

export type SourceType =
  | "government"
  | "association"
  | "industry_media"
  | "member_company"
  | "standard_certification"
  | "tender_project"
  | "research_report"
  | "wechat"
  | "overseas"
  | "manual";

export type CrawlMethod = "fetch" | "browser" | "manual" | "pdf" | "external";

export type HealthStatus = "unknown" | "ok" | "warning" | "failed" | "manual_required";

export type ContentColumn =
  | "weekly"
  | "member_updates"
  | "policy_standard"
  | "projects"
  | "reports"
  | "events"
  | "industry_chain"
  | "international";

export type Source = {
  id: string;
  name: string;
  url: string;
  type: SourceType;
  defaultColumn: ContentColumn;
  crawlMethod: CrawlMethod;
  riskLevel: "low" | "medium" | "high";
  enabled: boolean;
  notes?: string;
  lastCheckedAt?: string;
  lastStatus: HealthStatus;
  lastStatusCode?: number;
  lastMessage?: string;
  lastItemCount?: number;
};

export type CandidateStatus = "new" | "selected" | "ignored" | "used" | "needs_review";
export type ReviewStatus = "not_required" | "pending" | "confirmed" | "rejected";

export type Candidate = {
  id: string;
  title: string;
  url?: string;
  sourceId?: string;
  sourceName: string;
  sourceType: SourceType;
  column: ContentColumn;
  summary: string;
  bodyText?: string;
  publishedAt?: string;
  collectedAt: string;
  score: number;
  status: CandidateStatus;
  selected: boolean;
  isMemberUpdate: boolean;
  memberName?: string;
  reviewStatus: ReviewStatus;
  requiresManualReview: boolean;
  tags: string[];
  riskFlags: string[];
  fetchStatus?: HealthStatus;
  fetchMessage?: string;
};

export type TaskType =
  | "source_check"
  | "collect"
  | "classify"
  | "generate"
  | "qa"
  | "export"
  | "model_test";

export type TaskStatus = "queued" | "running" | "completed" | "failed" | "cancelled";

export type Task = {
  id: string;
  type: TaskType;
  status: TaskStatus;
  title: string;
  message: string;
  startedAt: string;
  finishedAt?: string;
  progress?: number;
  error?: string;
  resultSummary?: string;
  meta?: Record<string, unknown>;
};

export type ArticleMode =
  | "weekly"
  | "member_update"
  | "policy_brief"
  | "project_brief"
  | "report_digest"
  | "feature";

export type Article = {
  id: string;
  mode: ArticleMode;
  title: string;
  summary: string;
  markdown: string;
  html: string;
  sourceHtml: string;
  createdAt: string;
  candidateIds: string[];
  qa: QaReport;
  files: OutputFiles;
};

export type QaReport = {
  passed: boolean;
  score: number;
  checks: Array<{
    level: "info" | "warning" | "error";
    title: string;
    detail: string;
  }>;
};

export type OutputFiles = {
  desktopDir: string;
  articleHtml?: string;
  previewHtml?: string;
  sourceHtml?: string;
  sourceTxt?: string;
  reviewMarkdown?: string;
  sourcesMarkdown?: string;
  sourcesJson?: string;
  desktopFiles?: {
    articleHtml?: string;
  };
};

export type AppConfig = {
  organizationName: string;
  accountName: string;
  desktopOutputDir: string;
  model: {
    provider: "openai_compatible";
    apiBase: string;
    model: string;
    apiKey?: string;
    hasApiKey: boolean;
    temperature: number;
  };
  research?: {
    tavilyEnabled: boolean;
    tavilyApiKey?: string;
    hasTavilyApiKey?: boolean;
    tavilySearchDepth: "basic" | "advanced";
    tavilyMaxResults: number;
  };
  rules: {
    tone: string;
    forbiddenWords: string[];
    riskRules: string[];
  };
};

export type Dashboard = {
  stats: {
    sourcesTotal: number;
    sourcesOk: number;
    sourcesFailed: number;
    manualRequired: number;
    candidatesTotal: number;
    selectedTotal: number;
    pendingReviewTotal: number;
    articlesTotal: number;
  };
  recentTasks: Task[];
  recentArticles: Article[];
  sourceHealth: Source[];
};

export type ListSourcesQuery = {
  type?: SourceType | "all";
  column?: ContentColumn | "all";
  enabled?: boolean | "all";
  status?: HealthStatus | "all";
};

export type ListCandidatesQuery = {
  column?: ContentColumn;
  selected?: boolean;
  reviewStatus?: ReviewStatus | "all";
  status?: CandidateStatus | "all";
  q?: string;
};

export type CollectRequest = {
  column: ContentColumn;
  sourceIds: string[];
  mode: "normal" | "health_only" | "browser_fallback";
};

export type GenerateArticleRequest = {
  mode: ArticleMode;
  titleHint: string;
  candidateIds: string[];
  requirements: string;
  strictSourceCheck: boolean;
};

export type SaveConfigRequest = {
  config: Omit<Partial<AppConfig>, "model" | "rules"> & {
    model?: Partial<AppConfig["model"]>;
    rules?: Partial<AppConfig["rules"]>;
  };
  clearApiKey: boolean;
};
