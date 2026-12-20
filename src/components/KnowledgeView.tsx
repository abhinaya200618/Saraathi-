import React, { useMemo, useState } from 'react';
import { ExternalLink, Plus, Search, Trash2, X } from 'lucide-react';
import { KnowledgeCategory, KnowledgeDoc, LanguageCode } from '../types/saarthi';
import { getUIStrings } from '../lib/i18n';

interface KnowledgeViewProps {
  docs: KnowledgeDoc[];
  language: LanguageCode;
  onAddDoc: (doc: KnowledgeDoc) => Promise<void>;
  onDeleteDoc: (id: string) => Promise<void>;
  onAskAbout: (question: string) => void;
}

const CATEGORY_LABEL: Record<KnowledgeCategory, string> = {
  government_schemes: 'Government Schemes',
  education: 'Education',
  healthcare: 'Healthcare Awareness',
  agriculture: 'Agriculture',
  technology: 'Technology & GK',
};

export const KnowledgeView: React.FC<KnowledgeViewProps> = ({
  docs,
  language,
  onAddDoc,
  onDeleteDoc,
  onAskAbout,
}) => {
  const ui = getUIStrings(language);
  const [category, setCategory] = useState<'all' | KnowledgeCategory>('all');
  const [query, setQuery] = useState('');
  const [showAdd, setShowAdd] = useState(false);

  const [title, setTitle] = useState('');
  const [newCat, setNewCat] = useState<KnowledgeCategory>('government_schemes');
  const [keywords, setKeywords] = useState('');
  const [summary, setSummary] = useState('');
  const [eligibility, setEligibility] = useState('');
  const [benefits, setBenefits] = useState('');
  const [documents, setDocuments] = useState('');
  const [officialUrl, setOfficialUrl] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return docs.filter((d) => {
      if (category !== 'all' && d.category !== category) return false;
      if (!q) return true;
      const hay = `${d.title} ${d.summary} ${d.keywords.join(' ')} ${d.region || ''} ${d.benefits || ''}`.toLowerCase();
      return hay.includes(q);
    });
  }, [docs, category, query]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !summary.trim()) return;
    const newDoc: KnowledgeDoc = {
      id: `custom-${Date.now()}`,
      title: title.trim(),
      category: newCat,
      language: 'multi',
      keywords: keywords
        .split(',')
        .map((k) => k.trim())
        .filter(Boolean),
      summary: summary.trim(),
      eligibility: eligibility.trim() || undefined,
      benefits: benefits.trim() || undefined,
      documents: documents.trim() || undefined,
      officialUrl: officialUrl.trim() || undefined,
      lastVerified: new Date().toISOString().slice(0, 7),
      region: 'User Added (Local)',
      isCustom: true,
    };
    await onAddDoc(newDoc);
    setTitle('');
    setKeywords('');
    setSummary('');
    setEligibility('');
    setBenefits('');
    setDocuments('');
    setOfficialUrl('');
    setShowAdd(false);
  };

  const tabs: Array<{ id: 'all' | KnowledgeCategory; label: string }> = [
    { id: 'all', label: ui.catAll },
    { id: 'government_schemes', label: ui.catSchemes },
    { id: 'education', label: ui.catEducation },
    { id: 'healthcare', label: ui.catHealth },
    { id: 'agriculture', label: ui.catAgriculture },
    { id: 'technology', label: ui.catTech },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-20 sm:pr-32 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-white/10">
        <div>
          <p className="text-xs text-[#A39CCC] font-mono tabular-nums">
            {docs.length} local reference documents · Stored in IndexedDB
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold font-display text-white tracking-tight">
            Offline Knowledge Base
          </h1>
          <p className="mt-1.5 text-sm text-[#B8B2D8] max-w-2xl">
            Structured, grounded references combined with the local AI model during answer generation. Add your own community guides or notices locally anytime.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAdd(true)}
          className="flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#7C5CFF] hover:bg-[#8E72FF] text-xs font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{ui.addKnowledgeTitle}</span>
        </button>
      </div>

      {/* Filters & search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#121024] border border-white/10 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setCategory(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                category === tab.id
                  ? 'bg-[#7C5CFF] text-white'
                  : 'text-[#BDB7DB] hover:text-white hover:bg-white/6'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-64 shrink-0">
          <Search className="w-4 h-4 text-[#8E87B8] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search schemes or topics…"
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#121024] border border-white/10 text-xs text-white placeholder:text-[#847EB0] focus:outline-none focus:border-[#7C5CFF]"
          />
        </div>
      </div>

      {/* Documents List */}
      <div className="divide-y divide-white/10 border border-white/10 rounded-2xl bg-[#121024]/70">
        {filtered.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#A59ED0]">
            No local documents match this filter.
          </div>
        ) : (
          filtered.map((doc) => (
            <article key={doc.id} className="p-5 sm:p-6 space-y-3">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#9E97C6]">
                    <span>{CATEGORY_LABEL[doc.category]}</span>
                    {doc.region && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{doc.region}</span>
                      </>
                    )}
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">Verified {doc.lastVerified}</span>
                    {doc.isCustom && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-sky-300">Custom Local Doc</span>
                      </>
                    )}
                  </div>
                  <h2 className="text-base font-semibold text-white">{doc.title}</h2>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onAskAbout(`Explain ${doc.title}`)}
                    className="px-3 py-1.5 rounded-lg border border-white/12 bg-white/5 hover:bg-[#7C5CFF]/25 hover:border-[#7C5CFF]/60 text-xs font-medium text-[#E9E5FC] cursor-pointer whitespace-nowrap"
                  >
                    Ask Saarthi
                  </button>
                  {doc.isCustom && (
                    <button
                      type="button"
                      onClick={() => void onDeleteDoc(doc.id)}
                      aria-label={`Delete ${doc.title}`}
                      className="p-1.5 rounded-lg text-[#A39CCC] hover:text-rose-300 hover:bg-rose-500/10 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              <p className="text-sm text-[#CFC9EB] leading-relaxed">{doc.summary}</p>

              {(doc.eligibility || doc.benefits || doc.documents || doc.howToApply) && (
                <dl className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2.5 pt-2 text-xs text-[#B4AED3]">
                  {doc.eligibility && (
                    <div>
                      <dt className="font-semibold text-[#DCD6F7]">Eligibility</dt>
                      <dd className="mt-0.5 leading-relaxed">{doc.eligibility}</dd>
                    </div>
                  )}
                  {doc.benefits && (
                    <div>
                      <dt className="font-semibold text-[#DCD6F7]">Key Details & Benefits</dt>
                      <dd className="mt-0.5 leading-relaxed">{doc.benefits}</dd>
                    </div>
                  )}
                  {doc.documents && (
                    <div>
                      <dt className="font-semibold text-[#DCD6F7]">Required Documents</dt>
                      <dd className="mt-0.5 leading-relaxed">{doc.documents}</dd>
                    </div>
                  )}
                  {doc.howToApply && (
                    <div>
                      <dt className="font-semibold text-[#DCD6F7]">Application / Next Steps</dt>
                      <dd className="mt-0.5 leading-relaxed">{doc.howToApply}</dd>
                    </div>
                  )}
                </dl>
              )}

              {doc.officialUrl && (
                <a
                  href={doc.officialUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#B3A1FF] hover:text-white underline underline-offset-4 pt-1"
                >
                  <span>{doc.officialUrl}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </article>
          ))
        )}
      </div>

      {/* Add Local Document Modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <form
            onSubmit={handleSave}
            className="w-full max-w-lg rounded-2xl bg-[#121026] border border-white/15 p-6 space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-white">{ui.addKnowledgeTitle}</h3>
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="p-1 rounded-lg text-[#ADA6D6] hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <label className="block space-y-1">
                <span className="text-[#CFC9EB]">Title *</span>
                <input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#0B0919] border border-white/12 text-white focus:outline-none focus:border-[#7C5CFF]"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-[#CFC9EB]">Category</span>
                <select
                  value={newCat}
                  onChange={(e) => setNewCat(e.target.value as KnowledgeCategory)}
                  className="w-full px-3 py-2 rounded-lg bg-[#0B0919] border border-white/12 text-white focus:outline-none focus:border-[#7C5CFF]"
                >
                  {Object.entries(CATEGORY_LABEL).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block space-y-1">
                <span className="text-[#CFC9EB]">Keywords (comma-separated, any language)</span>
                <input
                  value={keywords}
                  onChange={(e) => setKeywords(e.target.value)}
                  placeholder="ration card, rice scheme, రేషన్"
                  className="w-full px-3 py-2 rounded-lg bg-[#0B0919] border border-white/12 text-white focus:outline-none focus:border-[#7C5CFF]"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-[#CFC9EB]">Summary *</span>
                <textarea
                  required
                  rows={3}
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#0B0919] border border-white/12 text-white focus:outline-none focus:border-[#7C5CFF]"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-[#CFC9EB]">Eligibility (optional)</span>
                <textarea
                  rows={2}
                  value={eligibility}
                  onChange={(e) => setEligibility(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#0B0919] border border-white/12 text-white focus:outline-none focus:border-[#7C5CFF]"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-[#CFC9EB]">Benefits / Details (optional)</span>
                <textarea
                  rows={2}
                  value={benefits}
                  onChange={(e) => setBenefits(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#0B0919] border border-white/12 text-white focus:outline-none focus:border-[#7C5CFF]"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-[#CFC9EB]">Required Documents (optional)</span>
                <input
                  value={documents}
                  onChange={(e) => setDocuments(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#0B0919] border border-white/12 text-white focus:outline-none focus:border-[#7C5CFF]"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-[#CFC9EB]">Official URL (optional)</span>
                <input
                  type="url"
                  value={officialUrl}
                  onChange={(e) => setOfficialUrl(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#0B0919] border border-white/12 text-white focus:outline-none focus:border-[#7C5CFF]"
                />
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="px-4 py-2 rounded-lg border border-white/12 text-xs font-medium text-[#D5CFF0] hover:bg-white/5 cursor-pointer"
              >
                {ui.cancel}
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#7C5CFF] hover:bg-[#8E72FF] text-xs font-semibold text-white cursor-pointer"
              >
                {ui.saveDocument}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
