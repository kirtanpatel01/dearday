const VIDEO_EXTENSIONS = ['.mp4', '.webm', '.mov', '.m4v', '.ogv', '.ogg']

export function isVideoUrl(url: string): boolean {
  const decoded = decodeURIComponent(url).toLowerCase()
  const clean = decoded.split('?')[0] ?? decoded
  // Handle /api/media?key=entries/uuid.mp4 as well as direct paths
  const target = decoded.includes('key=') ? decoded : clean
  return VIDEO_EXTENSIONS.some((ext) => target.endsWith(ext))
}
