import React, { useState } from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import { FaqItem, Review } from '../../types';
import { ThemeTokens } from '../../utils/storeLogic';

interface ContentEditorProps {
  reviews: Review[];
  faqs: FaqItem[];
  theme: ThemeTokens;
  onUpdateReview: (review: Review) => Promise<void>;
  onDeleteReview: (id: string) => Promise<void>;
  onAddFaq: (faq: FaqItem) => Promise<void>;
  onUpdateFaq: (faq: FaqItem) => Promise<void>;
  onDeleteFaq: (id: string) => Promise<void>;
}

export const ContentEditor: React.FC<ContentEditorProps> = ({
  reviews,
  faqs,
  theme,
  onUpdateReview,
  onDeleteReview,
  onAddFaq,
  onUpdateFaq,
  onDeleteFaq,
}) => {
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [editingFaqId, setEditingFaqId] = useState<string | null>(null);
  const [savingFaq, setSavingFaq] = useState(false);

  const handleFaqSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim() || !answer.trim()) return;
    setSavingFaq(true);
    try {
      if (editingFaqId) {
        const existing = faqs.find((f) => f.id === editingFaqId);
        await onUpdateFaq({
          id: editingFaqId,
          question: question.trim(),
          answer: answer.trim(),
          sortOrder: existing?.sortOrder ?? faqs.length + 1,
        });
      } else {
        await onAddFaq({
          id: `faq-${Date.now()}`,
          question: question.trim(),
          answer: answer.trim(),
          sortOrder: faqs.length + 1,
        });
      }
      setQuestion('');
      setAnswer('');
      setEditingFaqId(null);
    } finally {
      setSavingFaq(false);
    }
  };

  return (
    <div className="space-y-10 max-w-5xl">
      {/* Review Moderation */}
      <section className="space-y-4">
        <div>
          <h3 className="text-base font-bold text-[#071426]">রিভিউ ম্যানেজমেন্ট ({reviews.length})</h3>
          <p className="text-xs text-slate-500">গ্রাহকদের রিভিউ অনুমোদন, লুকানো বা ডিলিট করুন।</p>
        </div>

        {reviews.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            কোনো রিভিউ নেই।
          </div>
        ) : (
          <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl bg-white overflow-hidden">
            {reviews.map((rev) => (
              <div key={rev.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1 max-w-2xl">
                  <p className="text-sm font-bold text-[#071426]">
                    {rev.name} · <span className="text-slate-500 font-medium text-xs">{rev.packageName} · {rev.rating}★</span>
                  </p>
                  <p className="text-sm text-slate-700">{rev.comment}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => void onUpdateReview({ ...rev, approved: !rev.approved })}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                      rev.approved
                        ? 'border-emerald-300 text-emerald-800 bg-emerald-50'
                        : 'border-amber-300 text-amber-800 bg-amber-50'
                    }`}
                  >
                    {rev.approved ? 'প্রকাশিত' : 'অনুমোদন দিন'}
                  </button>
                  <button
                    type="button"
                    onClick={() => void onDeleteReview(rev.id)}
                    aria-label={`${rev.name}-এর রিভিউ ডিলিট করুন`}
                    className="p-2 rounded-lg border border-slate-200 text-rose-600 hover:bg-rose-50 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* FAQ CRUD */}
      <section className="space-y-4">
        <div>
          <h3 className="text-base font-bold text-[#071426]">সাধারণ জিজ্ঞাসা (FAQ) ({faqs.length})</h3>
          <p className="text-xs text-slate-500">নিজের মতো প্রশ্ন-উত্তর যোগ, এডিট বা মুছে ফেলুন।</p>
        </div>

        <form onSubmit={handleFaqSubmit} className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
          <input
            type="text"
            required
            maxLength={180}
            aria-label="প্রশ্ন"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="প্রশ্ন লিখুন..."
            className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm text-slate-950"
          />
          <textarea
            required
            rows={2}
            maxLength={600}
            aria-label="উত্তর"
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder="উত্তর লিখুন..."
            className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm text-slate-950"
          />
          <div className="flex justify-end gap-2">
            {editingFaqId && (
              <button
                type="button"
                onClick={() => {
                  setEditingFaqId(null);
                  setQuestion('');
                  setAnswer('');
                }}
                className="px-4 py-2 rounded-lg text-xs text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                বাতিল
              </button>
            )}
            <button
              type="submit"
              disabled={savingFaq}
              className={`px-5 py-2 rounded-lg text-xs font-semibold cursor-pointer ${theme.accentBgClass} ${theme.accentBgHoverClass} ${theme.accentOnColorClass}`}
            >
              {editingFaqId ? 'আপডেট করুন' : 'FAQ যোগ করুন'}
            </button>
          </div>
        </form>

        <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl bg-white overflow-hidden">
          {faqs.map((faq) => (
            <div key={faq.id} className="p-4 flex items-start justify-between gap-4">
              <div className="space-y-1">
                <p className="text-sm font-bold text-[#071426]">{faq.question}</p>
                <p className="text-xs text-slate-600 leading-relaxed">{faq.answer}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setEditingFaqId(faq.id);
                    setQuestion(faq.question);
                    setAnswer(faq.answer);
                  }}
                  aria-label="FAQ এডিট করুন"
                  className="p-2 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => void onDeleteFaq(faq.id)}
                  aria-label="FAQ ডিলিট করুন"
                  className="p-2 rounded-lg border border-slate-200 text-rose-600 hover:bg-rose-50 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
