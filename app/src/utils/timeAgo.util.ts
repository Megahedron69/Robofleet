export function timeAgo(timestamp: number) {
  const diff = Math.floor((Date.now() - timestamp) / 1000);
  if (diff < 60) return `${diff} sec ago`;
  const min = Math.floor(diff / 60);
  return `${min} min ago`;
}
