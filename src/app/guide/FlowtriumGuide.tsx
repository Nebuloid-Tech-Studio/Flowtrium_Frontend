"use client";

import {
  ArrowDown, ArrowLeft, ArrowRight, BookOpen, Check, CheckCheck,
  ChevronDown, Clock3, FileText, FolderOpen, HelpCircle, LayoutGrid,
  ListChecks, Menu, Play, RotateCcw, Search, Settings2, Users, X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { lifecycleProgress } from "@/lib/task-lifecycle";
import { faqs, type GuideRole, lessons, roleGuidance, roles } from "./lessons";
import styles from "./guide.module.css";

const lessonIcons = [BookOpen, Users, FolderOpen, ListChecks, CheckCheck, FileText, Users, LayoutGrid, Settings2];
const practiceStages = [
  { status: "Assigned", text: "You're the assignee. Open your task and choose Start work in the Progress card.", action: "Start work", role: "Assignee" },
  { status: "In Progress", text: "Add the finished file or a live link and leave any context in a comment. Then submit your work.", action: "Submit For Review", role: "Assignee" },
  { status: "Under Review", text: "Now you're the reviewer. Check the submission, then approve it or request a revision with feedback.", action: "Approve", role: "Project manager / Owner" },
  { status: "Revision Required", text: "The reviewer asked for changes. Read their comment and resume work before submitting again.", action: "Resume work", role: "Assignee" },
  { status: "Completed", text: "Approved! The task is complete. Its review history records the journey and the decision.", action: "Try again", role: "Team" },
];

function TaskPractice() {
  const [stage, setStage] = useState(0);
  const current = practiceStages[stage];
  const progress = lifecycleProgress({
    status: { id: `example-${stage}`, name: current.status, color: "#48795b" },
    assignee: true,
  });

  function advance() {
    const nextStage = [1, 2, 4, 1, 0][stage];
    setStage(nextStage);
  }

  return (
    <section className={styles.practice} id="practice" aria-labelledby="practice-title">
      <div className={styles.practiceIntro}>
        <span className={styles.eyebrow}><Play size={13} /> LEARN BY DOING</span>
        <h2 id="practice-title">One task.<br />The whole workflow.</h2>
        <p>Walk through an example as the assignee and reviewer. See what happens at each step.</p>
        <span className={styles.exampleLabel}>Interactive example · Sample task</span>
      </div>
      <div className={styles.demoCard}>
        <div className={styles.demoTop}><span>WEBSITE LAUNCH</span><span className={styles.status}>{current.status}</span></div>
        <h3>Prepare the homepage design</h3>
        <div className={styles.demoMeta}><span className={styles.avatar}>JD</span><span>Jamie Davis <small>Assignee</small></span><span className={styles.demoPriority}>High priority</span></div>
        <div className={styles.progressLabel}><span>Task progress</span><strong>{progress}%</strong></div>
        <progress className={styles.progress} max={100} value={progress} aria-label="Example task progress" />
        <div className={styles.demoExplanation} aria-live="polite"><span>Acting as {current.role}</span><p>{current.text}</p></div>
        <div className={styles.demoActions}>
          <button type="button" className={styles.primaryButton} onClick={advance}>{stage === 4 ? <RotateCcw size={14} /> : <ArrowRight size={14} />}{current.action}</button>
          {stage === 2 && <button type="button" className={styles.revisionButton} onClick={() => setStage(3)}>Request Revision</button>}
          {stage > 0 && stage !== 4 && <button type="button" className={styles.textButton} onClick={() => setStage(0)} aria-label="Reset task example"><RotateCcw size={15} /></button>}
        </div>
      </div>
    </section>
  );
}

export default function FlowtriumGuide() {
  const [role, setRole] = useState<GuideRole>("Everyone");
  const [query, setQuery] = useState("");
  const [activeId, setActiveId] = useState(lessons[0].id);
  const [completed, setCompleted] = useState<string[]>([]);
  const [storageMessage, setStorageMessage] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const readerTitle = useRef<HTMLHeadingElement>(null);
  const activeLesson = lessons.find((lesson) => lesson.id === activeId) ?? lessons[0];
  const searchTerm = query.trim().toLowerCase();
  const roleLessons = lessons.filter((lesson) => role === "Everyone" || lesson.roles.includes(role));
  const visibleLessons = roleLessons.filter((lesson) =>
    [lesson.title, lesson.summary, lesson.category, lesson.tip, lesson.path, ...lesson.steps.flatMap((step) => [step.title, step.text])]
      .join(" ").toLowerCase().includes(searchTerm),
  );
  const completedInRole = roleLessons.filter((lesson) => completed.includes(lesson.id)).length;
  const nextLesson = roleLessons[roleLessons.findIndex((lesson) => lesson.id === activeId) + 1];

  useEffect(() => {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem("flowtrium-guide-completed") ?? "[]");
      if (Array.isArray(saved)) {
        setCompleted(saved.filter((id): id is string => typeof id === "string" && lessons.some((lesson) => lesson.id === id)));
      }
    } catch {
      setStorageMessage("Lesson progress is available for this visit. Browser storage is unavailable.");
    }
  }, []);

  function openLesson(id: string) {
    setActiveId(id);
    setMenuOpen(false);
    requestAnimationFrame(() => {
      readerTitle.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      readerTitle.current?.focus({ preventScroll: true });
    });
  }

  function changeRole(value: GuideRole) {
    setRole(value);
    if (value !== "Everyone" && !activeLesson.roles.includes(value)) setActiveId(lessons[0].id);
  }

  function toggleComplete() {
    const updated = completed.includes(activeId) ? completed.filter((id) => id !== activeId) : [...completed, activeId];
    setCompleted(updated);
    try {
      localStorage.setItem("flowtrium-guide-completed", JSON.stringify(updated));
    } catch {
      setStorageMessage("Lesson progress is available for this visit. Browser storage is unavailable.");
    }
  }

  return (
    <div className={styles.guide}>
      <a className={styles.skipLink} href="#learn">Skip to lessons</a>
      <header className={styles.header}>
        <Link href="/guide" className={styles.brand} aria-label="Flowtrium learning home"><Image src="/logo/logomark.png" alt="" width={32} height={32} /><span>Flowtrium<span className={styles.brandDivider} /> <small>Learn</small></span></Link>
        <nav className={styles.headerNav} aria-label="Guide navigation"><a href="#learn" className={styles.currentNav}>The guide</a><a href="#practice">Try a workflow</a><a href="#questions">FAQs</a></nav>
        <Link href="/dashboard" className={styles.workspaceLink}>Open workspace <ArrowRight size={15} /></Link>
        <button type="button" className={styles.menuButton} onClick={() => setMenuOpen(!menuOpen)} aria-expanded={menuOpen} aria-controls="guide-sidebar" aria-label={menuOpen ? "Close lesson menu" : "Open lesson menu"}>{menuOpen ? <X size={21} /> : <Menu size={21} />}</button>
      </header>

      <div className={styles.layout}>
        <aside id="guide-sidebar" className={`${styles.sidebar} ${menuOpen ? styles.sidebarOpen : ""}`}>
          <div className={styles.sidebarHeading}><BookOpen size={17} /><span>Your workspace handbook</span></div>
          <p className={styles.navLabel}>LEARNING PATH</p>
          <nav aria-label="Lessons" className={styles.lessonNav}>
            {roleLessons.map((lesson) => {
              const Icon = lessonIcons[lessons.indexOf(lesson)];
              return <button type="button" key={lesson.id} onClick={() => openLesson(lesson.id)} aria-current={activeId === lesson.id ? "step" : undefined} className={activeId === lesson.id ? styles.activeLesson : ""}><Icon size={17} /><span>{lesson.category}</span>{completed.includes(lesson.id) && <Check size={14} className={styles.completeIcon} />}</button>;
            })}
          </nav>
          <div className={styles.sidebarProgress}>
            <div><span>Your progress</span><strong>{completedInRole}/{roleLessons.length}</strong></div>
            <progress className={styles.progress} max={roleLessons.length} value={completedInRole} aria-label="Lessons completed" />
            <p>{completedInRole === roleLessons.length ? "You're all caught up. Revisit any lesson." : "A little learning. A smoother workday."}</p>
            <small>Saved in this browser{role !== "Everyone" ? ` · ${role} path` : ""}</small>
            {storageMessage && <p role="status">{storageMessage}</p>}
          </div>
          <a href="#questions" className={styles.sidebarHelp}><HelpCircle size={17} /><span>A question along the way?</span><ArrowRight size={14} /></a>
          <div className={styles.edition}>BETA 1 HANDBOOK<span>Updated November 17, 2026</span></div>
        </aside>

        <main className={styles.main}>
          <section className={styles.hero} aria-labelledby="guide-heading">
            <div className={styles.heroCopy}>
              <span className={styles.eyebrow}><span className={styles.greenDot} /> THE FLOWTRIUM GUIDE</span>
              <h1 id="guide-heading">Good work starts<br />with a little <em>know-how.</em></h1>
              <p>Your guide to bringing people, projects, and progress together. Get comfortable with Flowtrium, one step at a time.</p>
              <div className={styles.heroActions}><button type="button" className={styles.primaryButton} onClick={() => openLesson("getting-started")}>Start with the basics <ArrowRight size={16} /></button><a href="#learn">Explore the lessons <ArrowDown size={15} /></a></div>
              <div className={styles.heroFacts}><span><BookOpen size={14} />9 practical lessons</span><span><Clock3 size={14} />Learn at your own pace</span></div>
            </div>
            <div className={styles.workflowIllustration} aria-label="Workflow overview from organizing a project to completing a task">
              <div className={styles.illustrationHeading}><span className={styles.greenDot} /> A CLEAR PATH FROM IDEA TO DONE</div>
              <div className={`${styles.flowCard} ${styles.flowProject}`}><span className={styles.flowIcon}><FolderOpen size={20} /></span><div><small>MAKE A PLAN</small><strong>A home for your next idea</strong><span>Project · People · Milestones</span></div><Check size={16} /></div>
              <div className={styles.connector}><span /><ArrowDown size={16} /></div>
              <div className={`${styles.flowCard} ${styles.flowTask}`}><span className={styles.flowIcon}><ListChecks size={20} /></span><div><small>MOVE IT FORWARD</small><strong>Clear tasks. Shared progress.</strong><span>Assign → Work → Review</span></div></div>
              <div className={styles.connector}><span /><ArrowDown size={16} /></div>
              <div className={styles.flowDone}><span><CheckCheck size={19} /></span><strong>Something great, delivered.</strong></div>
              <span className={styles.illustrationCaption}>Your everyday workflow, connected.</span>
            </div>
          </section>

          <section className={styles.learningSection} id="learn" aria-labelledby="lessons-heading">
            <div className={styles.sectionHeader}><div><span className={styles.eyebrow}>BUILD YOUR CONFIDENCE</span><h2 id="lessons-heading">Make yourself at home.</h2><p>Pick a topic, or follow the path from the beginning.</p></div><label className={styles.roleSelect}><Users size={15} /><span className={styles.srOnly}>Choose your role</span><select value={role} onChange={(event) => changeRole(event.target.value as GuideRole)}>{roles.map((item) => <option key={item} value={item}>{item === "Everyone" ? "All roles" : item}</option>)}</select><ChevronDown size={14} /></label></div>
            <p className={styles.roleGuidance}>{roleGuidance[role]}</p>
            <div className={styles.searchBox}><Search size={18} /><label htmlFor="lesson-search" className={styles.srOnly}>Search lessons</label><input id="lesson-search" type="search" placeholder="What would you like to learn? Try “files” or “approvals”" value={query} onChange={(event) => setQuery(event.target.value)} />{query && <button type="button" onClick={() => setQuery("")} aria-label="Clear search"><X size={16} /></button>}<span aria-live="polite">{visibleLessons.length} lessons</span></div>
            <div className={styles.lessonGrid}>
              {visibleLessons.map((lesson) => {
                const Icon = lessonIcons[lessons.indexOf(lesson)];
                return <button type="button" className={`${styles.lessonCard} ${activeId === lesson.id ? styles.selectedCard : ""}`} key={lesson.id} onClick={() => openLesson(lesson.id)}><div className={styles.cardTop}><span className={styles.lessonIcon}><Icon size={20} /></span><span>{completed.includes(lesson.id) ? <><Check size={13} /> Read</> : <><Clock3 size={12} /> {lesson.minutes} min</>}</span></div><small>{lesson.category}</small><h3>{lesson.title}</h3><p>{lesson.summary}</p><span className={styles.cardLink}>Read the guide <ArrowRight size={15} /></span></button>;
              })}
            </div>
            {visibleLessons.length === 0 && <div className={styles.emptyState}><Search size={25} /><h3>No matching lessons</h3><p>Try a different term or choose All roles to explore the full guide.</p><button type="button" className={styles.secondaryButton} onClick={() => { setQuery(""); changeRole("Everyone"); }}>Show all lessons</button></div>}
          </section>

          <article className={styles.reader} aria-labelledby="lesson-title">
            <div className={styles.readerHeading}><span className={styles.eyebrow}>{activeLesson.category}</span><span><Clock3 size={13} /> {activeLesson.minutes} min read</span></div>
            <h2 id="lesson-title" ref={readerTitle} tabIndex={-1}>{activeLesson.title}</h2>
            <p className={styles.readerSummary}>{activeLesson.summary}</p>
            <div className={styles.breadcrumb}><FolderOpen size={15} /><span>{activeLesson.path}</span></div>
            <ol className={styles.steps}>{activeLesson.steps.map((step, index) => <li key={step.title}><span className={styles.stepNumber}>{index + 1}</span><div><h3>{step.title}</h3><p>{step.text}</p></div></li>)}</ol>
            <div className={styles.tip}><BookOpen size={18} /><p>{activeLesson.tip}</p></div>
            <div className={styles.readerActions}><button type="button" className={completed.includes(activeId) ? styles.completedButton : styles.primaryButton} aria-pressed={completed.includes(activeId)} onClick={toggleComplete}><Check size={16} />{completed.includes(activeId) ? "Lesson completed" : "Mark as complete"}</button><Link href={activeLesson.href} className={styles.openInApp}>Open in workspace <ArrowRight size={15} /></Link>{nextLesson && <button type="button" className={styles.nextLesson} onClick={() => openLesson(nextLesson.id)}>Next lesson <ArrowRight size={16} /></button>}</div>
          </article>

          <TaskPractice />

          <section className={styles.faqSection} id="questions" aria-labelledby="faq-title"><div className={styles.sectionHeader}><div><span className={styles.eyebrow}>A LITTLE EXTRA HELP</span><h2 id="faq-title">The things you might wonder.</h2></div><HelpCircle size={25} /></div><div className={styles.faqList}>{faqs.map((faq) => <details key={faq.question}><summary>{faq.question}<ChevronDown size={17} /></summary><p>{faq.answer}</p></details>)}</div><Link href="/help-support" className={styles.supportLink}>Visit Help & Support <ArrowRight size={15} /></Link></section>

          <aside className={styles.versionNote}><BookOpen size={18} /><div><strong>About this guide</strong><p>Based on WORK_COMPLETED.md through November 17, 2026, including the local updates in sections 18 and 19. The document records production through October 28. Feature availability follows your workspace's deployed version and your permissions.</p></div></aside>
          <footer className={styles.footer}><span>Flowtrium <span>·</span> A little clarity for your workday.</span><a href="#guide-heading"><ArrowLeft size={13} className={styles.backToTop} /> Back to top</a></footer>
        </main>
      </div>
    </div>
  );
}
