import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import "../styles/pages/home.css";

const ROLE_HOME = {
  student: "/dashboard",
  staff: "/review",
  admin: "/admin",
};

const SAMPLE_DEPARTMENTS = [
  { name: "Library", status: "Approved", pillClass: "home-pill--approved" },
  {
    name: "Accounts/Fee Office",
    status: "Approved",
    pillClass: "home-pill--approved",
  },
  {
    name: "Hostel",
    status: "Info Required",
    pillClass: "home-pill--info-required",
  },
  { name: "Department", status: "Pending", pillClass: "home-pill--pending" },
  { name: "Sports", status: "Approved", pillClass: "home-pill--approved" },
];

const HOW_IT_WORKS_STEPS = [
  {
    step: "01",
    title: "Register & Login",
    description:
      "Create your student account with your university email and registration number, then sign in.",
    icon: "user",
    soon: false,
  },
  {
    step: "02",
    title: "Submit One Application",
    description:
      "Submit a single digital clearance request instead of carrying paper forms across campus.",
    icon: "document",
    soon: false,
  },
  {
    step: "03",
    title: "Departments Review",
    description:
      "All five clearance offices receive your application simultaneously and update their decision.",
    icon: "layers",
    soon: false,
  },
  {
    step: "04",
    title: "Respond if Info Required",
    description:
      "If any office asks for clarification, reply directly on your dashboard without restarting.",
    icon: "message",
    soon: false,
  },
  {
    step: "05",
    title: "Download QR Certificate",
    description:
      "Once every office approves, receive your digitally verifiable clearance certificate.",
    icon: "qr",
    soon: true,
  },
];

const DEPARTMENTS = [
  {
    name: "Library",
    description:
      "Verifies returned textbooks, library membership cards, and outstanding fines.",
    icon: "book",
  },
  {
    name: "Accounts/Fee Office",
    description:
      "Confirms semester tuition, examination fees, and university dues are fully settled.",
    icon: "receipt",
  },
  {
    name: "Hostel",
    description:
      "Checks room checkout, key handover, and hostel accommodation or mess balances.",
    icon: "home",
  },
  {
    name: "Department (Institute of Computing)",
    description:
      "Confirms lab equipment return, project submissions, and departmental clearance.",
    icon: "cpu",
  },
  {
    name: "Sports Office",
    description:
      "Verifies that issued sports kits and athletic inventory have been returned.",
    icon: "trophy",
  },
];

const KEY_FEATURES = [
  {
    title: "Single Application Routing",
    description:
      "One submission automatically creates clearance tracks for all five university departments.",
    comingSoon: false,
  },
  {
    title: "Information Required State",
    description:
      "Departments can request missing details instead of flat rejection, letting you respond online.",
    comingSoon: false,
  },
  {
    title: "Department-Wise Status Tracking",
    description:
      "View Pending, Approved, Information Required, or Rejected status for every office at a glance.",
    comingSoon: false,
  },
  {
    title: "Role-Based Access Control",
    description:
      "Dedicated secure workflows for students, department staff reviewers, and administrators.",
    comingSoon: false,
  },
  {
    title: "Auto Fee Verification",
    description:
      "Automated reconciliation with university fee ledgers to speed up Accounts clearance.",
    comingSoon: true,
  },
  {
    title: "OCR Receipt Reading",
    description:
      "Smart extraction of challan and receipt details from uploaded payment slips.",
    comingSoon: true,
  },
  {
    title: "AI Chatbot Assistant",
    description:
      "Instant guidance on clearance requirements, pending remarks, and department policies.",
    comingSoon: true,
  },
  {
    title: "QR-Verified Certificate",
    description:
      "Downloadable digital clearance certificate with a scannable QR authenticity check.",
    comingSoon: true,
  },
];

const STATS = [
  { value: "5", label: "Departments" },
  { value: "1", label: "Single Application" },
  { value: "3", label: "Roles (Student, Staff, Admin)" },
  { value: "100%", label: "Online" },
];

