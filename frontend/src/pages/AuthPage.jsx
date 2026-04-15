import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

const initial = { email: "", password: "", name: "" };

const featureHighlights = [
  {
    title: "Versioned capture history",
    description: "Every upload is locked into an immutable timeline so you can audit, compare, and re-edit old screenshots."
  },
  {
    title: "Smart annotation tools",
    description: "Pens, shapes, text replace, and crop helpers live in one toolbar tuned for technical storytelling."
  },
  {
    title: "Cloud delivery",
    description: "Uploads stream through Cloudinary, then become instantly sharable links with metadata for compliance."
  }
];

const quickLinks = [
  {
    label: "How it works",
    description: "See the workflow that keeps every edit traceable",
    detail: "Layer this UI with uploads, annotations, and history checks to replicate how the studio flows.",
    type: "info"
  },
  {
    label: "See history",
    description: "Browse the audit-ready timeline of saved captures",
    detail: "Every save stores actions + metadata so you can pull up prior states instantly.",
    type: "route",
    path: "/history"
  },
  {
    label: "Download kit",
    description: "Grab the sharing guide and shortcut cheatsheet",
    detail: "Share quick edit tips, shortcut combos, and the Cloudinary delivery checklist with teammates.",
    type: "info"
  }
];

const previewCards = [
  {
    title: "Timeline snapshot",
    caption: "Builds on history rows that freeze every save + action tag.",
    badge: "Live"
  },
  {
    title: "Canvas tour",
    caption: "Bold toolbar, smart text replace, and crop helpers power the edit flow.",
    badge: "Demo"
  }
];

const AuthPage = () => {
  const [form, setForm] = useState(initial);
  const [mode, setMode] = useState("login");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login, signup, user } = useAuth();
  const navigate = useNavigate();
  const [activeLink, setActiveLink] = useState(quickLinks[0]);

  useEffect(() => {
    if (user) {
      navigate("/");
    }
  }, [user, navigate]);

  const toggleMode = () => {
    setMode(mode === "login" ? "register" : "login");
    setError("");
    setForm(initial);
  };

  const handleChange = (evt) => {
    const { name, value } = evt.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (evt) => {
    evt.preventDefault();
    setLoading(true);
    setError("");
    try {
      if (mode === "login") {
        await login({ email: form.email, password: form.password });
      } else {
        await signup({ name: form.name, email: form.email, password: form.password });
      }
    } catch (err) {
      setError(err?.response?.data?.message || "Unable to authenticate.");
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLinkClick = (link) => {
    const enriched = {
      ...link,
      note: link.type === "route" && !user ? "Sign in to unlock this view." : undefined
    };
    setActiveLink(enriched);
    if (link.type === "route" && user && link.path) {
      navigate(link.path);
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-content">
        <div className="auth-copy">
          <p className="eyebrow">Cloud Screenshot Studio</p>
          <h1>Capture, annotate, and audit every story you tell with a screenshot.</h1>
          <p>
            Built for documentation teams, product ops, and security freaks, the studio keeps your captures
            versioned, searchable, and ready to share. Landmarks like undo/redo, smart text replace,
            and crop helpers keep the canvas explosive yet predictable.
          </p>
          <div className="feature-list">
            {featureHighlights.map((feature) => (
              <article key={feature.title}>
                <h4>{feature.title}</h4>
                <p>{feature.description}</p>
              </article>
            ))}
          </div>
          <div className="preview-grid">
            {previewCards.map((card) => (
              <div key={card.title} className="preview-card">
                <span className="preview-badge">{card.badge}</span>
                <h5>{card.title}</h5>
                <p>{card.caption}</p>
              </div>
            ))}
          </div>
          <div className="quick-links">
            {quickLinks.map((link) => (
              <button
                key={link.label}
                type="button"
                className={`ghost quick-link${activeLink.label === link.label ? " active" : ""}`}
                onClick={() => handleQuickLinkClick(link)}
              >
                <span>{link.label}</span>
                <small>{link.description}</small>
              </button>
            ))}
          </div>
          {activeLink && (
            <div className="quick-link-panel">
              <h5>{activeLink.label}</h5>
              <p>{activeLink.detail || activeLink.description}</p>
              {activeLink.note && <small className="quick-link-note">{activeLink.note}</small>}
            </div>
          )}
        </div>
        <div className="auth-card">
          <h2>{mode === "login" ? "Welcome Back" : "Create Free Account"}</h2>
          <p>
            {mode === "login"
              ? "Access your cloud screenshot library."
              : "Register to capture, edit, and version screenshots with traceability."}
          </p>
          <form onSubmit={handleSubmit}>
            {mode === "register" && (
              <label>
                Name
                <input name="name" value={form.name} onChange={handleChange} required />
              </label>
            )}
            <label>
              Email
              <input name="email" type="email" value={form.email} onChange={handleChange} required />
            </label>
            <label>
              Password
              <input name="password" type="password" value={form.password} onChange={handleChange} required minLength={6} />
            </label>
            {error && <p className="error">{error}</p>}
            <button type="submit" className="primary" disabled={loading}>
              {loading ? "Processing" : mode === "login" ? "Login" : "Register"}
            </button>
          </form>
          <button type="button" className="ghost" onClick={toggleMode}>
            {mode === "login" ? "Need an account?" : "Already signed up?"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;
