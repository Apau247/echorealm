const BLOCKED = new Set([
  'fuck','shit','damn','ass','bitch','bastard','crap','dick','piss','slut',
  'whore','cock','cunt','douche','fag','nigger','nigga','chink','spic','kike',
  'arse','bollocks','wanker','porn','sex','sux','wtf',
]);

export function filterProfanity(text) {
  let cleaned = text;
  for (const word of BLOCKED) {
    const re = new RegExp(`\\b${word}\\b`, 'gi');
    cleaned = cleaned.replace(re, '*'.repeat(word.length));
  }
  return cleaned;
}

export function isClean(text) {
  return text === filterProfanity(text);
}
