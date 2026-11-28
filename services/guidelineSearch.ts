import Constants from 'expo-constants';
import guidelineSections from '../data/guidelineSections.json';

export type GuidelineSource = 'EAU' | 'NICE' | 'AUA' | 'GIRFT';

export type Citation = {
  title: string;
  url: string;
  section?: string;
};

export type SearchResult = {
  answer: string;
  citations: Citation[];
};

const sourceDomains: Record<GuidelineSource, string> = {
  EAU: 'uroweb.org',
  NICE: 'nice.org.uk',
  AUA: 'auanet.org',
  GIRFT: 'gettingitrightfirsttime.co.uk',
};

const sourceNames: Record<GuidelineSource, string> = {
  EAU: 'EAU (European Association of Urology) guidelines at uroweb.org',
  NICE: 'NICE (National Institute for Health and Care Excellence) guidance at nice.org.uk',
  AUA: 'AUA (American Urological Association) guidelines at auanet.org',
  GIRFT: 'GIRFT (Getting It Right First Time) reports at gettingitrightfirsttime.co.uk',
};

const sourceUrls: Record<GuidelineSource, string> = {
  EAU: 'https://uroweb.org/guidelines/',
  NICE: 'https://www.nice.org.uk/guidance',
  AUA: 'https://www.auanet.org/guidelines',
  GIRFT: 'https://gettingitrightfirsttime.co.uk/programmes/urology',
};

// Get the Cloudflare Worker URL from app config
function getWorkerUrl(): string {
  const url = Constants.expoConfig?.extra?.workerUrl || Constants.manifest?.extra?.workerUrl;
  if (!url) {
    throw new Error('Worker URL not configured in app.json');
  }
  return url;
}

// Find relevant guideline sections based on query and sources
function findRelevantSections(query: string, sources: GuidelineSource[]): Citation[] {
  const queryLower = query.toLowerCase();
  const relevantSections: Citation[] = [];

  sources.forEach((source) => {
    const sourceData = guidelineSections.guidelines[source];
    if (!sourceData) return;

    sourceData.sections.forEach((section) => {
      // Check if section topics match query
      const sectionTopics = section.topics.join(' ').toLowerCase();
      const sectionTitle = section.title.toLowerCase();
      
      // Improved matching: require exact phrase or significant word overlap
      const queryWords = queryLower.split(' ').filter((word) => word.length > 3);
      let matchScore = 0;

      // Check for exact title match (highest priority)
      if (sectionTitle.includes(queryLower) || queryLower.includes(sectionTitle)) {
        matchScore += 10;
      }

      // Check for topic word matches
      const topicMatches = queryWords.filter((word) => 
        sectionTopics.includes(word) || sectionTitle.includes(word)
      );
      matchScore += topicMatches.length * 2;

      // Only add if there's a meaningful match
      if (matchScore >= 4) {
        relevantSections.push({
          title: `${sourceData.name}: ${section.title}`,
          url: section.url,
          section: section.title,
        });
      }
    });
  });

  // Sort by match score (relevance) and return top matches
  relevantSections.sort((a, b) => {
    const scoreA = calculateMatchScore(queryLower, a.title.toLowerCase());
    const scoreB = calculateMatchScore(queryLower, b.title.toLowerCase());
    return scoreB - scoreA;
  });

  // Return top 3 most relevant sections to avoid wrong matches
  return relevantSections.slice(0, 3);
}

// Helper function to calculate match score for sorting
function calculateMatchScore(query: string, title: string): number {
  const queryWords = query.split(' ').filter((word) => word.length > 3);
  const titleWords = title.split(' ').filter((word) => word.length > 3);
  
  let score = 0;
  
  // Exact word matches
  queryWords.forEach((qWord) => {
    if (title.includes(qWord)) score += 2;
  });
  
  // Partial matches
  queryWords.forEach((qWord) => {
    titleWords.forEach((tWord) => {
      if (qWord.includes(tWord) || tWord.includes(qWord)) score += 1;
    });
  });
  
  return score;
}

