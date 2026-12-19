import { useRef, useState, type FormEvent } from 'react';
import { Arrow, Copy, Mail } from '../components/Icons';
import { Footer, Header, Heading, Label } from '../components/Chrome';
import { COLORS } from '../hero3d/state';
import { usePageMotion, useSmoothScroll } from '../useMotion';
import { t } from '../i18n';
import { EMAIL } from '../site';
import { Flow } from '../current/Flow';
import { Machines, Pt } from '../current/parts';
import '../current/current.css';

/**
 * Contact page (/contact/, /fr/contact/). The site has no server, so the form writes the email for the visitor:
 * it checks the fields, then opens their email app with a subject and body filled in. Nothing is sent by the page.
 * ?topic=investors (or any key in t.contactPage.topics) picks the topic in advance.
 * "Current" look: the cable starts at the machines in the header, runs down between the form and the side column,
 * switches on each block beside it and plugs into the last one.
 */
const copy = t.contactPage;
const topicKeys = copy.topics.map(([k]) => k);

type Field = 'name' | 'org' | 'email' | 'phone' | 'topic' | 'timeline' | 'message';
type Errors = Partial<Record<'name' | 'email' | 'message', string>>;

const initialTopic = () => {
  const q = new URLSearchParams(window.location.search).get('topic') ?? '';
  return topicKeys.includes(q) ? q : topicKeys[0];
};

