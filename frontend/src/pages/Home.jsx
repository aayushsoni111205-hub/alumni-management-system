import { Link } from "react-router-dom";
import Icon from "../components/Icon";

const heroStats = [
  { value: "15+", label: "Alumni Mentors" },
  { value: "15+", label: "Active Students" },
  { value: "5", label: "Upcoming Events" },
  { value: "15", label: "Stories Shared" },
];

const connectionSteps = [
  {
    title: "Discover Alumni",
    text: "Browse real alumni profiles by department, role, company, and skills.",
  },
  {
    title: "Reach Out Smartly",
    text: "Send connection requests and find mentors who match your goals.",
  },
  {
    title: "Grow Together",
    text: "Join events, read stories, and build a network that stays useful after graduation.",
  },
];

const features = [
  {
    icon: "network",
    title: "Networking",
    text: "Find alumni across departments and companies, build your circle, and stay connected beyond campus.",
  },
  {
    icon: "reports",
    title: "Jobs & Career Growth",
    text: "Explore career paths, practical skills, industry insights, and opportunities shared by alumni.",
  },
  {
    icon: "approvals",
    title: "Mentorship",
    text: "Students can approach experienced alumni for guidance on projects, placements, and professional growth.",
  },
];

const alumniProfiles = [
  {
    name: "Rohan Kulkarni",
    role: "Senior Software Engineer",
    company: "TechNova",
    department: "Computer Science",
    skills: ["React", "Node.js", "System Design"],
    story: "Scaled internal products and now mentors students entering full-stack roles.",
  },
  {
    name: "Priya Nair",
    role: "Marketing Lead",
    company: "BrandNest",
    department: "Management",
    skills: ["Brand Strategy", "Growth", "Analytics"],
    story: "Helps students understand creative careers with business impact.",
  },
  {
    name: "Neha Verma",
    role: "DevOps Engineer",
    company: "CloudAxis",
    department: "Information Technology",
    skills: ["AWS", "Docker", "CI/CD"],
    story: "Guides students on cloud, deployment pipelines, and modern engineering workflows.",
  },
  {
    name: "Sneha Iyer",
    role: "Embedded Systems Engineer",
    company: "SignalLabs",
    department: "Electronics",
    skills: ["Embedded C", "PCB Design", "IoT"],
    story: "Supports hardware-focused students with real product-building advice.",
  },
  {
    name: "Dhruv Shah",
    role: "Security Analyst",
    company: "SecureNet",
    department: "Cyber Security",
    skills: ["VAPT", "SIEM", "Network Security"],
    story: "Shares practical guidance on cyber careers and strong security fundamentals.",
  },
  {
    name: "Meera Kapoor",
    role: "Engineering Manager",
    company: "CloudBridge",
    department: "Computer Science",
    skills: ["Leadership", "Java", "Cloud"],
    story: "Mentors students on backend engineering, communication, and leadership growth.",
  },
];

const testimonials = [
  {
    quote: "The portal made it easy to find alumni in my field and ask for real career guidance.",
    name: "Aarav Shah",
    role: "Student, Computer Science",
  },
  {
    quote: "Sharing my journey and mentoring students here feels meaningful, not just social.",
    name: "Priya Nair",
    role: "Alumni, Marketing Lead",
  },
  {
    quote: "The platform brings profiles, stories, and events together in one place, which makes engagement much stronger.",
    name: "Portal Admin",
    role: "Institution Team",
  },
];

const footerLinks = [
  "About",
  "Alumni Directory",
  "Events",
  "Stories",
  "Mentorship",
  "Contact",
];