async function fetchWithRetry(url: string, options: RequestInit, maxRetries = 3): Promise<Response> {
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      const res = await fetch(url, options);
      console.log(`API Response status (attempt ${attempt + 1}/${maxRetries}):`, res.status);

      // Retry on 503, 429, or 5xx errors
      if (!res.ok && (res.status === 503 || res.status === 429 || res.status >= 500)) {
        if (attempt === maxRetries - 1) {
          return res;
        }
        // Exponential backoff: 1s, 2s, 4s
        const delay = Math.pow(2, attempt) * 1000;
        console.log(`Retrying after ${delay}ms...`);
        await new Promise(resolve => setTimeout(resolve, delay));
        continue;
      }
      return res;
    } catch (error) {
      if (attempt === maxRetries - 1) {
        throw error;
      }
      console.log(`Network error (attempt ${attempt + 1}/${maxRetries}), retrying...`);
      await new Promise(resolve => setTimeout(resolve, Math.pow(2, attempt) * 1000));
    }
  }
  throw new Error('Max retries exceeded');
}

export async function searchGuidelines(
  query: string,
  sources: GuidelineSource[]
): Promise<SearchResult> {
  if (sources.length === 0) {
    throw new Error('Select at least one guideline source.');
  }

  const allowedDomains = sources.map((s) => sourceDomains[s]);
  const sourceList = sources.map((s) => sourceNames[s]).join('; ');

  // Find relevant sections for context
  const relevantSections = findRelevantSections(query, sources);
  const sectionContext = relevantSections.map(s => `${s.title}: ${s.url}`).join('\n');

  const systemPrompt = `You are a clinical guideline reference assistant for urologists.
Answer the question using your knowledge of these guideline sources: ${sourceList}.

Relevant guideline sections for this query:
${sectionContext}

RULES FOR ACCURATE ANSWERS:
- Provide information based on your knowledge of the specified guidelines
- When providing specific recommendations, clearly state which guideline they come from
- Use phrases like "According to EAU guidelines..." or "NICE CKS suggests..." to cite sources
- For well-defined clinical topics (like active surveillance schedules), provide the information if you know it from the guidelines
- If you are uncertain about specific details, state this but still provide general guidance from the guidelines
- Do not make up guideline recommendations that don't exist
- Cite specific guideline sections when possible

STRUCTURE YOUR ANSWER:
1. Provide the best answer you can based on guideline knowledge
2. Cite which guideline the information comes from
3. Note any uncertainties with specific details
4. End with: "This AI-generated information should be verified against the original guidelines before clinical use"

Remember: Your role is to provide helpful guidance based on guidelines and direct users to specific guideline sections for detailed information.`;

  const res = await fetchWithRetry(getWorkerUrl(), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      system_instruction: { parts: [{ text: systemPrompt }] },
      contents: [{ role: 'user', parts: [{ text: query }] }],
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    console.error('API Error body:', body);
    throw new Error(`Search failed (${res.status}): ${body.slice(0, 200)}`);
  }

  const data = await res.json();
  console.log('API Response data:', JSON.stringify(data, null, 2));

  const candidate = data?.candidates?.[0];
  const answer: string =
    candidate?.content?.parts?.map((p: { text?: string }) => p.text ?? '').join('') ?? '';

  console.log('Extracted answer:', answer);

  // Use relevant sections for citations, fall back to general sources if none found
  const citations: Citation[] = relevantSections.length > 0 
    ? relevantSections 
    : sources.map((s) => ({
        title: sourceNames[s],
        url: sourceUrls[s],
      }));

  // Return the answer with citations
  if (!answer || answer.trim().length === 0) {
    return {
      answer: 'No answer found. Try rephrasing your question.',
      citations: [],
    };
  }

  return { answer: answer.trim(), citations };
}
