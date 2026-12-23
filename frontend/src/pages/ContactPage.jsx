import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, Clock, Mail, MapPin, Phone, Send } from 'lucide-react';
import { useState } from 'react';
import { useToast } from '../context/ToastContext';
import { api } from '../lib/api';

const FAQS = [
  {
    q: 'Why does my TSR oil look slightly cloudy or settle at the bottom?',
    a: 'That’s a badge of true purity! Because we never bleach, chill-filter, or refine our oils, natural seed sediment and plant waxes remain — just settle or give it a gentle swirl.',
  },
  {
    q: 'Why does coconut oil solidify in cool weather?',
    a: 'Genuine unrefined virgin coconut oil solidifies naturally below 24°C. Simply place the bottle in warm water or sunlight for a few minutes to turn it crystal liquid again.',
  },
  {
    q: 'How do you keep glass bottles safe during shipping?',
    a: 'We pack every order in custom honeycomb kraft sleeves with double-sealed induction caps and leak-proof guards. If anything ever arrives damaged, we replace it immediately.',
  },
  {
    q: 'Do you accept wholesale or café bulk tin orders?',
    a: 'Yes! We supply 5L and 15L tins to organic stores, bakeries, and restaurants across India. Send us a note via the form and our team will reply within 24 hours.',
  },
];

export function ContactPage() {
  const toast = useToast();
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [sending, setSending] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      const { data } = await api.post('/contact', form);
      toast.success(data.message);
      setSubmitted(true);
      setForm({ name: '', email: '', phone: '', subject: '', message: '' });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="pt-28 sm:pt-36 pb-16 px-5 sm:px-8 max-w-7xl mx-auto">
      <div className="max-w-3xl mb-14">
        <p className="text-xs font-bold uppercase tracking-[0.26em] text-earth mb-3">Contact Us</p>
        <h1 className="font-display text-5xl sm:text-6xl text-forest leading-[1.02] mb-4">
          Questions, bulk tins, or <span className="italic text-earth">just say hi.</span>
        </h1>
        <p className="text-base text-charcoal-soft">
          Our mill team reads every message directly. Expect a real human reply within one business day.
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-10 mb-20">
        {/* Info cards */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-[2.5rem] bg-forest text-ivory p-8 shadow-soft space-y-6">
            <h2 className="font-display text-3xl text-butter">TSR Oil Rotary Mill</h2>
            <div className="space-y-4 text-sm text-ivory/85">
              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-butter shrink-0 mt-0.5" />
                <span>Heritage Market Road, Erode, Tamil Nadu 638001, India</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="h-5 w-5 text-butter shrink-0" />
                <span>+91 98400 00108</span>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="h-5 w-5 text-butter shrink-0" />
                <span>hello@tsroilrotary.com</span>
              </div>
              <div className="flex items-center gap-3">
                <Clock className="h-5 w-5 text-butter shrink-0" />
                <span>Mon – Sat · 8:30 AM – 7:00 PM IST</span>
              </div>
            </div>
          </div>

          <div className="rounded-[2rem] bg-butter/40 border border-forest/10 p-6">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-forest mb-1">Gifting & Wholesale</p>
            <p className="text-sm text-forest/85">
              Planning wedding hampers, festive corporate boxes, or café oil supply? Select “Wholesale” in the subject and we’ll send custom batch pricing.
            </p>
          </div>
        </div>

        {/* Form */}
        <div className="lg:col-span-7">
          <div className="rounded-[2.5rem] bg-white/85 border border-forest/10 p-7 sm:p-10 shadow-card">
            {submitted ? (
              <div className="py-12 text-center">
                <div className="mx-auto h-16 w-16 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center mb-4">
                  <Send className="h-7 w-7" />
                </div>
                <h2 className="font-display text-3xl text-forest mb-2">Message received!</h2>
                <p className="text-sm text-charcoal-soft mb-6">
                  Thanks for writing to TSR Oil Rotary. We’ll get back to you shortly.
                </p>
                <button onClick={() => setSubmitted(false)} className="btn-outline">
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-forest mb-1.5">Full Name *</label>
                    <input
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="Your name"
                      className="input-organic"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-forest mb-1.5">Email Address *</label>
                    <input
                      required
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="you@example.com"
                      className="input-organic"
                    />
                  </div>
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-forest mb-1.5">Phone (optional)</label>
                    <input
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      placeholder="+91 ..."
                      className="input-organic"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-forest mb-1.5">Subject *</label>
                    <input
                      required
                      value={form.subject}
                      onChange={(e) => setForm({ ...form, subject: e.target.value })}
                      placeholder="Order help, Wholesale, Feedback..."
                      className="input-organic"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-forest mb-1.5">Message *</label>
                  <textarea
                    required
                    minLength={10}
                    rows={5}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder="Tell us how we can help..."
                    className="input-organic resize-none"
                  />
                </div>
                <button type="submit" disabled={sending} className="btn-primary w-full py-4">
                  <Send className="h-4 w-4 text-butter" />
                  {sending ? 'Sending...' : 'Send Message'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* FAQs */}
      <section className="max-w-3xl mx-auto">
        <h2 className="font-display text-3xl sm:text-4xl text-forest text-center mb-8">Frequently asked</h2>
        <div className="rounded-3xl bg-white/85 border border-forest/[0.08] divide-y divide-forest/10 overflow-hidden shadow-card">
          {FAQS.map((f, idx) => (
            <div key={idx}>
              <button
                onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                className="w-full flex items-center justify-between gap-4 px-6 py-5 text-left font-display text-lg text-forest"
              >
                <span>{f.q}</span>
                <ChevronDown className={`h-4 w-4 shrink-0 transition-transform ${openFaq === idx ? 'rotate-180' : ''}`} />
              </button>
              <AnimatePresence initial={false}>
                {openFaq === idx && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <p className="px-6 pb-5 text-sm text-charcoal-soft leading-relaxed">{f.a}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
