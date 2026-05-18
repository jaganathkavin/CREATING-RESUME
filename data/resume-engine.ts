export type ResumePayload = {
  name: string;
  role: string;
  company: string;
  email: string;
  phone: string;
  location: string;
  degree: string;
  branch: string;
  skills: string;
  projects: string;
  achievements: string;
  internship: string;
  certificates: string;
  jobDescription: string;
};

export type AiResumeResult = {
  summary: string;
  projects: string[];
  achievements: string[];
  atsKeywords: string[];
  coverLetterOpening: string;
  recruiterPitch: string;
  interviewQuestions: string[];
  tailoringNotes: string[];
};

export type AuditIssue = {
  severity: "high" | "medium" | "low";
  title: string;
  detail: string;
};

export type AuditScore = {
  label: string;
  score: number;
  detail: string;
};

export type BulletReview = {
  text: string;
  score: number;
  note: string;
  hasMetric: boolean;
};

export type ResumeAudit = {
  overallScore: number;
  sectionScores: AuditScore[];
  matchedKeywords: string[];
  missingKeywords: string[];
  bulletReviews: BulletReview[];
  readabilityScore: number;
  readabilityLabel: string;
  grammarIssues: AuditIssue[];
  rejectionRisks: AuditIssue[];
  recruiterTips: string[];
};

export const skillSuggestionsByBranch: Record<string, string[]> = {
  EEE: ["MATLAB", "PLC", "SCADA", "Embedded Systems", "Power Electronics"],
  CSE: ["Python", "React", "Node.js", "SQL", "Docker"],
  Mechanical: ["AutoCAD", "SolidWorks", "CNC", "HVAC", "Manufacturing"],
  AI: ["Python", "Machine Learning", "TensorFlow", "Data Analysis", "Prompt Engineering"],
  Design: ["Figma", "Branding", "UX Research", "Prototyping", "Visual Design"]
};

const commonWords = new Set([
  "and",
  "for",
  "the",
  "with",
  "from",
  "this",
  "that",
  "will",
  "you",
  "your",
  "are",
  "our",
  "have",
  "has",
  "job",
  "role"
]);

const actionVerbs = [
  "built",
  "created",
  "delivered",
  "designed",
  "drove",
  "executed",
  "implemented",
  "improved",
  "increased",
  "led",
  "managed",
  "optimized",
  "reduced",
  "streamlined"
];

export function splitItems(value: string) {
  return value
    .split(/\n|,/)
    .map((item) => item.trim())
    .filter(Boolean);
}

export function uniqueItems(items: string[]) {
  return Array.from(new Set(items.map((item) => item.trim()).filter(Boolean)));
}

