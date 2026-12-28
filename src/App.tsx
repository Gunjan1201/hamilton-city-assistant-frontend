
import {
  ArrowDown,
  ArrowRight,
  Code2,
  UserRound,
  Globe2,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Workflow,
} from "lucide-react";

import "./App.css";
import ChatWidget from "./components/ChatWidget";

const focusAreas = [
  {
    number: "01",
    title: "Engineering decisions",
    description:
      "The trade-offs, design choices, and reasoning behind how the assistant is built.",
    icon: Workflow,
    status: "Documentation coming soon",
  },
  {
    number: "02",
    title: "System architecture",
    description:
      "How source ingestion, processing, retrieval, and answer generation fit together.",
    icon: Sparkles,
    status: "Documentation coming soon",
  },
  {
    number: "03",
    title: "Testing and evaluation",
    description:
      "What was measured, what the results showed, and where the system can improve.",
    icon: ShieldCheck,
    status: "Documentation coming soon",
  },
];

function App() {
  return (
    <div className="site-shell">
      <header className="site-header">
        <a className="wordmark" href="#home" aria-label="The Hammer home">
          <span className="wordmark-mark">H</span>
          <span>THE HAMMER</span>
        </a>

        <nav className="header-nav" aria-label="Main navigation">
          <a href="#about">My story</a>
          <a href="#objective">Objective & vision</a>
          <a href="#decisions">Engineering decisions</a>
        </nav>

        <a className="header-contact" href="mailto:hello@example.com">
          Get in touch <ArrowRight size={15} />
        </a>
      </header>

      <main>
        {/* HOME: MEET THE HAMMER */}

        <section className="project-section" id="home">
          <div className="section-wrap project-wrap">
            <div className="project-heading">
              <div>
                <h2>Meet The Hammer.</h2>
                <p className="project-subtitle">
                  A chatbot assistant built to help people find Hamilton
                  municipal information through verified City sources.
                </p>
              </div>

              <div className="project-tag">INDEPENDENT AI PROJECT</div>
            </div>

            <div className="project-overview">
              <div className="project-overview-main">
                <div className="project-symbol">
                  <MessageCircle size={27} />
                </div>

                <h3>Find the information. See where it came from.</h3>

                <p>
                  The City website already contains the information. The
                  Hammer is my attempt to offer another way to reach it:
                  ask a question in everyday language, get a focused response,
                  and follow links back to the relevant City of Hamilton
                  pages to check the original information.
                </p>

                <p>
                  I built The Hammer as an independent project using
                  retrieval-augmented generation (RAG), with approved
                  Hamilton.ca pages as its knowledge source.
                </p>

                <p className="independence-note">
                  <ShieldCheck size={16} />
                  This is an independent learning project. It is not an
                  official City of Hamilton service and is not affiliated
                  with the City.
                </p>
              </div>

              <div className="project-facts">
                <div>
                  <span>PROJECT TYPE</span>
                  <strong>AI engineering / RAG</strong>
                </div>

                <div>
                  <span>INFORMATION SCOPE</span>
                  <strong>Approved Hamilton.ca pages</strong>
                </div>

                <div>
                  <span>PRIMARY FOCUS</span>
                  <strong>Grounded answers with sources</strong>
                </div>

                <div>
                  <span>APPROACH</span>
                  <strong>Build, measure, improve</strong>
                </div>
              </div>
            </div>

            <div className="hero-actions">
              <a className="button-primary" href="#about">
                My story <ArrowRight size={17} />
              </a>

              <a className="button-secondary" href="#objective">
                Why I built it
              </a>
            </div>
          </div>
        </section>

        {/* 01: A LITTLE ABOUT ME */}

        <section className="hero-section" id="about">
          <div className="section-wrap">
            <div className="section-kicker">01 / A LITTLE ABOUT ME</div>

            <div className="hero-inner">
              <div className="hero-copy">
                <h1>
                  I am
                  <br />
                  <span>Gunjan Bhoi.</span>
                </h1>

                <div className="hero-description">
                  <p>
                    I’m transitioning into AI with a focus on turning what I
                    learn into practical, real-world applications. To me,
                    becoming a good AI engineer is about more than understanding
                    concepts. It’s about making thoughtful engineering decisions,
                    understanding the trade-offs behind them, and building
                    applications that are reliable and secure.
                  </p>

                  <p>
                    The Hammer is my first major step in that journey. It gives
                    me an opportunity to put what I learn into practice, work
                    through real engineering challenges, and build something
                    meaningful for the community I live in.
                  </p>
                </div>

                
              </div>
            </div>
          </div>

          <a className="scroll-cue" href="#objective">
            <ArrowDown size={15} /> CONTINUE READING
          </a>
        </section>

        {/* 02: OBJECTIVE, VISION AND GOALS */}

        <section className="intro-section section-wrap" id="objective">
          <div className="section-kicker">02 / OBJECTIVE, VISION & GOALS</div>

          <div className="intro-grid">
            <h2>
              Learning by
              <br />
              <span>building in public.</span>
            </h2>

            <div className="intro-copy">
              <p>
                I’m transitioning into AI and wanted to do more than learn
                concepts in theory. I wanted to understand how the pieces work,
                make decisions about how they fit together, and apply what I
                learned through hands-on building.
              </p>

              <p>
                I had noticed that several cities and municipalities around
                Hamilton had introduced chatbot assistants to help people
                navigate services and find information more quickly. That
                made me think about the experience here in Hamilton.
              </p>

              <p>
                I live in Hamilton and have used the City of Hamilton website
                from time to time. It is a rich source of information, with
                details residents need. My question was simple: could I make
                it easier to find the right information quickly, while keeping
                answers grounded in verified City sources?
              </p>
            </div>
          </div>
        </section>

        {/* 03: HOW I BUILT IT */}

        <section className="documentation-section section-wrap" id="decisions">
          <div className="section-kicker">03 / HOW I BUILT IT</div>

          <div className="documentation-heading">
            <h2>The code is only part of the work.</h2>

            <p>
              I built The Hammer with help from AI tools including ChatGPT,
              Claude, and Gemini. Tools such as Claude Code, Codex, Copilot,
              and Gemini have made writing code much more accessible. But
              the most important thing I’ve learned is how much the outcome
              depends on the engineering decisions behind that code.
            </p>
          </div>

          <div className="decision-intro">
            There is no single formula for building an AI application. Every
            choice involves variables and trade-offs: cost, latency, answer
            accuracy, retrieval quality, complexity, and maintainability.
            Improving one area can affect another. I want to document the
            choices I made, why I made them, and what I gave up in return.
          </div>

          <div className="documentation-grid">
            {focusAreas.map((item) => {
              const Icon = item.icon;

              return (
                <article className="documentation-card" key={item.number}>
                  <div className="doc-card-top">
                    <span>{item.number}</span>
                    <Icon size={20} strokeWidth={1.7} />
                  </div>

                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                  <div className="doc-card-status">{item.status}</div>
                </article>
              );
            })}
          </div>
        </section>

        {/* 04: EXPLORE THE PROJECT */}

        <section className="closing-section" id="explore">
          <div className="section-wrap closing-inner">
            <div>
              <div className="section-kicker">04 / EXPLORE THE PROJECT</div>

              <h2>Try The Hammer. Then explore how it was built.</h2>

              <p>
                Open the chat in the corner to ask a question. You can also
                explore the engineering decisions and trade-offs behind the
                project as the documentation takes shape.
              </p>
            </div>

            <div className="social-links">
              <a
                href="https://github.com/your-username"
                target="_blank"
                rel="noreferrer"
              >
                <Code2 size={18} /> GitHub <ArrowRight size={15} />
              </a>

              <a
                href="https://www.linkedin.com/in/your-profile/"
                target="_blank"
                rel="noreferrer"
              >
                <UserRound size={18} /> LinkedIn <ArrowRight size={15} />
              </a>

              <a
                href="https://your-portfolio.example.com"
                target="_blank"
                rel="noreferrer"
              >
                <Globe2 size={18} /> Portfolio <ArrowRight size={15} />
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <a className="wordmark footer-wordmark" href="#home">
          <span className="wordmark-mark">GB</span>
          <span>THE HAMMER</span>
        </a>

        <span>An independent AI engineering project by Gunjan Bhoi.</span>

        <a href="#home">Back to top ↑</a>
      </footer>

      <ChatWidget />
    </div>
  );
}

export default App;
