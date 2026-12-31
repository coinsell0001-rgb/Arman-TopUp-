import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { FaqItem } from '../types';

interface FaqSectionProps {
  faqs: FaqItem[];
}

export const FaqSection: React.FC<FaqSectionProps> = ({ faqs }) => {
  const [openId, setOpenId] = useState<string | null>(faqs[0]?.id ?? null);

  if (faqs.length === 0) return null;

  return (
    <section id="faq" className="py-16 bg-[#F5F7FA] scroll-mt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          <div className="lg:col-span-4 space-y-2">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#071426]">
              সাধারণ জিজ্ঞাসা
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed max-w-sm">
              অর্ডার, পেমেন্ট ও ডেলিভারি সংক্রান্ত প্রয়োজনীয় সকল প্রশ্নের পরিষ্কার উত্তর।
            </p>
          </div>

          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl px-6 divide-y divide-slate-200">
            {faqs.map((faq) => {
              const isOpen = openId === faq.id;
              return (
                <div key={faq.id}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenId(isOpen ? null : faq.id)}
                    className="w-full py-5 text-left flex items-center justify-between gap-4 hover:text-[#071426] transition-colors cursor-pointer"
                  >
                    <span className="text-base font-semibold text-slate-900">{faq.question}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-500 shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-slate-900' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="pb-5 text-sm text-slate-600 leading-relaxed max-w-2xl">
                      {faq.answer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
