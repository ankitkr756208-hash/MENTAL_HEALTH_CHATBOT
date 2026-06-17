import Sentiment from "sentiment";

const sentiment = new Sentiment();

export function analyzeSentiment(text) {
  const result = sentiment.analyze(text || "");
  const score = result.comparative || 0;

  let label = "neutral";
  if (score > 0.25) label = "positive";
  if (score < -0.25) label = "negative";

  return { score, label };
}