const FAQ_ITEMS = [
  {
    question: "Who can apply?",
    answer:
      "Students of KUST Institute of Computing can register using their full name, university email, and registration number to submit a clearance application.",
  },
  {
    question: "What does Information Required mean?",
    answer:
      "When a department needs extra details or action before approving, it marks your clearance as Information Required with a note. You can reply directly from your Student Dashboard.",
  },
  {
    question: "How do I track my application?",
    answer:
      "Sign in to your account to open the Student Dashboard. You will see your overall application status along with live status cards for all five departments.",
  },
  {
    question: "What if my application is rejected?",
    answer:
      "If a department marks your status as Rejected, check the note provided on your dashboard and contact that office with your registration number to resolve the issue.",
  },
];

function SectionIcon({ type }) {
  switch (type) {
    case "user":
      return (
        <svg className="home-svg-icon" viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M20 21a8 8 0 0 0-16 0M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "document":
      return (
        <svg className="home-svg-icon" viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M14 2v6h6M8 13h8M8 17h5"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "layers":
      return (
        <svg className="home-svg-icon" viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M12 2L2 7l10 5 10-5-10-5zM2 12l10 5 10-5M2 17l10 5 10-5"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "message":
      return (
        <svg className="home-svg-icon" viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "qr":
      return (
        <svg className="home-svg-icon" viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h3v3h-3zM17 17h3v3h-3zM20 14v.01"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "book":
      return (
        <svg className="home-svg-icon" viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "receipt":
      return (
        <svg className="home-svg-icon" viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M6 2h12v20l-3-2-3 2-3-2-3 2V2zM9 7h6M9 11h6M9 15h4"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "home":
      return (
        <svg className="home-svg-icon" viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9.5z"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "cpu":
      return (
        <svg className="home-svg-icon" viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M7 7h10v10H7zM9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    default:
      return (
        <svg className="home-svg-icon" viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4zM5 6H3a2 2 0 0 0 0 4h2M19 6h2a2 2 0 0 1 0 4h-2"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
}

export default function HomePage() {
  const { user, token } = useAuth();
  const location = useLocation();
  const [openFaqIndex, setOpenFaqIndex] = useState(0);

  const isLoggedIn = Boolean(token && user);
  const dashboardRoute = ROLE_HOME[user?.role] || "/dashboard";
  const primaryCtaTo = isLoggedIn ? dashboardRoute : "/register";
  const secondaryCtaTo = isLoggedIn ? dashboardRoute : "/login";

  useEffect(() => {
    if (location.hash) {
      const targetId = location.hash.replace("#", "");
      document
        .getElementById(targetId)
        ?.scrollIntoView({ behavior: "smooth" });
    }
  }, [location.hash]);

  const toggleFaq = (index) => {
    setOpenFaqIndex((prev) => (prev === index ? -1 : index));
  };

  return (
    <div className="home-page">
      <main>
        {/* Hero Section */}
        <section className="home-hero">
          <div className="home-container home-hero-grid">
            <div className="home-hero-content">
              <div className="home-eyebrow">
                KUST Institute of Computing — Digital Portal
              </div>
              <h1 className="home-hero-title">
                University Clearance, Made Simple &amp; Digital
              </h1>
              <p className="home-hero-subtitle">
                Submit one application. Track every department. Get your
                clearance online.
              </p>

              <div className="home-hero-actions">
                <Link
                  to={primaryCtaTo}
                  className="home-btn home-btn--primary"
                >
                  Start Clearance Application
                </Link>
                <Link
                  to={secondaryCtaTo}
                  className="home-btn home-btn--secondary"
                >
                  Track Application Status
                </Link>
              </div>

              <div className="home-hero-chips">
                <span className="home-chip">
                  <svg
                    className="home-chip-icon"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path
                      d="M5 12l5 5L20 7"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  No more paper forms
                </span>
                <span className="home-chip">
                  <svg
                    className="home-chip-icon"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path
                      d="M12 6v6l4 2M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  Status tracking
                </span>
                <span className="home-chip">
                  <svg
                    className="home-chip-icon"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path
                      d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  QR certificate
                  <span className="home-badge-soon">Soon</span>
                </span>
              </div>
            </div>

            {/* Static Sample Application Card */}
            <aside
              className="home-sample-card"
              aria-label="Sample clearance application preview"
            >
              <div className="home-sample-header">
                <div>
                  <h2 className="home-sample-title">Sample Application</h2>
                  <p className="home-sample-meta">
                    Reg No: KUST-BSCS-2023-042
                  </p>
                </div>
                <span className="home-sample-caption">Sample</span>
              </div>

              <div className="home-sample-table-wrap">
                <table className="home-sample-table">
                  <thead>
                    <tr>
                      <th scope="col">Department</th>
                      <th scope="col">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {SAMPLE_DEPARTMENTS.map((dept) => (
                      <tr key={dept.name}>
                        <td className="home-sample-dept">{dept.name}</td>
                        <td>
                          <span className={`home-pill ${dept.pillClass}`}>
                            {dept.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="home-sample-footer">
                <span>Static illustration</span>
                <span className="home-sample-progress">3 of 5 Approved</span>
              </div>
            </aside>
          </div>
        </section>

        {/* Problem vs Solution */}
        <section className="home-section home-section--white">
          <div className="home-container">
            <div className="home-section-head">
              <span className="home-section-tag">Why Go Digital</span>
              <h2 className="home-section-title">
                From Manual Paperwork to Clear Progress
              </h2>
              <p className="home-section-desc">
                Replace campus-wide office visits with one streamlined online
                workflow built for students and department reviewers.
              </p>
            </div>

            <div className="home-compare-grid">
              <article className="home-compare-card home-compare-card--old">
                <div className="home-compare-badge home-compare-badge--old">
                  The Old Way
                </div>
                <h3 className="home-compare-title">
                  Slow, manual, and unpredictable
                </h3>
                <ul className="home-compare-list">
                  <li className="home-compare-item">
                    <span
                      className="home-compare-marker home-compare-marker--old"
                      aria-hidden="true"
                    >
                      ✕
                    </span>
                    Visit 5 offices across campus just to collect signatures
                  </li>
                  <li className="home-compare-item">
                    <span
                      className="home-compare-marker home-compare-marker--old"
                      aria-hidden="true"
                    >
                      ✕
                    </span>
                    Paper form gets lost or misplaced between desks
                  </li>
                  <li className="home-compare-item">
                    <span
                      className="home-compare-marker home-compare-marker--old"
                      aria-hidden="true"
                    >
                      ✕
                    </span>
                    Staff unavailable, causing repeated trips and delays
                  </li>
                </ul>
              </article>

              <article className="home-compare-card home-compare-card--new">
                <div className="home-compare-badge home-compare-badge--new">
                  The New Way
                </div>
                <h3 className="home-compare-title">
                  Centralized, transparent, and trackable
                </h3>
                <ul className="home-compare-list">
                  <li className="home-compare-item">
                    <span
                      className="home-compare-marker home-compare-marker--new"
                      aria-hidden="true"
                    >
                      ✓
                    </span>
                    One online application routed to every office automatically
                  </li>
                  <li className="home-compare-item">
                    <span
                      className="home-compare-marker home-compare-marker--new"
                      aria-hidden="true"
                    >
                      ✓
                    </span>
                    Department-wise tracking from your student dashboard
                  </li>
                  <li className="home-compare-item">
                    <span
                      className="home-compare-marker home-compare-marker--new"
                      aria-hidden="true"
                    >
                      ✓
                    </span>
                    Information Required state instead of flat rejection
                  </li>
                </ul>
              </article>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="home-section">
          <div className="home-container">
            <div className="home-section-head">
              <span className="home-section-tag">Process</span>
              <h2 className="home-section-title">How It Works</h2>
              <p className="home-section-desc">
                Five clear steps from registration to full departmental
                clearance.
              </p>
            </div>

            <div className="home-steps-grid">
              {HOW_IT_WORKS_STEPS.map((item) => (
                <article key={item.step} className="home-step-card">
                  <div className="home-step-top">
                    <span className="home-step-number">{item.step}</span>
                    <span className="home-icon-box">
                      <SectionIcon type={item.icon} />
                    </span>
                  </div>
                  <div className="home-step-title-row">
                    <h3 className="home-step-title">{item.title}</h3>
                    {item.soon && (
                      <span className="home-badge-soon">Soon</span>
                    )}
                  </div>
                  <p className="home-step-desc">{item.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Departments Section */}
        <section id="departments" className="home-section home-section--white">
          <div className="home-container">
            <div className="home-section-head">
              <span className="home-section-tag">Clearance Offices</span>
              <h2 className="home-section-title">Participating Departments</h2>
              <p className="home-section-desc">
                Every student clearance application is reviewed across these
                five KUST offices.
              </p>
            </div>

            <div className="home-dept-grid">
              {DEPARTMENTS.map((dept) => (
                <article key={dept.name} className="home-dept-card">
                  <span className="home-icon-box home-icon-box--soft">
                    <SectionIcon type={dept.icon} />
                  </span>
                  <h3 className="home-dept-title">{dept.name}</h3>
                  <p className="home-dept-desc">{dept.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Key Features Grid (8 cards) */}
        <section className="home-section">
          <div className="home-container">
            <div className="home-section-head">
              <span className="home-section-tag">Capabilities</span>
              <h2 className="home-section-title">Key Features</h2>
              <p className="home-section-desc">
                Built for reliable digital clearance today, with upcoming smart
                automations clearly marked.
              </p>
            </div>

            <div className="home-features-grid">
              {KEY_FEATURES.map((feature) => (
                <article key={feature.title} className="home-feature-card">
                  <div className="home-feature-header">
                    <h3 className="home-feature-title">{feature.title}</h3>
                    {feature.comingSoon && (
                      <span className="home-badge-coming-soon">
                        Coming soon
                      </span>
                    )}
                  </div>
                  <p className="home-feature-desc">{feature.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Stats Strip */}
        <section className="home-stats-section" aria-label="Portal summary">
          <div className="home-container">
            <div className="home-stats-grid">
              {STATS.map((stat) => (
                <div key={stat.label} className="home-stat-item">
                  <div className="home-stat-value">{stat.value}</div>
                  <div className="home-stat-label">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ Accordion */}
        <section id="faq" className="home-section home-section--white">
          <div className="home-container home-faq-container">
            <div className="home-section-head">
              <span className="home-section-tag">FAQ</span>
              <h2 className="home-section-title">
                Frequently Asked Questions
              </h2>
              <p className="home-section-desc">
                Quick answers about applying, responding to remarks, and
                tracking clearance progress.
              </p>
            </div>

            <div className="home-faq-list">
              {FAQ_ITEMS.map((item, index) => {
                const isOpen = openFaqIndex === index;
                return (
                  <div
                    key={item.question}
                    className={`home-faq-item${
                      isOpen ? " home-faq-item--open" : ""
                    }`}
                  >
                    <button
                      type="button"
                      className="home-faq-trigger"
                      aria-expanded={isOpen}
                      onClick={() => toggleFaq(index)}
                    >
                      <span className="home-faq-question">
                        {item.question}
                      </span>
                      <span className="home-faq-chevron" aria-hidden="true">
                        {isOpen ? "−" : "+"}
                      </span>
                    </button>
                    {isOpen && (
                      <div className="home-faq-answer">
                        <p className="home-faq-answer-text">{item.answer}</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* CTA Band */}
        <section className="home-cta-section">
          <div className="home-container">
            <div className="home-cta-band">
              <div>
                <h2 className="home-cta-title">Ready to get cleared?</h2>
                <p className="home-cta-desc">
                  Start your digital clearance application for KUST Institute
                  of Computing in minutes.
                </p>
              </div>
              <Link
                to={primaryCtaTo}
                className="home-btn home-btn--cta"
              >
                Get Started
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="home-footer">
        <div className="home-container home-footer-grid">
          <div className="home-footer-about">
            <div className="home-footer-brand">
              KUST Clearance — Institute of Computing
            </div>
            <p className="home-footer-text">
              Digital student clearance portal for KUST Institute of Computing,
              Kohat, Khyber Pakhtunkhwa, Pakistan. Designed to keep every
              department approval transparent and easy to follow.
            </p>
          </div>

          <div className="home-footer-links-col">
            <div className="home-footer-heading">Quick Links</div>
            <ul className="home-footer-links">
              <li>
                <a href="#how-it-works" className="home-footer-link">
                  How It Works
                </a>
              </li>
              <li>
                <a href="#departments" className="home-footer-link">
                  Departments
                </a>
              </li>
              <li>
                <a href="#faq" className="home-footer-link">
                  FAQ
                </a>
              </li>
              <li>
                <Link to="/login" className="home-footer-link">
                  Login
                </Link>
              </li>
              <li>
                <Link to="/register" className="home-footer-link">
                  Register
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="home-footer-bottom">
          <div className="home-container home-footer-bottom-inner">
            <span>
              &copy; {new Date().getFullYear()} KUST Institute of Computing,
              Kohat. All rights reserved.
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
