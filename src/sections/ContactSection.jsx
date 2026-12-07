import { useState } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  CheckCircle2,
  Code2,
  Github,
  Linkedin,
  Loader2,
  Mail,
  Send
} from 'lucide-react';
import { MagneticWrap } from '../components/MagneticWrap';
import { RevealBlock, SectionHeader } from '../components/MotionPrimitives';
import { siteConfig } from '../data/siteConfig';

const INITIAL_FORM = {
  name: '',
  email: '',
  subject: '',
  message: ''
};

export default function ContactSection() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle');
  const [serverMessage, setServerMessage] = useState('');

  const validate = () => {
    const next = {};
    const name = form.name.trim();
    const email = form.email.trim();
    const subject = form.subject.trim();
    const message = form.message.trim();

    if (name.length < 2) {
      next.name = 'Please enter your name (at least 2 characters).';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      next.email = 'Please enter a valid email address.';
    }
    if (subject.length < 3) {
      next.subject = 'Please provide a brief subject.';
    }
    if (message.length < 10) {
      next.message = 'Please write a message of at least 10 characters.';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setStatus('sending');
    setServerMessage('');

    try {
      const useWeb3Forms = Boolean(siteConfig.contact.web3formsKey);
      const endpoint = useWeb3Forms
        ? 'https://api.web3forms.com/submit'
        : siteConfig.contact.formsubmitEndpoint;

      const payload = useWeb3Forms
        ? {
            access_key: siteConfig.contact.web3formsKey,
            name: form.name.trim(),
            email: form.email.trim(),
            subject: `[Portfolio] ${form.subject.trim()}`,
            message: form.message.trim()
          }
        : {
            name: form.name.trim(),
            email: form.email.trim(),
            _subject: `[Portfolio] ${form.subject.trim()}`,
            message: form.message.trim(),
            _template: 'table'
          };

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify(payload)
      });

      const data = await response.json().catch(() => ({}));
      const isDelivered =
        response.ok && (data.success === true || data.success === 'true');

      if (!isDelivered) {
        throw new Error(
          data.message ||
            'Email relay did not confirm delivery. Please verify activation or send directly via email.'
        );
      }

      setStatus('success');
      setServerMessage(
        data.message || 'Your message has been delivered to Vibhooshana Nagaraj.'
      );
      setForm(INITIAL_FORM);
    } catch (err) {
      setStatus('error');
      setServerMessage(
        err instanceof Error
          ? err.message
          : 'Unable to reach the email delivery service right now.'
      );
    }
  };

  return (
    <section
      id="contact"
      className="border-t border-[#F5F5F5]/12 bg-[#191919]/50 py-28 backdrop-blur-[2px] sm:py-36 lg:py-44"
    >
      <div className="mx-auto max-w-[1440px] px-6 sm:px-10 lg:px-16 xl:px-20">
        <SectionHeader
          eyebrow="09 · Contact"
          title="Let's build something intelligent together."
          subtitle="Open to AI/ML internships, research collaborations, hackathon teams, and software engineering opportunities."
        />

        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Direct Channels */}
          <RevealBlock className="space-y-8 lg:col-span-5">
            <div className="luxe-glass-dark rounded-2xl p-8 sm:p-9">
              <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#FF1744]">
                Direct Email
              </p>
              <a
                href={siteConfig.socials.email}
                className="mt-3 flex items-center justify-between gap-3 font-serif text-2xl font-semibold text-[#F5F5F5] transition-colors hover:text-[#FF1744]"
              >
                <span className="break-all">{siteConfig.email}</span>
                <Mail className="h-5 w-5 shrink-0 text-[#FF1744]" />
              </a>
              <p className="mt-3 text-sm leading-relaxed text-[#F5F5F5]/72">
                Based in {siteConfig.location}. Prefer asynchronous email or LinkedIn correspondence.
              </p>
            </div>

            <div className="luxe-glass-dark rounded-2xl p-8 sm:p-9">
              <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.22em] text-[#FF1744]">
                Verified Profiles
              </p>
              <div className="space-y-3">
                {[
                  {
                    label: 'GitHub',
                    handle: `@${siteConfig.socials.githubUsername}`,
                    url: siteConfig.socials.github,
                    icon: Github
                  },
                  {
                    label: 'LinkedIn',
                    handle: 'Vibhooshana Nagaraj',
                    url: siteConfig.socials.linkedin,
                    icon: Linkedin
                  },
                  {
                    label: 'LeetCode',
                    handle: `@${siteConfig.socials.leetcodeUsername}`,
                    url: siteConfig.socials.leetcode,
                    icon: Code2
                  }
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <a
                      key={item.label}
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-center justify-between rounded-xl border border-[#F5F5F5]/15 bg-[#0A0A0A]/80 px-4 py-3.5 transition-all hover:border-[#FF1744]/60 hover:bg-[#191919]"
                    >
                      <div className="flex items-center gap-3">
                        <Icon className="h-4 w-4 text-[#FF1744]" />
                        <div>
                          <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#F5F5F5] group-hover:text-[#FF1744]">
                            {item.label}
                          </p>
                          <p className="font-mono text-[11px] text-[#F5F5F5]/65">{item.handle}</p>
                        </div>
                      </div>
                      <ArrowUpRight className="h-4 w-4 text-[#F5F5F5]/65 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#FF1744]" />
                    </a>
                  );
                })}
              </div>
            </div>
          </RevealBlock>

          {/* Validated Contact Form */}
          <RevealBlock delay={0.08} className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="luxe-glass-dark rounded-2xl p-8 sm:p-10 lg:p-12"
            >
              <div className="grid gap-6 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block font-mono text-[11px] uppercase tracking-[0.2em] text-[#F5F5F5]/75"
                  >
                    Name *
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    required
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Your full name"
                    className="mt-2 w-full rounded-xl border border-[#F5F5F5]/20 bg-[#0A0A0A] px-4 py-3 text-sm text-[#F5F5F5] placeholder:text-[#F5F5F5]/40 focus:border-[#FF1744] focus:outline-none focus:ring-1 focus:ring-[#FF1744]/60"
                  />
                  {errors.name && (
                    <p className="mt-1.5 text-xs text-[#FF1744]">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block font-mono text-[11px] uppercase tracking-[0.2em] text-[#F5F5F5]/75"
                  >
                    Email *
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    required
                    value={form.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    className="mt-2 w-full rounded-xl border border-[#F5F5F5]/20 bg-[#0A0A0A] px-4 py-3 text-sm text-[#F5F5F5] placeholder:text-[#F5F5F5]/40 focus:border-[#FF1744] focus:outline-none focus:ring-1 focus:ring-[#FF1744]/60"
                  />
                  {errors.email && (
                    <p className="mt-1.5 text-xs text-[#FF1744]">
                      {errors.email}
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-6">
                <label
                  htmlFor="contact-subject"
                  className="block font-mono text-[11px] uppercase tracking-[0.2em] text-[#F5F5F5]/75"
                >
                  Subject *
                </label>
                <input
                  id="contact-subject"
                  name="subject"
                  type="text"
                  required
                  value={form.subject}
                  onChange={handleChange}
                  placeholder="Internship inquiry, AI collaboration, or project discussion"
                  className="mt-2 w-full rounded-xl border border-[#F5F5F5]/20 bg-[#0A0A0A] px-4 py-3 text-sm text-[#F5F5F5] placeholder:text-[#F5F5F5]/40 focus:border-[#FF1744] focus:outline-none focus:ring-1 focus:ring-[#FF1744]/60"
                />
                {errors.subject && (
                  <p className="mt-1.5 text-xs text-[#FF1744]">
                    {errors.subject}
                  </p>
                )}
              </div>

              <div className="mt-6">
                <label
                  htmlFor="contact-message"
                  className="block font-mono text-[11px] uppercase tracking-[0.2em] text-[#F5F5F5]/75"
                >
                  Message *
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={5}
                  required
                  value={form.message}
                  onChange={handleChange}
                  placeholder="Share a brief overview of your inquiry..."
                  className="mt-2 w-full resize-y rounded-xl border border-[#F5F5F5]/20 bg-[#0A0A0A] px-4 py-3 text-sm text-[#F5F5F5] placeholder:text-[#F5F5F5]/40 focus:border-[#FF1744] focus:outline-none focus:ring-1 focus:ring-[#FF1744]/60"
                />
                {errors.message && (
                  <p className="mt-1.5 text-xs text-[#FF1744]">
                    {errors.message}
                  </p>
                )}
              </div>

              {status === 'success' && (
                <div
                  role="status"
                  className="mt-6 flex items-start gap-3 rounded-xl border border-[#F5F5F5]/30 bg-[#0A0A0A] p-4 text-sm text-[#F5F5F5]"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#FF1744]" />
                  <span>{serverMessage}</span>
                </div>
              )}

              {status === 'error' && (
                <div
                  role="alert"
                  className="mt-6 flex items-start gap-3 rounded-xl border border-[#FF1744]/45 bg-[#0A0A0A] p-4 text-sm text-[#F5F5F5]"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#FF1744]" />
                  <div>
                    <p>{serverMessage}</p>
                    <a
                      href={`mailto:${siteConfig.email}?subject=${encodeURIComponent(
                        form.subject || 'Portfolio Inquiry'
                      )}&body=${encodeURIComponent(form.message)}`}
                      className="mt-2 inline-block font-mono text-xs uppercase tracking-wider text-[#FF1744] underline"
                    >
                      Open in Mail Client Instead →
                    </a>
                  </div>
                </div>
              )}

              <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
                <p className="font-mono text-[11px] text-[#F5F5F5]/65">
                  Dispatched directly to {siteConfig.email}
                </p>
                <MagneticWrap>
                  <button
                    type="submit"
                    disabled={status === 'sending'}
                    className="btn-luxe-primary inline-flex items-center gap-2.5 rounded-full px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] transition-all disabled:opacity-60"
                  >
                    {status === 'sending' ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Delivering...</span>
                      </>
                    ) : (
                      <>
                        <Send className="h-3.5 w-3.5" />
                        <span>Send Message</span>
                      </>
                    )}
                  </button>
                </MagneticWrap>
              </div>
            </form>
          </RevealBlock>
        </div>
      </div>
    </section>
  );
}
