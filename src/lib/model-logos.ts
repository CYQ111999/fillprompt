// Which maker's logo goes with a model name. Names are matched by prefix, so new versions
// ("GPT Image 3", "Seedance 3.0") get their logo without a change here.
const RULES: [RegExp, string][] = [
  [/^(chatgpt|gpt|o\d|openai|sora|dall)/i, 'openai'],
  [/^claude/i, 'claude'],
  [/^nano banana/i, 'nanobanana'],
  [/^(gemini|imagen|veo)/i, 'gemini'],
  [/^(seedream|seedance|doubao)/i, 'bytedance'],
  [/^grok/i, 'grok'],
  [/^(minimax|hailuo)/i, 'hailuo'],
  [/^(wan|qwen)\b/i, 'alibaba'],
  [/^happyhorse/i, 'happyhorse'],
];

/** The logo key for a model, or '' when it has none (such as "Any model"). */
export const modelLogoKey = (model: string) => (RULES.find(([re]) => re.test(model || '')) || [])[1] || '';
