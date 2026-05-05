export async function fetchTavily(query: string) {
  const apiKey = process.env.TAVILY_API_KEY;
  if (!apiKey) return [];
  try {
    const res = await fetch('https://api.tavily.com/search', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        api_key: apiKey,
        query,
        search_depth: 'advanced',
        include_answers: true,
        max_results: 3,
      }),
    });
    const data = await res.json();
    return data.results || [];
  } catch (e) {
    console.error("Tavily error:", e);
    return [];
  }
}

export async function fetchSemanticScholar(query: string) {
  const apiKey = process.env.SEMANTIC_SCHOLAR_API_KEY;
  try {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (apiKey) headers['x-api-key'] = apiKey;
    const res = await fetch(`https://api.semanticscholar.org/graph/v1/paper/search?query=${encodeURIComponent(query)}&fields=title,abstract,authors,year,url&limit=3`, { headers });
    const data = await res.json();
    return data.data || [];
  } catch (e) {
    console.error("Semantic Scholar error:", e);
    return [];
  }
}

export async function fetchOpenAlex(query: string) {
  // Using polite pool if email is provided
  const email = process.env.NCBI_EMAIL || process.env.OPEN_ALEX || '';
  try {
    const polite = email ? `mailto:${email}` : '';
    const res = await fetch(`https://api.openalex.org/works?search=${encodeURIComponent(query)}&select=id,title,abstract_inverted_index,authorships,publication_year&per-page=3${polite ? '&mailto=' + encodeURIComponent(polite) : ''}`);
    const data = await res.json();
    return (data.results || []).map((work: any) => {
      // Reconstruct abstract from inverted index
      let abstract = '';
      if (work.abstract_inverted_index) {
        const words = Object.keys(work.abstract_inverted_index);
        const map = new Map<number, string>();
        for (const word of words) {
          for (const pos of work.abstract_inverted_index[word]) {
            map.set(pos, word);
          }
        }
        const maxPos = Math.max(...Array.from(map.keys()));
        const arr = [];
        for (let i = 0; i <= maxPos; i++) {
          arr.push(map.get(i) || '');
        }
        abstract = arr.join(' ').replace(/\s+/g, ' ').trim();
      }
      return {
        id: work.id,
        title: work.title,
        year: work.publication_year,
        abstract,
      };
    });
  } catch (e) {
    console.error("OpenAlex error:", e);
    return [];
  }
}

export async function fetchPubMed(query: string) {
  const apiKey = process.env.NCBI_API_KEY || '';
  const email = process.env.NCBI_EMAIL || 'test@example.com';
  const tool = process.env.NCBI_TOOL || 'deep-researcher';
  try {
    // 1. esearch to get IDs
    const searchUrl = `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&term=${encodeURIComponent(query)}&retmode=json&retmax=3&email=${encodeURIComponent(email)}&tool=${encodeURIComponent(tool)}${apiKey ? '&api_key=' + encodeURIComponent(apiKey) : ''}`;
    const searchRes = await fetch(searchUrl);
    const searchData = await searchRes.json();
    const ids = searchData.esearchresult?.idlist || [];
    if (!ids.length) return [];

    // 2. esummary to get details
    const summaryUrl = `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=${ids.join(',')}&retmode=json&email=${encodeURIComponent(email)}&tool=${encodeURIComponent(tool)}${apiKey ? '&api_key=' + encodeURIComponent(apiKey) : ''}`;
    const summaryRes = await fetch(summaryUrl);
    const summaryData = await summaryRes.json();
    
    // We could potentially use efetch for abstracts but esummary doesn't always have full abstracts.
    // Full abstract is available via efetch. Wait, let's use efetch if possible or just use summary titles.
    const result = ids.map((id: string) => {
      const item = summaryData.result?.[id];
      return {
        id,
        title: item?.title || '',
        url: `https://pubmed.ncbi.nlm.nih.gov/${id}/`,
        pubdate: item?.pubdate || '',
        source: item?.source || '',
      };
    });
    
    // Attempt efetch for abstract
    const fetchUrl = `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=pubmed&id=${ids.join(',')}&retmode=text&rettype=abstract&email=${encodeURIComponent(email)}&tool=${encodeURIComponent(tool)}${apiKey ? '&api_key=' + encodeURIComponent(apiKey) : ''}`;
    const fetchRes = await fetch(fetchUrl);
    const fetchText = await fetchRes.text();
    // Efetch text contains plain text abstracts sequentially. We just provide the raw text as part of the context.
    return { summaries: result, abstracts: fetchText };
  } catch (e) {
    console.error("PubMed error:", e);
    return [];
  }
}
