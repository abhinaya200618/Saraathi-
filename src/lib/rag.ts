import { ChatMessage, KnowledgeDoc, RetrievedSource } from '../types/saarthi';

const STOP_WORDS = new Set([
  'what', 'is', 'the', 'are', 'a', 'an', 'of', 'in', 'to', 'for', 'with', 'on', 'at', 'by',
  'how', 'does', 'do', 'can', 'who', 'tell', 'me', 'about', 'explain', 'give', 'please',
  'and', 'or', 'from', 'that', 'this', 'it', 'be', 'my', 'your', 'some', 'more', 'details',
]);

function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokenize(text: string): string[] {
  const norm = normalizeText(text);
  if (!norm) return [];
  return norm.split(' ').filter((w) => w.length >= 2 && !STOP_WORDS.has(w));
}

function isFollowUpQuery(text: string): boolean {
  const lower = text.toLowerCase().trim();
  const patterns = [
    /^(who|what|how|when|where).{0,24}(apply|eligible|eligibility|documents?|benefits?|process|cost|amount|details?|link|portal)/,
    /^(tell me more|explain more|more details|elaborate|give example|examples|continue)/,
    /^(ఎవరు|ఏమిటి|ఎలా|పత్రాలు|అర్హత|లాభాలు|మరింత|వివరంగా)/,
    /^(कौन|क्या|कैसे|दस्तावेज़|पात्रता|लाभ|और विस्तार|आवेदन)/,
    /^(யார்|என்ன|எப்படி|ஆவணங்கள்|தகுதி|மேலும்)/,
  ];
  return lower.length < 75 && patterns.some((re) => re.test(lower));
}

export interface RetrievalResult {
  docs: KnowledgeDoc[];
  sources: RetrievedSource[];
  contextBlock: string;
}

/**
 * Local hybrid keyword + phrase + follow-up context retriever.
 * Finds relevant documents without returning unrelated fixed answers.
 */
export function retrieveKnowledge(
  query: string,
  docs: KnowledgeDoc[],
  recentHistory: ChatMessage[],
  maxResults = 3
): RetrievalResult {
  let effectiveQuery = query;

  // Carry over topic terms from the previous user/assistant turn on follow-up questions
  if (isFollowUpQuery(query) && recentHistory.length > 0) {
    const recentUsers = recentHistory
      .filter((m) => m.role === 'user')
      .slice(-2)
      .map((m) => m.text)
      .join(' ');
    const recentSourceTitles = recentHistory
      .filter((m) => m.role === 'assistant' && m.sources?.length)
      .slice(-1)
      .flatMap((m) => m.sources?.map((s) => s.title) ?? [])
      .join(' ');
    effectiveQuery = `${query} ${recentUsers} ${recentSourceTitles}`.trim();
  }

  const normQuery = normalizeText(effectiveQuery);
  const queryTokens = tokenize(effectiveQuery);

  if (queryTokens.length === 0 && !normQuery) {
    return { docs: [], sources: [], contextBlock: '' };
  }

  const scored = docs
    .map((doc) => {
      const titleNorm = normalizeText(doc.title);
      const summaryNorm = normalizeText(doc.summary);
      const fullBody = normalizeText(
        [doc.title, doc.summary, doc.purpose, doc.eligibility, doc.benefits, doc.documents, doc.howToApply]
          .filter(Boolean)
          .join(' ')
      );
      const kwNorms = doc.keywords.map(normalizeText);

      let score = 0;

      // Exact phrase matches on keywords (supports Telugu, Hindi, Tamil, and English scripts)
      for (const kw of kwNorms) {
        if (!kw) continue;
        if (normQuery.includes(kw)) {
          score += kw.includes(' ') ? 8.5 : 4.5;
        }
      }

      // Title word overlap
      for (const tok of queryTokens) {
        if (tok.length < 2) continue;
        if (titleNorm.includes(tok)) score += 3.2;
        if (summaryNorm.includes(tok)) score += 1.4;
        if (fullBody.includes(tok)) score += 0.6;
        // Substring check on keywords for inflected Indian language terms
        for (const kw of kwNorms) {
          if (kw.length >= 3 && (kw.includes(tok) || tok.includes(kw))) {
            score += 1.8;
            break;
          }
        }
      }

      return { doc, score };
    })
    .filter((item) => item.score >= 3.0)
    .sort((a, b) => b.score - a.score)
    .slice(0, maxResults);

  if (scored.length === 0) {
    return { docs: [], sources: [], contextBlock: '' };
  }

  const selected = scored.map((s) => s.doc);
  const sources: RetrievedSource[] = selected.map((d) => ({
    id: d.id,
    title: d.title,
    category: d.category,
    officialUrl: d.officialUrl,
    lastVerified: d.lastVerified,
  }));

  const contextBlock = selected
    .map((d, idx) => {
      const parts = [
        `[Reference ${idx + 1}: ${d.title}${d.region ? ` (${d.region})` : ''}]`,
        `Summary: ${d.summary}`,
        d.purpose ? `Purpose: ${d.purpose}` : '',
        d.eligibility ? `Eligibility: ${d.eligibility}` : '',
        d.benefits ? `Details/Benefits: ${d.benefits}` : '',
        d.documents ? `Required Documents: ${d.documents}` : '',
        d.howToApply ? `How to Apply / Next Steps: ${d.howToApply}` : '',
        d.officialUrl ? `Official Portal: ${d.officialUrl}` : '',
        `Last Verified: ${d.lastVerified}`,
      ].filter(Boolean);
      return parts.join('\n');
    })
    .join('\n\n');

  return { docs: selected, sources, contextBlock };
}
