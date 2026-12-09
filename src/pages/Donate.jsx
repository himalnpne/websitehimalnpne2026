import './Donate.css';
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Copy, Check, Heart, BookOpen, Code2, Share2 } from 'lucide-react';
import { Reveal } from '../components/Animations.jsx';

const momoLink = 'https://buymemomo.com/himalnpne';
const signalLink = 'https://signal.me/#eu/TXMDKP0cwDqAYa4TemME17dk_qORav7Z24ZxCcUAioUtERRn7s9Ii563ZlWt6mLs';

/* Custom dumpling icon (lucide has no dumpling) */
const Dumpling = ({ size = 24, strokeWidth = 1.4, ...props }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    {...props}
  >
    <path d="M4 12.5c0-4 3.6-7.5 8-7.5s8 3.5 8 7.5c0 3.2-2.5 5.5-6 5.5H10c-3.5 0-6-2.3-6-5.5Z" />
    <path d="M4.6 11.2c1.2-.9 2.4-.9 3.6 0 1.2.9 2.4.9 3.6 0 1.2-.9 2.4-.9 3.6 0 1.2.9 2.4.9 3.6 0" />
    <path d="M9.5 5.2c-.6-.7-.6-1.5 0-2.2" />
    <path d="M14.5 5.2c-.6-.7-.6-1.5 0-2.2" />
  </svg>
);

const globalMethods = [
  {
    label: 'Stripe',
    detail: 'Card · Apple Pay · Google Pay',
    logo: 'stripe.png',
    // Rails available *through* Stripe — rendered inside the Stripe card
    rails: ['Stripe Link', 'Cash App Pay', 'Amazon Pay', 'WeChat Pay', 'Crypto'],
  },
];

const nepalMethods = [
  { label: 'eSewa', detail: 'Nepal wallet', logo: 'esewa.webp' },
  { label: 'Khalti', detail: 'Nepal wallet', logo: 'khalti.png' },
  { label: 'Connect IPS', detail: 'Bank transfer', logo: 'connectips.avif' },
];

const impacts = [
  { icon: BookOpen, title: 'More guides', text: 'Deep-dives and tutorials, written carefully and kept free.' },
  { icon: Code2, title: 'Better projects', text: 'Open-source tools and experiments you can use and learn from.' },
  { icon: Heart, title: 'Independent', text: 'No ads, no sponsors, no paywalls — just the work.' },
];

/* Logos are never scaled: the padding in .v9-method-icon keeps them clear of the edges. */
const MethodLogo = ({ file, alt }) => (
  <img
    src={`${import.meta.env.BASE_URL}${file}`}
    alt={alt}
    loading="lazy"
    className="v9-method-logo"
  />
);

export default function Donate() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(momoLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      window.prompt('Copy this link:', momoLink);
    }
  };

  return (
    /* Full-width section carries the Home-style background; .frame keeps the content width */
    <section className="v9-support-page" aria-labelledby="support-title">
      <div className="frame">
        <Reveal>
          <div className="v9-support-heading">
            <span className="micro-label">Community / Open knowledge</span>
            <h1 id="support-title">
              Support the work.
              <br />
              <em>Keep it independent.</em>
            </h1>
            <p>
              Everything here is free to read and use. If it's been useful to you, a small contribution
              helps me keep going — and keeps the work free for everyone else.
            </p>
          </div>
        </Reveal>

        <div className="v9-support-layout">
          <Reveal>
            <section className="v9-support-main">
              <div className="v9-support-card-top">
                <div>
                  <span className="micro-label">An easy way to contribute</span>
                  <h2>Buy Me Momo</h2>
                </div>
                <Dumpling size={26} strokeWidth={1.4} />
              </div>

              <p className="v9-support-lead">
                A momo costs about the same as a coffee — and it goes straight into keeping this site
                running. Pick whichever method is easiest for you.
              </p>

              <div className="v9-methods-group">
                <span className="v9-methods-label">Global</span>
                <div className="v9-methods v9-methods--global">
                  {globalMethods.map((m) => (
                    <div className="v9-method v9-method--stripe" key={m.label}>
                      <div className="v9-method-head">
                        <span className="v9-method-icon">
                          <MethodLogo file={m.logo} alt={`${m.label} logo`} />
                        </span>
                        <div className="v9-method-copy">
                          <strong>{m.label}</strong>
                          <span>{m.detail}</span>
                        </div>
                      </div>
                      {m.rails?.length > 0 && (
                        <div className="v9-method-rails">
                          {m.rails.map((rail) => (
                            <span className="v9-rail" key={rail}>
                              {rail}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="v9-methods-group">
                <span className="v9-methods-label">Nepal</span>
                <div className="v9-methods">
                  {nepalMethods.map((m) => (
                    <div className="v9-method" key={m.label}>
                      <span className="v9-method-icon">
                        <MethodLogo file={m.logo} alt={`${m.label} logo`} />
                      </span>
                      <div className="v9-method-copy">
                        <span>{m.detail}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="v9-payment-actions">
                <a href={momoLink} target="_blank" rel="noopener noreferrer" className="button-primary">
                  Buy me a momo <ArrowUpRight size={17} />
                </a>
                <button type="button" onClick={copy} className="v9-copy-payment">
                  {copied ? <Check size={16} /> : <Copy size={16} />} {copied ? 'Copied' : 'Copy link'}
                </button>
              </div>
              <p className="v9-payment-disclaimer">
                No pressure at all — sharing the work or sending a kind word helps just as much.
                Payments are processed securely by Buy Me Momo; no transaction details are collected on
                this website.
              </p>
            </section>
          </Reveal>

          <aside className="v9-support-aside">
            <h2>Other ways to help</h2>
            <p>Not in a position to donate? That's completely okay. These cost nothing and mean a lot.</p>
            <div className="v9-support-options">
              <div>
                <strong>Share the blog</strong>
                <Link to="/blog">Browse articles ↗</Link>
              </div>
              <div>
                <strong>Send a note</strong>
                <a href={signalLink} target="_blank" rel="noopener noreferrer">
                  Message on Signal ↗
                </a>
              </div>
              <div>
                <strong>Recommend it</strong>
                <span className="v9-option-muted">
                  <Share2 size={13} /> Tell a friend who'd benefit
                </span>
              </div>
            </div>
            <p className="v9-support-thanks">
              <Heart size={15} strokeWidth={1.6} aria-hidden="true" /> Thank you for being here. Really.
            </p>
          </aside>
        </div>

        <Reveal>
          <div className="v9-support-impact">
            {impacts.map((i) => {
              const Icon = i.icon;
              return (
                <div className="v9-impact" key={i.title}>
                  <span className="v9-impact-icon">
                    <Icon size={20} strokeWidth={1.5} aria-hidden="true" />
                  </span>
                  <strong>{i.title}</strong>
                  <span>{i.text}</span>
                </div>
              );
            })}
          </div>
        </Reveal>
      </div>
    </section>
  );
}