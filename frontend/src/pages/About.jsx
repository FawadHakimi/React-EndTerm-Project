import Button from "../components/ui/Button";
import Icon from "../components/ui/Icon";
import useAuth from "../hooks/useAuth";

const audience = [
  {
    icon: "public",
    title: "International students",
    text: "Who want a bachelor's or master's degree in Kazakhstan and do not know where to start.",
  },
  {
    icon: "groups",
    title: "Local students",
    text: "Who want to compare many universities side by side before they decide.",
  },
  {
    icon: "school",
    title: "Parents and advisors",
    text: "Who help a student choose and want to see tuition, cities and programs in one place.",
  },
];

const faq = [
  {
    question: "Is it free?",
    answer: "Yes. Searching, saving favorites, writing and sending your application are all free.",
  },
  {
    question: "Can I have more than one application?",
    answer:
      "No, and you don't need to. You write one application and send it to as many universities as you like. You can edit it at any time.",
  },
  {
    question: "Do universities really receive my application?",
    answer:
      "Not yet. This is a student project, so sending is simulated: statuses change by themselves (Under review after about 30 seconds, a decision after about 90). No real university receives your data.",
  },
  {
    question: "Is the university information correct?",
    answer:
      "University names and cities are real. Tuition, student numbers, founding years and programs are approximate sample data. Always check the official university website before you decide.",
  },
  {
    question: "How are universities ordered?",
    answer:
      "By default the best-known universities come first (based on national reputation and the QS World University Rankings 2026), then the rest from A to Z. You can sort by name, tuition, size or age instead.",
  },
  {
    question: "Does it work without internet?",
    answer:
      "Partly. You can install the site like an app. Pages and universities you opened before still open offline; sending needs a connection.",
  },
];

export default function About() {
  const { user } = useAuth();

  return (
    <div className="about">
      <header className="about-hero">
        <p className="eyebrow">
          <Icon name="info" />
          About
        </p>
        <h1>One place to apply to universities in Kazakhstan</h1>
        <p className="hero-subtitle">
          Kazakhstan Applications Hub saves you from visiting dozens of university websites and
          filling in the same forms again and again. You find universities, write one application,
          and send it to all of them.
        </p>
      </header>

      <section className="section">
        <h2>Who it is for</h2>
        <div className="about-grid">
          {audience.map((item) => (
            <div key={item.title} className="card about-card">
              <span className="feature-icon">
                <Icon name={item.icon} weight="duotone" />
              </span>
              <h3>{item.title}</h3>
              <p className="muted">{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section about-split">
        <div>
          <h2>What you can do here</h2>
          <ul className="check-list">
            <li>
              <Icon name="check_circle" />
              Browse 130 universities in 20 cities
            </li>
            <li>
              <Icon name="check_circle" />
              Filter by city, type, tuition, language, degree, dormitory and scholarships
            </li>
            <li>
              <Icon name="check_circle" />
              Save favorites, even before you create an account
            </li>
            <li>
              <Icon name="check_circle" />
              Write one application with your personal, education and test details
            </li>
            <li>
              <Icon name="check_circle" />
              Send it to many universities, choosing a program for each one
            </li>
            <li>
              <Icon name="check_circle" />
              Follow every status and your acceptance rate on the dashboard
            </li>
          </ul>
        </div>
        <div className="card about-note">
          <h3>
            <Icon name="warning" />
            Please note
          </h3>
          <p>
            This is a course project made at KBTU. Sending is simulated and no real university
            receives your application. Tuition, student numbers and programs are approximate.
          </p>
        </div>
      </section>

      <section className="section">
        <h2>Questions</h2>
        <div className="faq">
          {faq.map((item) => (
            <details key={item.question} className="faq-item">
              <summary>
                {item.question}
                <Icon name="expand_more" />
              </summary>
              <p>{item.answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="cta">
        <div>
          <h2>Start with the universities</h2>
          <p>Find the ones you like, then write your application.</p>
        </div>
        <div className="cta-actions">
          <Button variant="primary" icon="search" to="/universities">
            Browse universities
          </Button>
          {!user && (
            <Button variant="outlined" to="/signup">
              Create an account
            </Button>
          )}
        </div>
      </section>
    </div>
  );
}