export default function Home() {
  return (
    <div className="marketing-page marketing-home">
      <header className="marketing-topbar marketing-topbar-home">
        <div className="brand-block">
          <div className="brand-mark">AM</div>
          <div>
            <div className="brand-title">Alumni Portal</div>
            <div className="brand-subtitle">Reconnect talent, mentorship, stories, and opportunity</div>
          </div>
        </div>

        <nav className="marketing-nav">
          <a href="#features">Features</a>
          <a href="#stats">Stats</a>
          <a href="#alumni">Alumni</a>
          <a href="#contact">Connect</a>
        </nav>

        <div className="marketing-actions">
          <Link to="/login" className="secondary-button">Sign In</Link>
          <Link to="/register" className="primary-button">Get Started</Link>
        </div>
      </header>

      <section className="hero-card hero-card-home">
        <div className="hero-copy">
          <span className="eyebrow">Built for lasting alumni connections</span>
          <h1 className="display">Turn alumni relationships into guidance, opportunities, and momentum.</h1>
          <p>
            A focused alumni portal where students discover mentors, alumni stay visible, and institutions
            strengthen real career connections through profiles, events, stories, and networking.
          </p>
          <div className="hero-actions">
            <Link to="/register" className="primary-button">Join the Network</Link>
            <a href="#alumni" className="secondary-button">Explore Alumni</a>
          </div>
        </div>

        <div className="hero-visual hero-visual-home">
          <div className="hero-orb hero-orb-one" />
          <div className="hero-orb hero-orb-two" />
          <div className="hero-visual-card hero-visual-card-home">
            <div className="hero-badge">
              <Icon name="spark" size={16} />
              Live Alumni Network
            </div>
            <div className="hero-grid">
              {heroStats.map((item) => (
                <div key={item.label} className="mini-panel">
                  <strong>{item.value}</strong>
                  <span>{item.label}</span>
                </div>
              ))}
            </div>
            <div className="hero-connection-note">
              <strong>{"Students -> Alumni -> Career Growth"}</strong>
              <p>One place to discover talent, build trust, and keep your community active.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="marketing-section" id="connection">
        <div className="section-head-inline">
          <div>
            <span className="section-kicker">Alumni Connection</span>
            <h2>How meaningful connections actually happen here</h2>
          </div>
        </div>
        <div className="connection-strip">
          {connectionSteps.map((item, index) => (
            <article key={item.title} className="connection-card">
              <div className="connection-count">0{index + 1}</div>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="marketing-section" id="features">
        <span className="section-kicker">Core Features</span>
        <h2>Only the features that keep the network useful</h2>
        <div className="feature-grid">
          {features.map((item) => (
            <article key={item.title} className="feature-card feature-card-home">
              <div className="feature-icon">
                <Icon name={item.icon} size={22} />
              </div>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="marketing-section" id="stats">
        <span className="section-kicker">Community Snapshot</span>
        <h2>Designed to make participation visible</h2>
        <div className="marketing-stats-grid">
          <article className="marketing-stat-card">
            <strong>30+</strong>
            <span>Profiles already ready to explore</span>
          </article>
          <article className="marketing-stat-card">
            <strong>15</strong>
            <span>Alumni stories students can learn from</span>
          </article>
          <article className="marketing-stat-card">
            <strong>10+</strong>
            <span>Skill clusters across tech, business, and research</span>
          </article>
          <article className="marketing-stat-card">
            <strong>24/7</strong>
            <span>Easy access to contacts, stories, and events</span>
          </article>
        </div>
      </section>

      <section className="marketing-section" id="alumni">
        <div className="section-head-inline">
          <div>
            <span className="section-kicker">Alumni Profiles</span>
            <h2>Profiles that feel useful, not empty</h2>
          </div>
          <Link to="/register" className="text-link">Join as Alumni</Link>
        </div>

        <div className="marketing-alumni-grid">
          {alumniProfiles.map((item) => (
            <article key={item.name} className="marketing-profile-card">
              <div className="marketing-profile-top">
                <div className="avatar-dot marketing-avatar-lg">{item.name.charAt(0)}</div>
                <div>
                  <h3>{item.name}</h3>
                  <p>{item.role} at {item.company}</p>
                </div>
              </div>
              <span className="tag">{item.department}</span>
              <p className="marketing-profile-story">{item.story}</p>
              <div className="chip-row">
                {item.skills.map((skill) => (
                  <span key={skill} className="chip">{skill}</span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="marketing-section">
        <span className="section-kicker">Testimonials</span>
        <h2>What makes the platform feel valuable</h2>
        <div className="testimonial-grid">
          {testimonials.map((item) => (
            <article key={item.name} className="testimonial-card">
              <p>"{item.quote}"</p>
              <strong>{item.name}</strong>
              <span>{item.role}</span>
            </article>
          ))}
        </div>
      </section>

      <section className="marketing-section contact-section" id="contact">
        <div className="contact-copy">
          <span className="section-kicker">Platform Visual</span>
          <h2>See how alumni management can feel structured, modern, and useful.</h2>
          <p>
            Instead of a generic inquiry form, this section now highlights the actual alumni-management experience:
            profiles, events, mentorship, stories, and admin visibility all working together.
          </p>
          <div className="contact-points">
            <div>
              <strong>Profiles</strong>
              <span>Discover alumni by department, company, and skills.</span>
            </div>
            <div>
              <strong>Operations</strong>
              <span>Manage events, stories, mentoring, and approvals in one place.</span>
            </div>
          </div>
        </div>

        <div className="showcase-visual">
          <div className="showcase-canvas">
            <div className="showcase-header">
              <div className="showcase-badge">Alumni Management</div>
              <div className="showcase-dots">
                <span />
                <span />
                <span />
              </div>
            </div>
            <div className="showcase-body">
              <div className="showcase-sidebar">
                <div className="showcase-side-item active">Directory</div>
                <div className="showcase-side-item">Mentorship</div>
                <div className="showcase-side-item">Stories</div>
                <div className="showcase-side-item">Events</div>
              </div>
              <div className="showcase-main">
                <div className="showcase-row">
                  <div className="showcase-card large">
                    <strong>Alumni Profiles</strong>
                    <span>Searchable profiles with role, company, skills, and story highlights.</span>
                  </div>
                  <div className="showcase-card accent">
                    <strong>Live Network</strong>
                    <span>Connections, events, and approvals managed with clarity.</span>
                  </div>
                </div>
                <div className="showcase-row">
                  <div className="showcase-card mini">
                    <strong>Stories</strong>
                    <span>15 success stories</span>
                  </div>
                  <div className="showcase-card mini">
                    <strong>Events</strong>
                    <span>5 active events</span>
                  </div>
                  <div className="showcase-card mini">
                    <strong>Mentors</strong>
                    <span>15 alumni guides</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="marketing-footer">
        <div>
          <div className="brand-block">
            <div className="brand-mark">AM</div>
            <div>
              <div className="brand-title">Alumni Portal</div>
              <div className="brand-subtitle">A cleaner way to keep alumni and students connected</div>
            </div>
          </div>
          <p className="marketing-footer-copy">
            Profiles, mentorship, stories, events, and connection building in one focused experience.
          </p>
        </div>

        <div className="marketing-footer-links">
          {footerLinks.map((item) => (
            <a key={item} href="#">{item}</a>
          ))}
        </div>

        <div className="marketing-footer-actions">
          <Link to="/login" className="secondary-button">Sign In</Link>
          <Link to="/register" className="primary-button">Create Account</Link>
        </div>
      </footer>
    </div>
  );
}
