"use client";

import { useEffect, useState } from "react";
import type { AiResumeResult, AuditIssue, ResumePayload, ResumeAudit } from "@/data/resume-engine";
import {
  buildResumeAudit,
  buildResumePlainText,
  generateTailoredResume,
  skillSuggestionsByBranch,
  splitItems
} from "@/data/resume-engine";

type ResumeTemplate = "modern" | "ats" | "engineer";

type ChatStep = {
  field: keyof ResumePayload;
  question: string;
};

type SavedSnapshot = {
  id: number;
  label: string;
  score: number;
  company: string;
  role: string;
  createdAt: string;
};

const initialForm: ResumePayload = {
  name: "",
  role: "",
  company: "",
  email: "",
  phone: "",
  location: "",
  degree: "",
  branch: "EEE",
  skills: "",
  projects: "",
  achievements: "",
  internship: "",
  certificates: "",
  jobDescription: ""
};

const chatSteps: ChatStep[] = [
  { field: "name", question: "What is your full name?" },
  { field: "role", question: "Which role are you applying for?" },
  { field: "company", question: "Which company or employer are you targeting?" },
  { field: "degree", question: "What is your education detail?" },
  { field: "skills", question: "List your strongest skills, separated with commas." },
  { field: "projects", question: "Tell me about your best projects in rough words." },
  { field: "achievements", question: "Add achievements, responsibilities, or measurable wins." },
  { field: "internship", question: "Do you have internship or experience details?" },
  { field: "certificates", question: "Which certificates or courses should appear?" },
  { field: "jobDescription", question: "Paste the job description so I can tailor for ATS screening." }
];

const templateLabels: Record<ResumeTemplate, string> = {
  modern: "Modern",
  ats: "ATS Clean",
  engineer: "Engineer"
};

