export const mediaWidths = [320, 480, 640, 768, 960, 1200, 1440, 1920] as const;
export const publicId = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;

export function mediaPath(id: string) {
  return `/medien/${encodeURIComponent(id)}`;
}