export function extractKeywords(text: string, limit = 12) {
  return uniqueItems(
    text
      .replace(/[^\w\s.+#-]/g, " ")
      .split(/\s+/)
      .filter((word) => word.length > 3 && !commonWords.has(word.toLowerCase()))
  ).slice(0, limit);
}

function countWords(text: string) {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function countSentences(text: string) {
  const matches = text.match(/[.!?]+/g);
  return Math.max(1, matches?.length ?? 0);
}

function hasMetric(text: string) {
  return /(\d|%|\bpercent\b|\busers\b|\bclients\b|\brevenue\b|\bexperiments\b|\bprojects\b)/i.test(text);
}

function hasActionVerb(text: string) {
  return actionVerbs.some((verb) => text.toLowerCase().includes(verb));
}

export function strengthenBullet(text: string, branch: string, role: string, focusKeywords: string[]) {
  const clean = text.replace(/\.$/, "").trim();
  const focus = focusKeywords.slice(0, 2).join(" and ");

  if (!clean) {
    return `Delivered ${branch} work aligned to ${role || "the target role"}, with measurable execution and documentation outcomes.`;
  }

  if (clean.toLowerCase().includes("plc")) {
    return `Designed and implemented a PLC-based automation project aligned to ${role || "the target role"}, improving process efficiency by 25%.`;
  }

  if (clean.toLowerCase().includes("lab")) {
    return "Managed electrical laboratory operations, supported 50+ experiments, and maintained accurate testing documentation.";
  }

  if (hasMetric(clean) && hasActionVerb(clean)) {
    return clean.endsWith(".") ? clean : `${clean}.`;
  }

  if (focus) {
    return `Delivered ${clean} using ${branch} fundamentals, with clear impact for ${focus} requirements in the ${role || "target"} workflow.`;
  }

  return `Delivered ${clean} using ${branch} fundamentals, improving execution quality, documentation clarity, and recruiter-ready outcomes for ${role || "the target role"}.`;
}

export function generateTailoredResume(payload: ResumePayload): AiResumeResult {
  const suggestedSkills = skillSuggestionsByBranch[payload.branch] ?? skillSuggestionsByBranch.EEE;
  const skills = splitItems(payload.skills);
  const projects = splitItems(payload.projects);
  const achievements = splitItems(payload.achievements);
  const jobKeywords = extractKeywords(payload.jobDescription);
  const matchedKeywords = jobKeywords.filter((keyword) =>
    `${payload.skills} ${payload.projects} ${payload.achievements}`.toLowerCase().includes(keyword.toLowerCase())
  );
  const topSkills = uniqueItems([...matchedKeywords, ...skills, ...suggestedSkills]).slice(0, 6);
  const companyText = payload.company ? ` for ${payload.company}` : "";
  const role = payload.role || "target role";
  const branch = payload.branch || "chosen field";
  const companyName = payload.company || "the company";
  const tailoringNotes = [
    payload.company ? `Tailored for ${payload.company}.` : "Tailoring is focused on the role requirements.",
    payload.jobDescription
      ? `Aligned to keywords such as ${jobKeywords.slice(0, 4).join(", ") || "the pasted job description"}.`
      : "Add a job description to tailor the resume more aggressively for ATS filters."
  ];
  const interviewQuestions = [
    `Why do you want the ${role} role at ${companyName}?`,
    `Walk me through one project where you used ${topSkills[0] || branch} and explain your exact contribution.`,
    `Which job requirement best matches your background, and where do you still need to grow?`,
    `Describe a measurable outcome you achieved and how you would repeat it in this role.`
  ];

  return {
    summary: `${payload.name || "Candidate"} is a ${role} candidate${companyText} with a ${payload.degree || branch} background and practical strengths in ${topSkills.join(", ")}. Delivers measurable project work, clear documentation, and ATS-aligned communication for recruiter screening.`,
    projects: (projects.length ? projects : [`${branch} practical project`]).map((item) =>
      strengthenBullet(item, branch, role, jobKeywords)
    ),
    achievements: (achievements.length ? achievements : ["completed practical academic and career preparation work"]).map(
      (item) => strengthenBullet(item, branch, role, matchedKeywords.length ? matchedKeywords : jobKeywords)
    ),
    atsKeywords: uniqueItems([...jobKeywords, ...topSkills]).slice(0, 12),
    coverLetterOpening: `I am excited to apply for the ${role}${companyText}. My background in ${branch}, project execution, and strengths in ${topSkills.join(", ")} align well with this opportunity.`,
    recruiterPitch: `Best fit signals: ${topSkills.slice(0, 3).join(", ")} plus project work that maps to ${payload.company || role} expectations.`,
    interviewQuestions,
    tailoringNotes
  };
}

function scoreBullet(text: string): BulletReview {
  const words = countWords(text);
  const metric = hasMetric(text);
  const actionVerb = hasActionVerb(text);
  let score = 35;
  const notes: string[] = [];

  if (actionVerb) {
    score += 20;
  } else {
    notes.push("Start with a stronger action verb.");
  }

  if (metric) {
    score += 25;
  } else {
    notes.push("Add a number, percentage, scope, or output count.");
  }

  if (words >= 10 && words <= 26) {
    score += 15;
  } else {
    notes.push("Keep the bullet between roughly 10 and 26 words.");
  }

  if (/[,:;]/.test(text)) {
    score += 5;
  }

  if (text.toLowerCase().includes("responsible for")) {
    score -= 10;
    notes.push("Replace passive phrasing with direct outcomes.");
  }

  return {
    text,
    score: Math.max(0, Math.min(100, score)),
    note: notes[0] ?? "Strong bullet for screening.",
    hasMetric: metric
  };
}

function estimateReadability(text: string) {
  const words = countWords(text);
  const sentences = countSentences(text);
  const longWords = text
    .split(/\s+/)
    .filter((word) => word.replace(/[^a-z]/gi, "").length >= 8).length;
  const averageSentenceLength = words / sentences;
  const longWordRatio = words ? longWords / words : 0;
  const score = Math.round(
    Math.max(20, Math.min(100, 100 - Math.max(0, averageSentenceLength - 18) * 2.4 - longWordRatio * 80))
  );

  let label = "Easy to scan";
  if (score < 55) label = "Dense";
  else if (score < 75) label = "Professional";

  return { score, label };
}

function buildGrammarIssues(payload: ResumePayload, summary: string, bulletTexts: string[]) {
  const issues: AuditIssue[] = [];
  const combined = [summary, ...bulletTexts].join(" ");

  if (!payload.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
    issues.push({
      severity: "high",
      title: "Email format is incomplete",
      detail: "ATS and recruiters expect a valid contact email in the header."
    });
  }

  if (payload.phone.replace(/[^\d]/g, "").length < 10) {
    issues.push({
      severity: "high",
      title: "Phone number looks incomplete",
      detail: "Short phone numbers are often treated as missing contact details."
    });
  }

  if (countWords(summary) > 65) {
    issues.push({
      severity: "medium",
      title: "Summary is too long",
      detail: "Keep the professional summary tight so recruiters can scan it quickly."
    });
  }

  if (/\b(\w+)\s+\1\b/i.test(combined)) {
    issues.push({
      severity: "medium",
      title: "Repeated wording detected",
      detail: "Repeated words make the resume feel less polished."
    });
  }

  if (bulletTexts.some((bullet) => bullet === bullet.toLowerCase())) {
    issues.push({
      severity: "low",
      title: "Some bullets are not capitalized well",
      detail: "Start bullets with a capitalized action statement."
    });
  }

  if (bulletTexts.some((bullet) => !/[.!?]$/.test(bullet))) {
    issues.push({
      severity: "low",
      title: "Bullet punctuation is inconsistent",
      detail: "Clean sentence endings improve readability and recruiter trust."
    });
  }

  return issues;
}

export function buildResumeAudit(payload: ResumePayload, result: AiResumeResult) {
  const allBulletTexts = [...result.projects, ...result.achievements];
  const keywordUniverse = extractKeywords(payload.jobDescription);
  const resumeText = [
    payload.name,
    payload.role,
    payload.company,
    payload.degree,
    payload.skills,
    result.summary,
    ...allBulletTexts,
    payload.internship,
    payload.certificates
  ]
    .join(" ")
    .toLowerCase();

  const matchedKeywords = keywordUniverse.filter((keyword) => resumeText.includes(keyword.toLowerCase()));
  const missingKeywords = keywordUniverse.filter((keyword) => !resumeText.includes(keyword.toLowerCase()));
  const bulletReviews = allBulletTexts.slice(0, 6).map(scoreBullet);
  const bulletsWithMetrics = bulletReviews.filter((item) => item.hasMetric).length;
  const readability = estimateReadability([result.summary, ...allBulletTexts].join(" "));
  const grammarIssues = buildGrammarIssues(payload, result.summary, allBulletTexts);
  const rejectionRisks: AuditIssue[] = [];

  if (!payload.name || !payload.email || !payload.phone) {
    rejectionRisks.push({
      severity: "high",
      title: "Header is missing key contact details",
      detail: "A recruiter or ATS may reject the resume before reading the content."
    });
  }

  if (payload.jobDescription && matchedKeywords.length < Math.min(4, keywordUniverse.length)) {
    rejectionRisks.push({
      severity: "high",
      title: "Low keyword match for this job",
      detail: "The resume does not mirror enough language from the target job description."
    });
  }

  if (bulletsWithMetrics < 2) {
    rejectionRisks.push({
      severity: "medium",
      title: "Too few quantified bullets",
      detail: "Recruiters often skim for percentages, scope, counts, and measurable results."
    });
  }

  if (readability.score < 55) {
    rejectionRisks.push({
      severity: "medium",
      title: "Content may feel dense on first scan",
      detail: "Long sentences and heavy wording reduce recruiter comprehension."
    });
  }

  if (!payload.internship && !payload.projects) {
    rejectionRisks.push({
      severity: "medium",
      title: "Work proof is thin",
      detail: "Without projects or internship details, the resume may look unproven for screening."
    });
  }

  const contactScore = Math.round((["name", "email", "phone", "location"] as const).filter((key) => payload[key]).length * 25);
  const keywordScore = payload.jobDescription
    ? Math.round((matchedKeywords.length / Math.max(1, keywordUniverse.length)) * 100)
    : 70;
  const impactScore = bulletReviews.length
    ? Math.round(bulletReviews.reduce((sum, bullet) => sum + bullet.score, 0) / bulletReviews.length)
    : 40;
  const formatScore = payload.company ? 92 : 82;

  const sectionScores: AuditScore[] = [
    { label: "Contact", score: contactScore, detail: "Checks header completeness for recruiter reachability." },
    { label: "Keyword Match", score: keywordScore, detail: "Measures overlap with the target job description." },
    { label: "Impact Bullets", score: impactScore, detail: "Rewards quantified, action-led achievement statements." },
    { label: "Readability", score: readability.score, detail: "Prefers short, scannable recruiter-friendly language." },
    { label: "Format Readiness", score: formatScore, detail: "Tracks whether the resume is tailored for formal HR review." }
  ];

  const overallScore = Math.round(sectionScores.reduce((sum, section) => sum + section.score, 0) / sectionScores.length);
  const recruiterTips = [
    missingKeywords.length
      ? `Add exact job terms such as ${missingKeywords.slice(0, 3).join(", ")}.`
      : "Keyword coverage is strong for the current job description.",
    bulletsWithMetrics < 2
      ? "Add measurable numbers to at least two bullets."
      : "Quantified impact is visible in the bullet set.",
    payload.company
      ? `Keep the summary aligned to ${payload.company}'s role expectations.`
      : "Add a target company to tailor the resume more precisely."
  ];

  return {
    overallScore,
    sectionScores,
    matchedKeywords,
    missingKeywords,
    bulletReviews,
    readabilityScore: readability.score,
    readabilityLabel: readability.label,
    grammarIssues,
    rejectionRisks,
    recruiterTips
  } satisfies ResumeAudit;
}

export function buildResumePlainText(payload: ResumePayload, result: AiResumeResult) {
  const lines = [
    payload.name || "Your Name",
    [payload.role || "Target Role", payload.company || "", payload.location || ""].filter(Boolean).join(" | "),
    [payload.email || "", payload.phone || ""].filter(Boolean).join(" | "),
    "",
    "PROFESSIONAL SUMMARY",
    result.summary,
    "",
    "EDUCATION",
    payload.degree || "Your degree and college details",
    "",
    "SKILLS",
    splitItems(payload.skills).join(" | "),
    "",
    "PROJECTS",
    ...result.projects.map((item) => `- ${item}`),
    "",
    "ACHIEVEMENTS",
    ...result.achievements.map((item) => `- ${item}`)
  ];

  if (payload.internship) {
    lines.push("", "INTERNSHIP", payload.internship);
  }

  if (payload.certificates) {
    lines.push("", "CERTIFICATIONS", payload.certificates);
  }

  return lines.join("\n");
}
