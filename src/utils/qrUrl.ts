export function getLessonQrUrl(cardId: string): string {
  const origin =
    typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin
      : 'https://rose-learning.netlify.app';
  return `${origin}/lesson/${encodeURIComponent(cardId)}`;
}