function escapeHtml(text: string) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function escapeXml(text: string) {
  return escapeHtml(text).replace(/'/g, "&apos;");
}

function issueClass(severity: AuditIssue["severity"]) {
  if (severity === "high") return "issue-high";
  if (severity === "medium") return "issue-medium";
  return "issue-low";
}

function buildResumeHtmlDocument(form: ResumePayload, result: AiResumeResult) {
  const skills = splitItems(form.skills);
  const sections = [
    `<header><h1>${escapeHtml(form.name || "Your Name")}</h1><p>${escapeHtml(
      [form.role || "Target Role", form.company, form.location].filter(Boolean).join(" | ")
    )}</p><p>${escapeHtml([form.email, form.phone].filter(Boolean).join(" | "))}</p></header>`,
    `<section><h2>Professional Summary</h2><p>${escapeHtml(result.summary)}</p></section>`,
    `<section><h2>Education</h2><p>${escapeHtml(form.degree || "Your degree and college details")}</p></section>`,
    `<section><h2>Skills</h2><p>${escapeHtml(skills.join(" | "))}</p></section>`,
    `<section><h2>Projects</h2><ul>${result.projects
      .map((item) => `<li>${escapeHtml(item)}</li>`)
      .join("")}</ul></section>`,
    `<section><h2>Achievements</h2><ul>${result.achievements
      .map((item) => `<li>${escapeHtml(item)}</li>`)
      .join("")}</ul></section>`
  ];

  if (form.internship) {
    sections.push(`<section><h2>Internship</h2><p>${escapeHtml(form.internship)}</p></section>`);
  }

  if (form.certificates) {
    sections.push(`<section><h2>Certifications</h2><p>${escapeHtml(form.certificates)}</p></section>`);
  }

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(form.name || "Resume")}</title>
  <style>
    body { margin: 0; font-family: Calibri, Arial, sans-serif; background: #ffffff; color: #111111; }
    main { width: 8.27in; min-height: 11.69in; margin: 0 auto; padding: 0.6in; box-sizing: border-box; }
    header { border-bottom: 2px solid #111111; padding-bottom: 10px; }
    h1 { margin: 0; font-size: 24px; }
    h2 { margin: 18px 0 8px; font-size: 12px; text-transform: uppercase; letter-spacing: 1px; }
    p, li { font-size: 11pt; line-height: 1.45; }
    ul { margin: 6px 0 0; padding-left: 18px; }
  </style>
</head>
<body>
  <main>${sections.join("")}</main>
</body>
</html>`;
}

function downloadTextFile(filename: string, content: string, type = "text/plain") {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function buildDocxBlob(form: ResumePayload, result: AiResumeResult) {
  const sections = [
    form.name || "Your Name",
    [form.role || "Target Role", form.company, form.location].filter(Boolean).join(" | "),
    [form.email, form.phone].filter(Boolean).join(" | "),
    "",
    "PROFESSIONAL SUMMARY",
    result.summary,
    "",
    "EDUCATION",
    form.degree || "Your degree and college details",
    "",
    "SKILLS",
    splitItems(form.skills).join(" | "),
    "",
    "PROJECTS",
    ...result.projects.map((item) => `- ${item}`),
    "",
    "ACHIEVEMENTS",
    ...result.achievements.map((item) => `- ${item}`)
  ];

  if (form.internship) {
    sections.push("", "INTERNSHIP", form.internship);
  }

  if (form.certificates) {
    sections.push("", "CERTIFICATIONS", form.certificates);
  }

  const paragraph = (text: string, bold = false) =>
    `<w:p><w:r>${bold ? "<w:rPr><w:b/></w:rPr>" : ""}<w:t xml:space="preserve">${escapeXml(text || " ")}</w:t></w:r></w:p>`;

  const documentXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    ${sections
      .map((line, index) => paragraph(line, index === 0 || /^[A-Z\s]+$/.test(line)))
      .join("")}
    <w:sectPr>
      <w:pgSz w:w="11906" w:h="16838" />
      <w:pgMar w:top="720" w:right="720" w:bottom="720" w:left="720" w:header="708" w:footer="708" w:gutter="0" />
    </w:sectPr>
  </w:body>
</w:document>`;

  const files = [
    {
      name: "[Content_Types].xml",
      content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
</Types>`
    },
    {
      name: "_rels/.rels",
      content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`
    },
    {
      name: "word/document.xml",
      content: documentXml
    }
  ];

  const encoder = new TextEncoder();
  const crcTable = new Uint32Array(256).map((_, tableIndex) => {
    let c = tableIndex;
    for (let bit = 0; bit < 8; bit += 1) {
      c = (c & 1) ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    return c >>> 0;
  });

  const crc32 = (data: Uint8Array) => {
    let crc = 0xffffffff;
    for (const value of data) {
      crc = crcTable[(crc ^ value) & 0xff] ^ (crc >>> 8);
    }
    return (crc ^ 0xffffffff) >>> 0;
  };

  const localParts: Uint8Array[] = [];
  const centralParts: Uint8Array[] = [];
  let offset = 0;

  for (const file of files) {
    const nameBytes = encoder.encode(file.name);
    const contentBytes = encoder.encode(file.content);
    const crc = crc32(contentBytes);
    const localHeader = new Uint8Array(30 + nameBytes.length);
    const localView = new DataView(localHeader.buffer);
    localView.setUint32(0, 0x04034b50, true);
    localView.setUint16(4, 20, true);
    localView.setUint16(6, 0, true);
    localView.setUint16(8, 0, true);
    localView.setUint16(10, 0, true);
    localView.setUint16(12, 0, true);
    localView.setUint32(14, crc, true);
    localView.setUint32(18, contentBytes.length, true);
    localView.setUint32(22, contentBytes.length, true);
    localView.setUint16(26, nameBytes.length, true);
    localView.setUint16(28, 0, true);
    localHeader.set(nameBytes, 30);

    const centralHeader = new Uint8Array(46 + nameBytes.length);
    const centralView = new DataView(centralHeader.buffer);
    centralView.setUint32(0, 0x02014b50, true);
    centralView.setUint16(4, 20, true);
    centralView.setUint16(6, 20, true);
    centralView.setUint16(8, 0, true);
    centralView.setUint16(10, 0, true);
    centralView.setUint16(12, 0, true);
    centralView.setUint16(14, 0, true);
    centralView.setUint32(16, crc, true);
    centralView.setUint32(20, contentBytes.length, true);
    centralView.setUint32(24, contentBytes.length, true);
    centralView.setUint16(28, nameBytes.length, true);
    centralView.setUint16(30, 0, true);
    centralView.setUint16(32, 0, true);
    centralView.setUint16(34, 0, true);
    centralView.setUint16(36, 0, true);
    centralView.setUint32(38, 0, true);
    centralView.setUint32(42, offset, true);
    centralHeader.set(nameBytes, 46);

    localParts.push(localHeader, contentBytes);
    centralParts.push(centralHeader);
    offset += localHeader.length + contentBytes.length;
  }

  const centralSize = centralParts.reduce((sum, part) => sum + part.length, 0);
  const endRecord = new Uint8Array(22);
  const endView = new DataView(endRecord.buffer);
  endView.setUint32(0, 0x06054b50, true);
  endView.setUint16(4, 0, true);
  endView.setUint16(6, 0, true);
  endView.setUint16(8, files.length, true);
  endView.setUint16(10, files.length, true);
  endView.setUint32(12, centralSize, true);
  endView.setUint32(16, offset, true);
  endView.setUint16(20, 0, true);

  return new Blob([...localParts, ...centralParts, endRecord], {
    type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  });
}

function saveBlob(filename: string, blob: Blob) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function ResumeBuilder() {
  const [form, setForm] = useState<ResumePayload>(initialForm);
  const [aiResult, setAiResult] = useState<AiResumeResult | null>(null);
  const [aiStatus, setAiStatus] = useState("Built-in screening AI is ready. Add an API key for external model generation.");
  const [isGenerating, setIsGenerating] = useState(false);
  const [template, setTemplate] = useState<ResumeTemplate>("ats");
  const [chatIndex, setChatIndex] = useState(0);
  const [chatAnswer, setChatAnswer] = useState("");
  const [chatLog, setChatLog] = useState<string[]>([
    "AI Coach: I can fill your resume one screening question at a time."
  ]);
  const [snapshots, setSnapshots] = useState<SavedSnapshot[]>([]);
  const suggestedSkills = skillSuggestionsByBranch[form.branch] ?? skillSuggestionsByBranch.EEE;
  const generatedDraft = generateTailoredResume(form);
  const result = aiResult ?? generatedDraft;
  const audit = buildResumeAudit(form, result);
  const skills = splitItems(form.skills);

  useEffect(() => {
    const stored = window.localStorage.getItem("creating-resumes-screening-snapshots");
    if (stored) {
      setSnapshots(JSON.parse(stored) as SavedSnapshot[]);
    }
  }, []);

  const updateField = (field: keyof ResumePayload, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const addSuggestedSkill = (skill: string) => {
    const nextSkills = new Set([...skills, skill]);
    updateField("skills", Array.from(nextSkills).join(", "));
  };

  const copyResume = async () => {
    await navigator.clipboard.writeText(buildResumePlainText(form, result));
    setAiStatus("Resume copied.");
  };

  const copyCoverLetterOpening = async () => {
    await navigator.clipboard.writeText(result.coverLetterOpening);
    setAiStatus("Cover letter opener copied.");
  };

  const addMissingKeyword = (keyword: string) => {
    const currentSkills = new Set(splitItems(form.skills));
    currentSkills.add(keyword);
    updateField("skills", Array.from(currentSkills).join(", "));
    setAiStatus(`Added ${keyword} to skills for stronger ATS matching.`);
  };

  const saveSnapshot = () => {
    const nextSnapshot = {
      id: Date.now(),
      label: `${form.role || "Resume"} ${snapshots.length + 1}`,
      score: audit.overallScore,
      company: form.company,
      role: form.role,
      createdAt: new Date().toLocaleString()
    };
    const updated = [nextSnapshot, ...snapshots].slice(0, 6);
    setSnapshots(updated);
    window.localStorage.setItem("creating-resumes-screening-snapshots", JSON.stringify(updated));
    setAiStatus("Current screening score saved as a snapshot.");
  };

  const downloadTxt = () => {
    downloadTextFile(`${form.name || "resume"}-ats.txt`, buildResumePlainText(form, result));
  };

  const downloadHtml = () => {
    downloadTextFile(
      `${form.name || "resume"}-ats.html`,
      buildResumeHtmlDocument(form, result),
      "text/html"
    );
  };

  const downloadDocx = () => {
    saveBlob(`${form.name || "resume"}-ats.docx`, buildDocxBlob(form, result));
    setAiStatus("Recruiter-friendly DOCX downloaded.");
  };

  const downloadRecruiterPdf = () => {
    const previousTemplate = template;
    setTemplate("ats");
    setAiStatus("Preparing ATS-clean PDF layout for print.");
    window.setTimeout(() => {
      window.print();
      window.setTimeout(() => setTemplate(previousTemplate), 250);
    }, 120);
  };

  const improveLocally = () => {
    setAiResult(generateTailoredResume(form));
    setAiStatus("Resume tailored with built-in screening AI.");
  };

  const submitChatAnswer = () => {
    const step = chatSteps[chatIndex];
    if (!step || !chatAnswer.trim()) return;

    updateField(step.field, chatAnswer.trim());
    const nextIndex = Math.min(chatIndex + 1, chatSteps.length);
    const nextStep = chatSteps[nextIndex];
    setChatLog((current) => [
      ...current,
      `You: ${chatAnswer.trim()}`,
      nextStep
        ? `AI Coach: ${nextStep.question}`
        : "AI Coach: Great. Now run the screening AI and check the rejection-risk panel."
    ]);
    setChatAnswer("");
    setChatIndex(nextIndex);
  };

  const generateWithAi = async () => {
    setIsGenerating(true);
    setAiStatus("Generating with server AI...");

    try {
      const response = await fetch("/api/ai/resume", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(form)
      });
      const data = (await response.json()) as {
        ok: boolean;
        provider?: string;
        result?: AiResumeResult;
        error?: string;
      };

      if (!response.ok || !data.ok || !data.result) {
        throw new Error(data.error || "AI generation failed");
      }

      setAiResult(data.result);
      setAiStatus(`Generated with ${data.provider || "AI"} and re-scored for HR screening.`);
    } catch (error) {
      setAiResult(generateTailoredResume(form));
      setAiStatus(
        error instanceof Error
          ? `${error.message} Using the built-in screening engine instead.`
          : "Using the built-in screening engine instead."
      );
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <section className="section builder-section" id="builder">
      <div className="container">
        <div className="section-head">
          <div>
            <p className="eyebrow">Create your resume now</p>
            <h2>Build a recruiter-ready resume and audit it before HR sees it.</h2>
          </div>
          <p>
            This screening-focused version tightens ATS validation, tailors wording to a
            target company and role, scores measurable impact, checks readability, and
            exports clean recruiter-friendly formats.
          </p>
        </div>

        <div className="builder-grid">
          <form className="builder-card" onSubmit={(event) => event.preventDefault()}>
            <div className="form-grid">
              <label>
                Full name
                <input
                  value={form.name}
                  onChange={(event) => updateField("name", event.target.value)}
                  placeholder="Example: Arjun Kumar"
                />
              </label>
              <label>
                Target role
                <input
                  value={form.role}
                  onChange={(event) => updateField("role", event.target.value)}
                  placeholder="Example: Junior Electrical Engineer"
                />
              </label>
              <label>
                Target company
                <input
                  value={form.company}
                  onChange={(event) => updateField("company", event.target.value)}
                  placeholder="Example: Siemens"
                />
              </label>
              <label>
                Email
                <input
                  value={form.email}
                  onChange={(event) => updateField("email", event.target.value)}
                  placeholder="you@example.com"
                />
              </label>
              <label>
                Phone
                <input
                  value={form.phone}
                  onChange={(event) => updateField("phone", event.target.value)}
                  placeholder="+91 98765 43210"
                />
              </label>
              <label>
                Location
                <input
                  value={form.location}
                  onChange={(event) => updateField("location", event.target.value)}
                  placeholder="Chennai, India"
                />
              </label>
              <label>
                Degree
                <input
                  value={form.degree}
                  onChange={(event) => updateField("degree", event.target.value)}
                  placeholder="B.E Electrical and Electronics Engineering"
                />
              </label>
              <label>
                Branch
                <select value={form.branch} onChange={(event) => updateField("branch", event.target.value)}>
                  <option>EEE</option>
                  <option>CSE</option>
                  <option>Mechanical</option>
                  <option>AI</option>
                  <option>Design</option>
                </select>
              </label>
              <label>
                Skills
                <textarea
                  value={form.skills}
                  onChange={(event) => updateField("skills", event.target.value)}
                  placeholder="MATLAB, PLC, SCADA, Embedded Systems"
                />
              </label>
              <label>
                Projects
                <textarea
                  value={form.projects}
                  onChange={(event) => updateField("projects", event.target.value)}
                  placeholder="Built a smart energy meter, created a PLC control panel"
                />
              </label>
              <label>
                Achievements
                <textarea
                  value={form.achievements}
                  onChange={(event) => updateField("achievements", event.target.value)}
                  placeholder="Won project expo, led a 4-person team, supported 50 lab tests"
                />
              </label>
              <label>
                Internship
                <textarea
                  value={form.internship}
                  onChange={(event) => updateField("internship", event.target.value)}
                  placeholder="Completed internship at..."
                />
              </label>
              <label>
                Certificates
                <textarea
                  value={form.certificates}
                  onChange={(event) => updateField("certificates", event.target.value)}
                  placeholder="PLC Basics, MATLAB, Industrial Automation"
                />
              </label>
              <label className="form-wide">
                Paste job description for ATS tailoring
                <textarea
                  value={form.jobDescription}
                  onChange={(event) => updateField("jobDescription", event.target.value)}
                  placeholder="Paste the job description here to improve ATS matching..."
                />
              </label>
            </div>

            <div className="suggestion-box">
              <strong>Recommended skills for {form.branch}</strong>
              <div>
                {suggestedSkills.map((skill) => (
                  <button type="button" key={skill} onClick={() => addSuggestedSkill(skill)}>
                    + {skill}
                  </button>
                ))}
              </div>
            </div>

            <div className="screening-panel">
              <strong>Company and job tailoring</strong>
              <ul className="compact-list">
                {result.tailoringNotes.map((note) => (
                  <li key={note}>{note}</li>
                ))}
              </ul>
              <p>{result.recruiterPitch}</p>
              <p>
                Matched keywords: {audit.matchedKeywords.length ? audit.matchedKeywords.join(", ") : "Not enough exact matches yet."}
              </p>
            </div>

            <div className="chat-builder-box">
              <strong>AI chat resume builder</strong>
              <p>{chatSteps[chatIndex]?.question || "All questions completed. Your details are filled in the form."}</p>
              <div className="chat-log">
                {chatLog.slice(-5).map((item, index) => (
                  <span key={`${item}-${index}`}>{item}</span>
                ))}
              </div>
              <div className="chat-input-row">
                <input
                  value={chatAnswer}
                  onChange={(event) => setChatAnswer(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      submitChatAnswer();
                    }
                  }}
                  placeholder="Type your answer..."
                />
                <button type="button" onClick={submitChatAnswer}>
                  Add
                </button>
              </div>
            </div>

            <div className="ai-action-box">
              <button type="button" className="button button-primary" onClick={improveLocally}>
                Improve With Smart AI
              </button>
              <button type="button" className="button button-primary" onClick={generateWithAi} disabled={isGenerating}>
                {isGenerating ? "Generating..." : "Generate With Real AI"}
              </button>
              <button type="button" className="button button-soft" onClick={saveSnapshot}>
                Save Score Snapshot
              </button>
              <p>{aiStatus}</p>
            </div>
          </form>

          <aside className="builder-card preview-card">
            <div className="preview-toolbar">
              <div>
                <span>ATS score</span>
                <strong>{audit.overallScore}/100</strong>
              </div>
              <button type="button" className="button button-soft" onClick={copyResume}>
                Copy Resume
              </button>
              <button type="button" className="button button-primary" onClick={downloadRecruiterPdf}>
                Recruiter PDF
              </button>
            </div>

            <div className="template-panel template-panel-wide">
              <strong>Template and export</strong>
              <div>
                {(Object.keys(templateLabels) as ResumeTemplate[]).map((item) => (
                  <button
                    type="button"
                    className={template === item ? "active" : ""}
                    key={item}
                    onClick={() => setTemplate(item)}
                  >
                    {templateLabels[item]}
                  </button>
                ))}
              </div>
              <button type="button" onClick={downloadDocx}>Recruiter DOCX</button>
              <button type="button" onClick={downloadTxt}>TXT</button>
              <button type="button" onClick={downloadHtml}>HTML</button>
            </div>

            <div className="score-grid">
              {audit.sectionScores.map((section) => (
                <article key={section.label} className="score-card">
                  <span>{section.label}</span>
                  <strong>{section.score}</strong>
                  <p>{section.detail}</p>
                </article>
              ))}
            </div>

            <div className="keyword-panel">
              <strong>Missing keyword ideas</strong>
              <p>
                {audit.missingKeywords.length
                  ? audit.missingKeywords.join(", ")
                  : "Keyword coverage looks strong for the current role description."}
              </p>
              {audit.missingKeywords.length ? (
                <div className="keyword-actions">
                  {audit.missingKeywords.slice(0, 6).map((keyword) => (
                    <button type="button" key={keyword} onClick={() => addMissingKeyword(keyword)}>
                      + {keyword}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>

            <div className="rejection-panel">
              <strong>Why this may be rejected</strong>
              {audit.rejectionRisks.length ? (
                <ul className="issue-list">
                  {audit.rejectionRisks.map((issue) => (
                    <li key={`${issue.title}-${issue.detail}`} className={issueClass(issue.severity)}>
                      <span>{issue.title}</span>
                      <p>{issue.detail}</p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="issue-empty">No major rejection risks are currently flagged.</p>
              )}
            </div>

            <div className="analysis-grid">
              <section className="analysis-card">
                <strong>Measurable bullet scoring</strong>
                <ul className="issue-list">
                  {audit.bulletReviews.map((bullet) => (
                    <li key={bullet.text} className={bullet.score >= 75 ? "issue-low" : "issue-medium"}>
                      <span>{bullet.score}/100</span>
                      <p>{bullet.text}</p>
                      <small>{bullet.note}</small>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="analysis-card">
                <strong>Grammar and readability checks</strong>
                <p className="readability-line">
                  Readability: <b>{audit.readabilityScore}/100</b> ({audit.readabilityLabel})
                </p>
                <ul className="issue-list">
                  {audit.grammarIssues.length ? (
                    audit.grammarIssues.map((issue) => (
                      <li key={`${issue.title}-${issue.detail}`} className={issueClass(issue.severity)}>
                        <span>{issue.title}</span>
                        <p>{issue.detail}</p>
                      </li>
                    ))
                  ) : (
                    <li className="issue-low">
                      <span>Grammar scan looks solid</span>
                      <p>The current wording is fairly clean for a recruiter pass.</p>
                    </li>
                  )}
                </ul>
              </section>
            </div>

            <div className="analysis-grid">
              <section className="analysis-card">
                <strong>Cover letter opener</strong>
                <p className="readability-line">{result.coverLetterOpening}</p>
                <button type="button" className="inline-action" onClick={copyCoverLetterOpening}>
                  Copy opener
                </button>
              </section>

              <section className="analysis-card">
                <strong>Interview prep pack</strong>
                <ul className="issue-list">
                  {result.interviewQuestions.map((question) => (
                    <li key={question} className="issue-low">
                      <span>Interview question</span>
                      <p>{question}</p>
                    </li>
                  ))}
                </ul>
              </section>
            </div>

            <div className="screening-panel">
              <strong>Recruiter improvement tips</strong>
              <ul className="compact-list">
                {audit.recruiterTips.map((tip) => (
                  <li key={tip}>{tip}</li>
                ))}
              </ul>
            </div>

            <div className="screening-panel">
              <strong>Saved score snapshots</strong>
              {snapshots.length ? (
                <ul className="issue-list">
                  {snapshots.map((snapshot) => (
                    <li key={snapshot.id} className="issue-low">
                      <span>{snapshot.label}</span>
                      <p>
                        {snapshot.score}/100 for {[snapshot.role, snapshot.company].filter(Boolean).join(" | ") || "general screening"}
                      </p>
                      <small>{snapshot.createdAt}</small>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="issue-empty">Save snapshots to compare later revisions and ATS score changes.</p>
              )}
            </div>

            <article className={`resume-output resume-template-${template}`}>
              <header>
                <h3>{form.name || "Your Name"}</h3>
                <p>{[form.role || "Target Role", form.company, form.location || "Location"].filter(Boolean).join(" | ")}</p>
                <p>{[form.email || "email@example.com", form.phone || "+91 phone number"].filter(Boolean).join(" | ")}</p>
              </header>

              <section>
                <h4>Professional Summary</h4>
                <p>{result.summary}</p>
              </section>

              <section>
                <h4>Education</h4>
                <p>{form.degree || "Your degree and college details"}</p>
              </section>

              <section>
                <h4>Skills</h4>
                <p>{skills.length ? skills.join(" | ") : suggestedSkills.join(" | ")}</p>
              </section>

              <section>
                <h4>Projects</h4>
                <ul>
                  {result.projects.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </section>

              <section>
                <h4>Achievements</h4>
                <ul>
                  {result.achievements.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </section>

              {form.internship ? (
                <section>
                  <h4>Internship</h4>
                  <p>{form.internship}</p>
                </section>
              ) : null}

              {form.certificates ? (
                <section>
                  <h4>Certifications</h4>
                  <p>{form.certificates}</p>
                </section>
              ) : null}
            </article>
          </aside>
        </div>
      </div>
    </section>
  );
}
