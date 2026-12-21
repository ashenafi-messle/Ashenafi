export function formatSources(chunks = []) {
  const seen = new Set();
  return chunks.reduce((sources, chunk) => {
    const key = `${chunk.documentId || ""}:${chunk.id || ""}`;
    if (seen.has(key)) return sources;
    seen.add(key);
    sources.push({
      documentId: chunk.documentId,
      title: chunk.documentTitle,
      chunkId: chunk.id,
      category: chunk.categoryName || null,
      relevance: Number(Number(chunk.score || 0).toFixed(6)),
    });
    return sources;
  }, []);
}
