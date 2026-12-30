const VECTOR_SIZE = 96;

export const createEmbedding = (text = "") => {
  const vector = Array(VECTOR_SIZE).fill(0);
  const tokens = String(text).toLowerCase().match(/[\p{L}\p{N}_$.-]+/gu) || [];
  for (const token of tokens) {
    let hash = 2166136261;
    for (let index = 0; index < token.length; index += 1) {
      hash ^= token.charCodeAt(index);
      hash = Math.imul(hash, 16777619);
    }
    vector[(hash >>> 0) % VECTOR_SIZE] += 1;
  }
  const magnitude = Math.sqrt(vector.reduce((sum, value) => sum + value * value, 0));
  return magnitude ? vector.map((value) => value / magnitude) : vector;
};

export const cosineSimilarity = (left = [], right = []) => {
  const length = Math.min(left.length, right.length);
  let score = 0;
  for (let index = 0; index < length; index += 1) score += left[index] * right[index];
  return score;
};
