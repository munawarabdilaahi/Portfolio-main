import { useCallback, useRef, useState } from 'react';
import { Mail, Phone, MapPin, Github, Linkedin, Twitter, MessageSquare, Copy, Check, Send, AlertCircle } from 'lucide-react';
import PageTransition from '../components/PageTransition';
import PageMeta from '../components/PageMeta';
import TurnstileWidget from '../components/TurnstileWidget';
import {
  CONTACT_LIMITS,
  createIdempotencyKey,
  resolveEmailApiEndpoint,
  submitContactMessage,
  validateContactFields,
  type ContactFormValues,
} from '../lib/contactApi';

const INITIAL_FORM_DATA: ContactFormValues = {
  name: '',
  email: '',
  subject: '',
  message: '',
};

const Contact = () => {
  const [formData, setFormData] = useState<ContactFormValues>(INITIAL_FORM_DATA);
  const [honeypot, setHoneypot] = useState('');
  const [turnstileToken, setTurnstileToken] = useState('');
  const [turnstileResetSignal, setTurnstileResetSignal] = useState(0);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [acceptedId, setAcceptedId] = useState<string | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedPhone, setCopiedPhone] = useState(false);

  const submittingRef = useRef(false);
  const idempotencyKeyRef = useRef<string>(createIdempotencyKey());
  const statusHeadingRef = useRef<HTMLHeadingElement | null>(null);

  const emailAddress = "munawarclaahi@gmail.com";
  const phoneNumber = "+252 613697169";
  const emailApiEndpoint = resolveEmailApiEndpoint();
  const turnstileSiteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY?.trim() || '';

  const handleCopy = (text: string, type: 'email' | 'phone') => {
    navigator.clipboard.writeText(text);
    if (type === 'email') {
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    } else {
      setCopiedPhone(true);
      setTimeout(() => setCopiedPhone(false), 2000);
    }
  };

  const handleTurnstileTokenChange = useCallback((token: string) => {
    setTurnstileToken(token);
    if (token) {
      setFieldErrors((prev) => {
        if (!prev.turnstileToken) return prev;
        const next = { ...prev };
        delete next.turnstileToken;
        return next;
      });
    }
  }, []);

  const handleTurnstileError = useCallback(() => {
    setSubmitError('Verification widget failed to load. Please refresh the page or email me directly.');
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Prevent rapid duplicate submissions synchronously.
    if (submittingRef.current) {
      return;
    }

    setSubmitError(null);

    const clientErrors = validateContactFields(formData);
    if (turnstileSiteKey && !turnstileToken) {
      clientErrors.turnstileToken = 'Please complete the verification challenge.';
    }

    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      setSubmitError('Please review the highlighted fields and try again.');
      return;
    }

    submittingRef.current = true;
    setIsSubmitting(true);
    setFieldErrors({});

    try {
      const result = await submitContactMessage({
        values: formData,
        honeypot,
        turnstileToken: turnstileSiteKey ? turnstileToken : undefined,
        idempotencyKey: idempotencyKeyRef.current,
        endpoint: emailApiEndpoint,
      });

      if (result.ok && result.status === 'accepted') {
        setSubmitted(true);
        setAcceptedId(result.id ?? null);
        setFormData(INITIAL_FORM_DATA);
        setHoneypot('');
        setFieldErrors({});
        setSubmitError(null);
        // Rotate idempotency key for the next independent message.
        idempotencyKeyRef.current = createIdempotencyKey();
        if (turnstileSiteKey) {
          setTurnstileResetSignal((prev) => prev + 1);
        }
        window.requestAnimationFrame(() => statusHeadingRef.current?.focus());
        return;
      }

      if (result.fieldErrors && Object.keys(result.fieldErrors).length > 0) {
        setFieldErrors(result.fieldErrors);
      }
      setSubmitError(
        result.error || 'Unable to send your message right now. Please try again shortly or email me directly.',
      );

      // Reset Turnstile token after failed server verification so the visitor can retry cleanly.
      if (turnstileSiteKey && (result.httpStatus === 403 || result.fieldErrors?.turnstileToken)) {
        setTurnstileResetSignal((prev) => prev + 1);
      }
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (fieldErrors[name]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }

    if (submitError) {
      setSubmitError(null);
    }
  };

  const handleWriteAnother = () => {
    setSubmitted(false);
    setAcceptedId(null);
    setSubmitError(null);
    setFieldErrors({});
    idempotencyKeyRef.current = createIdempotencyKey();
  };

  const socialLinks = [
    {
      icon: <Github size={20} />,
      name: "GitHub",
      url: "https://github.com/munawarabdilaahi",
      handle: "@munawarabdilaahi"
    },
    {
      icon: <Linkedin size={20} />,
      name: "LinkedIn",
      url: "https://www.linkedin.com/in/munawar-c-laahi-335453333/",
      handle: "Munawar Abdullahi"
    },
    {
      icon: <Twitter size={20} />,
      name: "Twitter / X",
      url: "https://twitter.com/munawarc78672",
      handle: "@munawarc78672"
    },
    {
      icon: <MessageSquare size={20} />,
      name: "Discord",
      url: "https://discord.com/users/munawar",
      handle: "munawar"
    }
  ];

  return (
    <PageTransition>
      <PageMeta
        title="Contact | Munawar Abdullahi Hussein — Full-Stack Developer"
        description="Contact Munawar Abdullahi Hussein, Full-Stack Developer specializing in React, TypeScript, PHP, Laravel, and MySQL. Available for freelance and full-time roles."
        pageType="ContactPage"
        breadcrumbName="Contact"
      />
      <div className="min-h-screen pt-24 pb-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="text-center mb-16 animate-fade-in">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary/10 border border-primary/30 text-xs font-semibold uppercase tracking-wider text-primary-soft shadow-[0_0_16px_rgba(16,185,129,0.14)] mb-4">
              <span className="w-2 h-2 rounded-full bg-primary animate-pulse" aria-hidden="true"></span>
              <span>Available for New Projects</span>
            </div>
            <h1 className="text-4xl lg:text-6xl font-bold mb-6">
              <span className="text-primary-bright">
                Get In Touch
              </span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Ready to collaborate on your next web application? Send a direct message or copy my contact details below.
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-12">
            {/* Contact Form */}
            <div className="animate-slide-up">
              <div className="card-surface p-8 rounded-2xl border border-border">
                <div className="flex items-center justify-between mb-6 flex-wrap gap-2">
                  <h2 className="text-2xl font-bold flex items-center gap-2">
                    <Mail className="text-primary" size={24} aria-hidden="true" />
                    <span>Send a Message</span>
                  </h2>
                  <button
                    type="button"
                    onClick={() => handleCopy(emailAddress, 'email')}
                    className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-medium rounded-lg bg-muted hover:bg-primary/10 hover:text-primary-soft transition-colors border border-border"
                    title="Copy email to clipboard"
                  >
                    {copiedEmail ? (
                      <>
                        <Check size={14} className="text-primary" />
                        <span className="text-primary-soft">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy size={14} />
                        <span>Copy Email</span>
                      </>
                    )}
                  </button>
                </div>

                {submitted ? (
                  <div className="text-center py-12 space-y-4" role="status" aria-live="polite">
                    <div className="w-16 h-16 bg-primary/15 rounded-full flex items-center justify-center mx-auto text-primary">
                      <Check size={32} aria-hidden="true" />
                    </div>
                    <h3
                      ref={statusHeadingRef}
                      tabIndex={-1}
                      className="text-xl font-bold focus:outline-none"
                    >
                      Message Accepted
                    </h3>
                    <p className="text-sm text-muted-foreground max-w-md mx-auto">
                      Your message has been accepted by the mail service for delivery. I will review it and reply to the email address you provided.
                    </p>
                    {acceptedId && (
                      <p className="text-xs font-mono text-muted-foreground">
                        Reference ID: <span className="text-primary-soft">{acceptedId}</span>
                      </p>
                    )}
                    <div>
                      <button
                        type="button"
                        onClick={handleWriteAnother}
                        className="text-primary-soft hover:text-primary-bright hover:underline text-sm font-medium mt-2"
                      >
                        ← Send another message
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} noValidate className="space-y-5">
                    {!emailApiEndpoint && (
                      <div
                        role="status"
                        className="flex items-start gap-2.5 p-3.5 rounded-lg bg-muted border border-border text-xs text-muted-foreground"
                      >
                        <AlertCircle size={16} className="text-primary shrink-0 mt-0.5" aria-hidden="true" />
                        <span>
                          Direct form submission is not yet configured in this environment. You can still email me directly at{' '}
                          <a href={`mailto:${emailAddress}`} className="text-primary-soft hover:underline font-medium">
                            {emailAddress}
                          </a>.
                        </span>
                      </div>
                    )}

                    {submitError && (
                      <div
                        role="alert"
                        className="flex items-start gap-2.5 p-3.5 rounded-lg bg-destructive/10 border border-destructive/40 text-sm text-foreground"
                      >
                        <AlertCircle size={18} className="text-destructive shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{submitError}</span>
                      </div>
                    )}

                    {/* Honeypot field to trap automated bots (hidden from humans and screen readers) */}
                    <div className="sr-only" aria-hidden="true">
                      <label htmlFor="website">Website</label>
                      <input
                        type="text"
                        id="website"
                        name="website"
                        value={honeypot}
                        onChange={(e) => setHoneypot(e.target.value)}
                        tabIndex={-1}
                        autoComplete="off"
                      />
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label htmlFor="name" className="text-xs font-semibold text-foreground uppercase tracking-wider">
                          Your Name *
                        </label>
                        <input
                          type="text"
                          id="name"
                          name="name"
                          value={formData.name}
                          onChange={handleChange}
                          required
                          maxLength={CONTACT_LIMITS.NAME_MAX}
                          autoComplete="name"
                          disabled={isSubmitting}
                          aria-invalid={Boolean(fieldErrors.name)}
                          aria-describedby={fieldErrors.name ? 'name-error' : undefined}
                          className={`w-full px-4 py-2.5 bg-input border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent transition-all text-sm text-foreground placeholder-muted-foreground disabled:opacity-60 ${
                            fieldErrors.name ? 'border-destructive' : 'border-border'
                          }`}
                          placeholder="e.g. Sarah Jenkins"
                        />
                        {fieldErrors.name && (
                          <p id="name-error" className="text-xs text-destructive" role="alert">
                            {fieldErrors.name}
                          </p>
                        )}
                      </div>

                      <div className="space-y-1.5">
                        <label htmlFor="email" className="text-xs font-semibold text-foreground uppercase tracking-wider">
                          Your Email *
                        </label>
                        <input
                          type="email"
                          id="email"
                          name="email"
                          value={formData.email}
                          onChange={handleChange}
                          required
                          maxLength={CONTACT_LIMITS.EMAIL_MAX}
                          autoComplete="email"
                          disabled={isSubmitting}
                          aria-invalid={Boolean(fieldErrors.email)}
                          aria-describedby={fieldErrors.email ? 'email-error' : undefined}
                          className={`w-full px-4 py-2.5 bg-input border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent transition-all text-sm text-foreground placeholder-muted-foreground disabled:opacity-60 ${
                            fieldErrors.email ? 'border-destructive' : 'border-border'
                          }`}
                          placeholder="sarah@example.com"
                        />
                        {fieldErrors.email && (
                          <p id="email-error" className="text-xs text-destructive" role="alert">
                            {fieldErrors.email}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="subject" className="text-xs font-semibold text-foreground uppercase tracking-wider">
                        Subject *
                      </label>
                      <input
                        type="text"
                        id="subject"
                        name="subject"
                        value={formData.subject}
                        onChange={handleChange}
                        required
                        maxLength={CONTACT_LIMITS.SUBJECT_MAX}
                        disabled={isSubmitting}
                        aria-invalid={Boolean(fieldErrors.subject)}
                        aria-describedby={fieldErrors.subject ? 'subject-error' : undefined}
                        className={`w-full px-4 py-2.5 bg-input border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent transition-all text-sm text-foreground placeholder-muted-foreground disabled:opacity-60 ${
                          fieldErrors.subject ? 'border-destructive' : 'border-border'
                        }`}
                        placeholder="Frontend Development / Project Inquiry"
                      />
                      {fieldErrors.subject && (
                        <p id="subject-error" className="text-xs text-destructive" role="alert">
                          {fieldErrors.subject}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <label htmlFor="message" className="text-xs font-semibold text-foreground uppercase tracking-wider">
                          Project Details *
                        </label>
                        <span className="text-[11px] font-mono text-muted-foreground">
                          {formData.message.length} / {CONTACT_LIMITS.MESSAGE_MAX}
                        </span>
                      </div>
                      <textarea
                        id="message"
                        name="message"
                        value={formData.message}
                        onChange={handleChange}
                        required
                        rows={5}
                        maxLength={CONTACT_LIMITS.MESSAGE_MAX}
                        disabled={isSubmitting}
                        aria-invalid={Boolean(fieldErrors.message)}
                        aria-describedby={fieldErrors.message ? 'message-error' : undefined}
                        className={`w-full px-4 py-2.5 bg-input border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent transition-all resize-none text-sm text-foreground placeholder-muted-foreground disabled:opacity-60 ${
                          fieldErrors.message ? 'border-destructive' : 'border-border'
                        }`}
                        placeholder="Tell me about your goals, timelines, and technical requirements..."
                      />
                      {fieldErrors.message && (
                        <p id="message-error" className="text-xs text-destructive" role="alert">
                          {fieldErrors.message}
                        </p>
                      )}
                    </div>

                    {turnstileSiteKey && (
                      <div className="space-y-1.5">
                        <TurnstileWidget
                          siteKey={turnstileSiteKey}
                          resetSignal={turnstileResetSignal}
                          onTokenChange={handleTurnstileTokenChange}
                          onError={handleTurnstileError}
                        />
                        {fieldErrors.turnstileToken && (
                          <p className="text-xs text-destructive" role="alert">
                            {fieldErrors.turnstileToken}
                          </p>
                        )}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={isSubmitting || !emailApiEndpoint}
                      className="w-full btn-hero inline-flex items-center justify-center gap-2 py-3 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isSubmitting ? (
                        <>
                          <div className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" aria-hidden="true" />
                          <span>Sending Message...</span>
                        </>
                      ) : (
                        <>
                          <Send size={18} aria-hidden="true" />
                          <span>Send Message</span>
                        </>
                      )}
                    </button>
                  </form>
                )}
              </div>
            </div>

            {/* Direct Contact & Social Links */}
            <div className="space-y-8 animate-slide-up" style={{ animationDelay: '0.2s' }}>
              {/* Direct Info */}
              <div className="card-surface p-8 rounded-2xl border border-border space-y-6">
                <h2 className="text-2xl font-bold">Direct Channels</h2>

                <div className="space-y-4">
                  {/* Email Box */}
                  <div className="p-4 rounded-xl bg-muted/50 border border-border flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 rounded-lg bg-primary/10 text-primary">
                        <Mail size={20} />
                      </div>
                      <div>
                        <div className="text-xs font-mono uppercase tracking-wider text-muted-foreground">Direct Email</div>
                        <a href={`mailto:${emailAddress}`} className="text-sm font-semibold text-foreground hover:text-primary-soft transition-colors">
                          {emailAddress}
                        </a>
                      </div>
                    </div>
                    <button
                      onClick={() => handleCopy(emailAddress, 'email')}
                      className="p-2 rounded-lg bg-background hover:bg-card border border-border text-muted-foreground hover:text-foreground transition-all"
                      aria-label="Copy email"
                    >
                      {copiedEmail ? <Check size={16} className="text-primary" /> : <Copy size={16} />}
                    </button>
                  </div>

                  {/* Phone Box */}
                  <div className="p-4 rounded-xl bg-muted/50 border border-border flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 rounded-lg bg-primary/10 text-primary">
                        <Phone size={20} />
                      </div>
                      <div>
                        <div className="text-xs font-mono uppercase tracking-wider text-muted-foreground">Phone / WhatsApp</div>
                        <a href="tel:+252613697169" className="text-sm font-semibold text-foreground hover:text-primary-soft transition-colors">
                          {phoneNumber}
                        </a>
                      </div>
                    </div>
                    <button
                      onClick={() => handleCopy(phoneNumber, 'phone')}
                      className="p-2 rounded-lg bg-background hover:bg-card border border-border text-muted-foreground hover:text-foreground transition-all"
                      aria-label="Copy phone number"
                    >
                      {copiedPhone ? <Check size={16} className="text-primary" /> : <Copy size={16} />}
                    </button>
                  </div>

                  {/* Location Box */}
                  <div className="p-4 rounded-xl bg-muted/50 border border-border flex items-center gap-3">
                    <div className="p-2.5 rounded-lg bg-primary/10 text-primary">
                      <MapPin size={20} />
                    </div>
                    <div>
                      <div className="text-xs font-mono uppercase tracking-wider text-muted-foreground">Location</div>
                      <div className="text-sm font-semibold text-foreground">
                        Mogadishu, Somalia (UTC+3, Available for Global Remote)
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Social Channels */}
              <div className="card-surface p-8 rounded-2xl border border-border">
                <h2 className="text-2xl font-bold mb-4">Network & Profiles</h2>
                <div className="grid grid-cols-2 gap-3">
                  {socialLinks.map((social) => (
                    <a
                      key={social.name}
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-3.5 rounded-xl bg-muted/50 hover:bg-primary/10 border border-border hover:border-primary/40 transition-all duration-200 group flex items-center gap-3"
                    >
                      <div className="text-muted-foreground group-hover:text-primary transition-colors">
                        {social.icon}
                      </div>
                      <div className="overflow-hidden">
                        <div className="text-xs font-semibold text-foreground group-hover:text-primary-soft transition-colors">
                          {social.name}
                        </div>
                        <div className="text-[11px] text-muted-foreground truncate">
                          {social.handle}
                        </div>
                      </div>
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PageTransition>
  );
};

export default Contact;
