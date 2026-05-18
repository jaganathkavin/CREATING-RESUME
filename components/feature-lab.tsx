"use client";

import { useState } from "react";

const branchSkills: Record<string, string[]> = {
  EEE: ["MATLAB", "PLC", "SCADA", "Embedded Systems", "Power Electronics"],
  CSE: ["Python", "React", "Node.js", "SQL", "Docker"],
  Mechanical: ["AutoCAD", "SolidWorks", "CNC", "HVAC", "Manufacturing"],
  Design: ["Figma", "UX Research", "Brand Identity", "Prototyping", "Design Systems"]
};

const languageHeadings: Record<string, string[]> = {
  English: ["Summary", "Education", "Skills", "Projects", "Experience"],
  Tamil: ["Surukkam", "Kalvi", "Thirangal", "Projects", "Anubavam"],
  Hindi: ["Saaransh", "Shiksha", "Kaushal", "Projects", "Anubhav"],
  French: ["Resume", "Education", "Competences", "Projets", "Experience"],
  German: ["Profil", "Ausbildung", "Fahigkeiten", "Projekte", "Erfahrung"],
  Japanese: ["Summary", "Education", "Skills", "Projects", "Experience"]
};

function splitItems(value: string) {
  return value
    .split(/\n|,/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function findEmail(text: string) {
  return text.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i)?.[0] ?? "Not found";
}

function findPhone(text: string) {
  return text.match(/(?:\+?\d[\d\s-]{8,}\d)/)?.[0] ?? "Not found";
}

type Version = {
  id: number;
  title: string;
};

export function FeatureLab() {
  const [name, setName] = useState("Arjun Kumar");
  const [role, setRole] = useState("Junior Electrical Engineer");
  const [branch, setBranch] = useState("EEE");
  const [company, setCompany] = useState("Tata Power");
  const [skills, setSkills] = useState("MATLAB, PLC, SCADA");
  const [resumeText, setResumeText] = useState(
    "Arjun Kumar\narjun@example.com\n+91 98765 43210\nSkills: MATLAB, PLC, SCADA\nProject: worked on plc project"
  );
  const [certificateText, setCertificateText] = useState("PLC Basics Certificate issued by Industrial Training Center");
  const [language, setLanguage] = useState("English");
  const [comment, setComment] = useState("Improve the project bullet with measurable impact.");
  const [comments, setComments] = useState<string[]>(["Recruiter: Add more quantified achievements."]);
  const [versions, setVersions] = useState<Version[]>([{ id: 1, title: "Resume version 1 saved locally" }]);
  const suggestedSkills = branchSkills[branch] ?? branchSkills.EEE;
  const userSkills = splitItems(skills);
  const missingSkills = suggestedSkills.filter(
    (skill) => !skills.toLowerCase().includes(skill.toLowerCase())
  );
  const parsedSkills = suggestedSkills.filter((skill) =>
    resumeText.toLowerCase().includes(skill.toLowerCase())
  );
  const certificateLooksValid =
    certificateText.toLowerCase().includes("certificate") &&
    !certificateText.toLowerCase().includes("fake");
  const matchScore = Math.min(98, 55 + userSkills.length * 7 + (missingSkills.length ? 0 : 18));

  const saveVersion = () => {
    const nextVersion = {
      id: versions.length + 1,
      title: `Resume version ${versions.length + 1} saved locally`
    };
    setVersions((current) => [nextVersion, ...current]);
    localStorage.setItem("creating-resumes-profile", JSON.stringify({ name, role, branch, skills }));
  };

  const copyText = async (text: string) => {
    await navigator.clipboard.writeText(text);
  };

  const coverLetter = `Dear ${company} Hiring Team,\n\nI am applying for the ${role} role. My background in ${branch} and skills in ${userSkills.join(
    ", "
  ) || suggestedSkills.join(", ")} make me confident in contributing to practical engineering and problem-solving work. I have built projects, improved technical documentation, and I am eager to learn in a professional environment.\n\nSincerely,\n${name}`;

  const linkedInSummary = `${role} | ${branch} student skilled in ${
    userSkills.join(", ") || suggestedSkills.join(", ")
  } | Interested in internships, projects, and career opportunities.`;

  const portfolioHtml = `<section><h1>${name}</h1><p>${role}</p><p>Skills: ${
    userSkills.join(", ") || suggestedSkills.join(", ")
  }</p><p>Featured project: PLC-based industrial automation system.</p></section>`;

  const interviewQuestions = [
    "Tell me about yourself and your career goal.",
    `Explain one ${branch} project you completed and your exact contribution.`,
    `Which tools do you know from ${suggestedSkills.slice(0, 3).join(", ")}?`,
    "Describe a technical problem you solved during a project.",
    "Why should we hire you for this role?"
  ];

  const careerSuggestions = [
    `${branch} internship`,
    `${role} fresher job`,
    "Remote technical trainee role",
    "Government technical assistant exam",
    `${suggestedSkills[0]} certification course`
  ];

  const industryScores = [
    { label: "Software", value: branch === "CSE" ? 91 : 74 },
    { label: "Government", value: 83 },
    { label: "MNC", value: matchScore },
    { label: "Startup", value: Math.min(99, matchScore + 4) }
  ];

  return (
    <section className="section lab-section" id="working-features">
      <div className="container">
        <div className="section-head">
          <div>
            <p className="eyebrow">Working feature lab</p>
            <h2>Try the product features, not just the feature list.</h2>
          </div>
          <p>
            These tools work in the browser as a functional prototype. Production versions
            can later connect to Firebase/Auth0, MongoDB, OpenAI or Gemini, payments, file
            parsing services, video analysis, and recruiter portals.
          </p>
        </div>

        <div className="lab-control-card">
          <label>
            Name
            <input value={name} onChange={(event) => setName(event.target.value)} />
          </label>
          <label>
            Target role
            <input value={role} onChange={(event) => setRole(event.target.value)} />
          </label>
          <label>
            Branch
            <select value={branch} onChange={(event) => setBranch(event.target.value)}>
              <option>EEE</option>
              <option>CSE</option>
              <option>Mechanical</option>
              <option>Design</option>
            </select>
          </label>
          <label>
            Skills
            <input value={skills} onChange={(event) => setSkills(event.target.value)} />
          </label>
        </div>

        <div className="lab-grid">
          <article className="lab-card">
            <span>Authentication and backup</span>
            <h3>Local account, resume backup, and version history</h3>
            <p>Signed in as {name || "Guest"}. Multi-device sync will use cloud auth later.</p>
            <button type="button" onClick={saveVersion}>Save resume version</button>
            <ul>
              {versions.map((version) => (
                <li key={version.id}>{version.title}</li>
              ))}
            </ul>
          </article>

          <article className="lab-card">
            <span>ATS and skills</span>
            <h3>ATS keyword engine</h3>
            <strong className="lab-score">{matchScore}% match</strong>
            <p>Missing keywords: {missingSkills.length ? missingSkills.join(", ") : "All suggested keywords covered"}</p>
            <div className="chip-row">
              {suggestedSkills.map((skill) => (
                <button type="button" key={skill} onClick={() => setSkills(`${skills}, ${skill}`)}>
                  + {skill}
                </button>
              ))}
            </div>
          </article>

          <article className="lab-card">
            <span>Cover letter</span>
            <h3>Company-specific cover letter</h3>
            <input value={company} onChange={(event) => setCompany(event.target.value)} />
            <pre>{coverLetter}</pre>
            <button type="button" onClick={() => copyText(coverLetter)}>Copy cover letter</button>
          </article>

          <article className="lab-card">
            <span>LinkedIn optimization</span>
            <h3>Headline, about, skills, and hashtags</h3>
            <p>{linkedInSummary}</p>
            <p>About: Building practical projects in {branch} with focus on {suggestedSkills.slice(0, 3).join(", ")}.</p>
            <p>#Resume #FresherJobs #{branch} #Internship</p>
          </article>

          <article className="lab-card">
            <span>Interview preparation</span>
            <h3>HR, technical, and project questions</h3>
            <ul>
              {interviewQuestions.map((question) => (
                <li key={question}>{question}</li>
              ))}
            </ul>
          </article>

          <article className="lab-card">
            <span>Resume parser</span>
            <h3>Paste resume text and extract details</h3>
            <textarea value={resumeText} onChange={(event) => setResumeText(event.target.value)} />
            <p>Email: {findEmail(resumeText)}</p>
            <p>Phone: {findPhone(resumeText)}</p>
            <p>Detected skills: {parsedSkills.length ? parsedSkills.join(", ") : "No matching skills detected yet"}</p>
          </article>

          <article className="lab-card">
            <span>Certificate verification</span>
            <h3>Certificate detail checker</h3>
            <textarea value={certificateText} onChange={(event) => setCertificateText(event.target.value)} />
            <p>Status: {certificateLooksValid ? "Looks valid for prototype review" : "Needs manual verification"}</p>
            <p>Extracted detail: {certificateText || "Upload or paste certificate text"}</p>
          </article>

          <article className="lab-card">
            <span>Career and jobs</span>
            <h3>Career guidance and job recommendations</h3>
            <ul>
              {careerSuggestions.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </article>

          <article className="lab-card">
            <span>Portfolio generator</span>
            <h3>Portfolio website starter</h3>
            <pre>{portfolioHtml}</pre>
            <button type="button" onClick={() => copyText(portfolioHtml)}>Copy portfolio HTML</button>
          </article>

          <article className="lab-card">
            <span>Analytics dashboard</span>
            <h3>ATS trends and recruiter behavior</h3>
            {industryScores.map((score) => (
              <div className="bar-row" key={score.label}>
                <span>{score.label}</span>
                <meter min="0" max="100" value={score.value}>{score.value}</meter>
                <strong>{score.value}</strong>
              </div>
            ))}
          </article>

          <article className="lab-card">
            <span>Collaboration</span>
            <h3>Review comments</h3>
            <input value={comment} onChange={(event) => setComment(event.target.value)} />
            <button type="button" onClick={() => setComments((current) => [comment, ...current])}>
              Add comment
            </button>
            <ul>
              {comments.map((item, index) => (
                <li key={`${item}-${index}`}>{item}</li>
              ))}
            </ul>
          </article>

          <article className="lab-card">
            <span>Languages and export</span>
            <h3>Multi-language resume headings</h3>
            <select value={language} onChange={(event) => setLanguage(event.target.value)}>
              {Object.keys(languageHeadings).map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
            <p>{languageHeadings[language].join(" | ")}</p>
            <button type="button" onClick={() => window.print()}>Print or save PDF</button>
          </article>

          <article className="lab-card">
            <span>QR and sharing</span>
            <h3>Online resume share card</h3>
            <div className="qr-box" aria-label="QR code style preview">
              {Array.from({ length: 49 }).map((_, index) => (
                <i key={index} className={index % 2 === 0 || index % 5 === 0 ? "active" : ""} />
              ))}
            </div>
            <p>Share link: resumeai.local/{name.toLowerCase().replace(/\s+/g, "-") || "your-name"}</p>
          </article>

          <article className="lab-card">
            <span>Admin, payments, security</span>
            <h3>SaaS control center preview</h3>
            <ul>
              <li>Admin can manage users, templates, AI usage, and moderation.</li>
              <li>Premium plans include AI credits, templates, and unlimited downloads.</li>
              <li>Security plan includes encryption, secure login, anti-copy controls, and GDPR readiness.</li>
              <li>Enterprise layer includes API system, recruiter portal, and university dashboard.</li>
            </ul>
          </article>

          <article className="lab-card">
            <span>Future AI modules</span>
            <h3>Voice, video, heatmap, blockchain, avatar coach</h3>
            <ul>
              <li>Voice builder: browser speech-to-text integration can fill resume fields.</li>
              <li>Video resume: generate script and intro sequence from resume data.</li>
              <li>Heatmap: track section views after online resume hosting is connected.</li>
              <li>Blockchain: store certificate hashes after verification APIs are connected.</li>
              <li>Avatar coach: connect a talking AI mentor once avatar service is selected.</li>
            </ul>
          </article>
        </div>
      </div>
    </section>
  );
}