export default function Contact() {
  const root = useRef<HTMLDivElement>(null);
  useSmoothScroll();
  usePageMotion(root);

  const [v, setV] = useState<Record<Field, string>>({ name: '', org: '', email: '', phone: '', topic: initialTopic(), timeline: copy.timelines[0], message: '' });
  const [errors, setErrors] = useState<Errors>({});
  const [sent, setSent] = useState(false);
  const [copied, setCopied] = useState(false);
  const refs = useRef<Partial<Record<Field, HTMLInputElement | HTMLTextAreaElement | null>>>({});

  const set = (f: Field) => (e: { target: { value: string } }) => {
    setV(old => ({ ...old, [f]: e.target.value }));
    if (f in errors) setErrors(old => ({ ...old, [f]: undefined }));
  };

  const check = (): Errors => {
    const e: Errors = {};
    if (!v.name.trim()) e.name = copy.errName;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim())) e.email = copy.errEmail;
    if (v.message.trim().length < 5) e.message = copy.errMessage;
    return e;
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const found = check();
    setErrors(found);
    const firstBad = (['name', 'email', 'message'] as const).find(k => found[k]);
    if (firstBad) {
      refs.current[firstBad]?.focus();
      setSent(false);
      return;
    }
    const topic = copy.topics.find(([k]) => k === v.topic)?.[1] ?? '';
    const L = copy.bodyLabels;
    const subject = `${topic}${v.org.trim() ? ` | ${v.org.trim()}` : ''}`;
    const body = [
      `${L.name}: ${v.name.trim()}`,
      v.org.trim() ? `${L.org}: ${v.org.trim()}` : null,
      `${L.email}: ${v.email.trim()}`,
      v.phone.trim() ? `${L.phone}: ${v.phone.trim()}` : null,
      `${L.timeline}: ${v.timeline}`,
      '',
      `${L.message}:`,
      v.message.trim()
    ]
      .filter(line => line !== null)
      .join('\n');
    setSent(true);
    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  const copyAddress = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      /* clipboard refused: the address is on screen to select */
    }
  };

  const err = (f: 'name' | 'email' | 'message') =>
    errors[f] ? <p className="field-error" id={`${f}-error`}>{errors[f]}</p> : null;
  const aria = (f: 'name' | 'email' | 'message') => ({ 'aria-invalid': errors[f] ? true : undefined, 'aria-describedby': errors[f] ? `${f}-error` : undefined });

  return (
    <div ref={root} className="cur">
      <Flow root={root} />
      <a className="skip-link" href="#main">{t.skip}</a>
      <Header />

      <main id="main">
        <section className="page-hero page-hero-plain cur-hero cur-page-hero" data-dark>
          <Machines />
          <div className="container page-hero-inner">
            <div className="label on-dark hero-label page-hero-label">{copy.label}</div>
            <Heading text={copy.title} tag="h1" light className="page-title" />
            <p className="lead on-dark page-hero-lead" data-reveal>{copy.lead}</p>
          </div>
          <Pt x="74.5%" y="99%" w={70} mx="50%" my="99%" mw={34} />
        </section>

        <section className="section contact-body cur-contact" data-dark>
          <div className="container contact-grid">
            <Pt x="var(--gut)" y="16px" w={24} mx="20px" my="20px" mw={11} />
            <form className="contact-form" data-power onSubmit={submit} noValidate aria-labelledby="form-title" data-reveal>
              <h2 className="h3 form-title" id="form-title">{copy.formTitle}</h2>
              <div className="field-row">
                <div className="field">
                  <label htmlFor="f-name">{copy.name}</label>
                  <input id="f-name" ref={el => { refs.current.name = el; }} name="name" autoComplete="name" value={v.name} onChange={set('name')} {...aria('name')} />
                  {err('name')}
                </div>
                <div className="field">
                  <label htmlFor="f-org">{copy.org} <span className="opt">({copy.optional})</span></label>
                  <input id="f-org" name="organization" autoComplete="organization" value={v.org} onChange={set('org')} />
                </div>
              </div>
              <div className="field-row">
                <div className="field">
                  <label htmlFor="f-email">{copy.email}</label>
                  <input id="f-email" ref={el => { refs.current.email = el; }} name="email" type="email" autoComplete="email" inputMode="email" value={v.email} onChange={set('email')} {...aria('email')} />
                  {err('email')}
                </div>
                <div className="field">
                  <label htmlFor="f-phone">{copy.phone} <span className="opt">({copy.optional})</span></label>
                  <input id="f-phone" name="phone" type="tel" autoComplete="tel" value={v.phone} onChange={set('phone')} />
                </div>
              </div>
              <div className="field-row">
                <div className="field">
                  <label htmlFor="f-topic">{copy.topic}</label>
                  <div className="select">
                    <select id="f-topic" name="topic" value={v.topic} onChange={set('topic')}>
                      {copy.topics.map(([k, label]) => <option key={k} value={k}>{label}</option>)}
                    </select>
                  </div>
                </div>
                <div className="field">
                  <label htmlFor="f-timeline">{copy.timeline}</label>
                  <div className="select">
                    <select id="f-timeline" name="timeline" value={v.timeline} onChange={set('timeline')}>
                      {copy.timelines.map(l => <option key={l} value={l}>{l}</option>)}
                    </select>
                  </div>
                </div>
              </div>
              <div className="field">
                <label htmlFor="f-message">{copy.message}</label>
                <p className="field-hint" id="message-hint">{copy.messageHint}</p>
                <textarea
                  id="f-message"
                  ref={el => { refs.current.message = el; }}
                  name="message"
                  rows={6}
                  value={v.message}
                  onChange={set('message')}
                  aria-invalid={errors.message ? true : undefined}
                  aria-describedby={errors.message ? 'message-hint message-error' : 'message-hint'}
                />
                {err('message')}
              </div>
              <div className="form-foot">
                <button type="submit" className="btn btn-signal">{copy.submit}<Arrow className="btn-arrow" /></button>
                <p className="form-note">{copy.submitNote}</p>
              </div>
              <p className="form-done" role="status">
                {sent ? copy.done.replace('{email}', EMAIL) : ''}
              </p>
            </form>

            <aside className="contact-aside">
              <div className="aside-block" data-tap="0" data-reveal>
                <Label tag="h2" color={COLORS.diesel} light>{copy.nextTitle}</Label>
                <ol className="next-steps">
                  {copy.next.map((n, i) => (
                    <li key={n.title}>
                      <span className="chapter-num">{i + 1}</span>
                      <div>
                        <h3 className="next-title">{n.title}</h3>
                        <p className="body">{n.body}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
              <div className="aside-block" data-tap="1" data-reveal>
                <Label tag="h2" color={COLORS.solar} light>{copy.directTitle}</Label>
                <div className="direct">
                  <a className="direct-mail" href={`mailto:${EMAIL}`}><Mail width={20} height={20} />{EMAIL}</a>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={copyAddress}>
                    <Copy width={16} height={16} />
                    <span aria-live="polite">{copied ? copy.copied : copy.copy}</span>
                  </button>
                </div>
              </div>
              <div className="aside-block cur-plugged" data-power data-reveal>
                <i className="cur-plug" data-flow="a-end" />
                <Label tag="h2" color={COLORS.storage} light>{copy.investorsTitle}</Label>
                <p className="body">{copy.investorsBody}</p>
              </div>
            </aside>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
