import React, { useState } from 'react';
import { User } from 'firebase/auth';
import { Star } from 'lucide-react';
import { CoinPackage, Review } from '../types';
import { ThemeTokens } from '../utils/storeLogic';

interface ReviewsSectionProps {
  reviews: Review[];
  products: CoinPackage[];
  theme: ThemeTokens;
  currentUser: User | null;
  onSignIn: () => Promise<User | null>;
  onAddReview: (review: Omit<Review, 'id'>) => Promise<void>;
}

export const ReviewsSection: React.FC<ReviewsSectionProps> = ({
  reviews,
  products,
  theme,
  currentUser,
  onSignIn,
  onAddReview,
}) => {
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [comment, setComment] = useState('');
  const [packageName, setPackageName] = useState(products[0]?.title ?? '1,050 eFootball Coins');
  const [rating, setRating] = useState(5);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setFeedback('');

    if (name.trim().length < 2 || comment.trim().length < 4) {
      setErrorMsg('আপনার নাম এবং অন্তত ৪ অক্ষরের একটি মন্তব্য লিখুন।');
      return;
    }

    setSubmitting(true);
    try {
      await onAddReview({
        authorUid: currentUser?.uid ?? 'guest-local',
        name: name.trim(),
        rating,
        comment: comment.trim(),
        packageName,
        dateLabel: 'আজ',
        verified: Boolean(currentUser?.emailVerified),
        approved: false,
      });
      setName('');
      setComment('');
      setRating(5);
      setShowForm(false);
      setFeedback('আপনার রিভিউ জমা হয়েছে। অ্যাডমিন অনুমোদনের পর এটি সবার কাছে দেখানো হবে।');
    } catch {
      setErrorMsg('রিভিউ জমা দিতে সমস্যা হয়েছে। অনুগ্রহ করে পরে আবার চেষ্টা করুন।');
    } finally {
      setSubmitting(false);
    }
  };

  const visibleReviews = reviews.filter((r) => r.approved);

  return (
    <section id="reviews" className="py-16 bg-white border-b border-slate-200 scroll-mt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div className="space-y-1">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#071426]">
              গ্রাহকদের মতামত
            </h2>
            <p className="text-sm text-slate-600">
              সফল ডেলিভারি পাওয়া গেমারদের বাস্তব অভিজ্ঞতা ও রিভিউ।
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setShowForm((prev) => !prev);
              setFeedback('');
              setErrorMsg('');
            }}
            className="px-4 py-2 rounded-lg text-sm font-semibold border border-slate-300 bg-white text-slate-800 hover:bg-slate-50 transition-colors self-start sm:self-auto whitespace-nowrap cursor-pointer"
          >
            {showForm ? 'ফর্ম বন্ধ করুন' : 'রিভিউ লিখুন'}
          </button>
        </div>

        {feedback && (
          <div className="mb-6 rounded-lg bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-800">
            {feedback}
          </div>
        )}

        {showForm && (
          <div className="mb-10 max-w-xl bg-slate-50 border border-slate-200 rounded-xl p-6 space-y-4">
            <h3 className="text-base font-bold text-[#071426]">আপনার অভিজ্ঞতা শেয়ার করুন</h3>

            {!currentUser && (
              <div className="rounded-lg bg-white border border-slate-200 p-3.5 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-slate-600">
                  রিভিউ জমা দিতে Google দিয়ে লগইন করুন।
                </p>
                <button
                  type="button"
                  onClick={() => void onSignIn()}
                  className="px-3 py-1.5 rounded-lg bg-[#071426] hover:bg-slate-800 text-xs font-semibold text-white cursor-pointer"
                >
                  Google লগইন
                </button>
              </div>
            )}

            {errorMsg && (
              <div role="alert" className="rounded-lg bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs text-rose-800">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="review-name" className="text-xs font-semibold text-slate-700 block">
                    আপনার নাম *
                  </label>
                  <input
                    id="review-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="আপনার নাম"
                    className="w-full bg-white border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm text-slate-950 focus:outline-none focus:border-slate-600"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="review-pkg" className="text-xs font-semibold text-slate-700 block">
                    প্যাকেজ
                  </label>
                  <select
                    id="review-pkg"
                    value={packageName}
                    onChange={(e) => setPackageName(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm text-slate-950 focus:outline-none focus:border-slate-600"
                  >
                    {products.map((p) => (
                      <option key={p.id} value={p.title}>
                        {p.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="text-xs font-semibold text-slate-700 block">রেটিং</span>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((value) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setRating(value)}
                      aria-label={`${value} স্টার`}
                      className="p-1 cursor-pointer"
                    >
                      <Star
                        className={`w-5 h-5 ${
                          value <= rating ? 'text-amber-500 fill-amber-500' : 'text-slate-300'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="review-comment" className="text-xs font-semibold text-slate-700 block">
                  মন্তব্য *
                </label>
                <textarea
                  id="review-comment"
                  required
                  rows={3}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="ডেলিভারি ও সার্ভিস কেমন লেগেছে লিখুন..."
                  className="w-full bg-white border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm text-slate-950 focus:outline-none focus:border-slate-600"
                />
              </div>

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-4 py-2 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-200/70 cursor-pointer"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className={`px-5 py-2 rounded-lg text-sm font-semibold cursor-pointer disabled:opacity-50 ${theme.accentBgClass} ${theme.accentBgHoverClass} ${theme.accentOnColorClass}`}
                >
                  {submitting ? 'জমা হচ্ছে...' : 'জমা দিন'}
                </button>
              </div>
            </form>
          </div>
        )}

        {visibleReviews.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-10 text-center text-sm text-slate-500">
            এখনো কোনো রিভিউ প্রকাশিত হয়নি।
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {visibleReviews.map((rev) => (
              <article
                key={rev.id}
                className="bg-[#F5F7FA] border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-5"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className="flex items-center gap-0.5 text-amber-500"
                      aria-label={`${rev.rating} out of 5 stars`}
                    >
                      {[...Array(rev.rating)].map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-current" />
                      ))}
                    </div>
                    <span className="text-xs text-slate-500">{rev.dateLabel}</span>
                  </div>
                  <p className="text-sm text-slate-800 leading-relaxed">{rev.comment}</p>
                </div>

                <div className="pt-4 border-t border-slate-200/80 space-y-0.5">
                  <p className="text-sm font-bold text-[#071426]">{rev.name}</p>
                  <p className="text-xs text-slate-500">
                    {rev.packageName}
                    {rev.verified && (
                      <>
                        <span aria-hidden="true"> · </span>
                        <span className={`font-semibold ${theme.accentTextClass}`}>Verified</span>
                      </>
                    )}
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
