type Embed = { title: string; url: string; frame: string | null };
type FrameBuilder = (
  id: string,
  type: string,
  url: URL,
) => string | null | undefined;

const providers: Record<string, { host: string; build: FrameBuilder }> = {
  youtube: {
    host: 'www.youtube.com',
    build: (id, type, url) => {
      if (
        type === 'video' &&
        /^[\w-]{11}$/.test(id) &&
        url.pathname === '/watch' &&
        url.search === `?v=${id}`
      )
        return `https://www.youtube-nocookie.com/embed/${id}`;
      if (
        type === 'playlist' &&
        /^[\w-]{10,100}$/.test(id) &&
        url.pathname === '/playlist' &&
        url.search === `?list=${id}`
      )
        return `https://www.youtube-nocookie.com/embed/videoseries?list=${id}`;
    },
  },
  vimeo: {
    host: 'vimeo.com',
    build: (id, type, url) =>
      type === 'video' && /^\d{1,12}$/.test(id) && url.pathname === `/${id}`
        ? `https://player.vimeo.com/video/${id}?dnt=1`
        : undefined,
  },
  figma: {
    host: 'www.figma.com',
    build: (id, type, url) =>
      /^(file|design|proto)$/.test(type) &&
      /^[\w-]{6,100}$/.test(id) &&
      url.pathname === `/${type}/${id}`
        ? `https://embed.figma.com/${type}/${id}?embed-host=wbk-mgzn`
        : undefined,
  },
  codepen: {
    host: 'codepen.io',
    build: (id, type, url) => {
      const match = id.match(/^([\w-]{1,50})\/([a-zA-Z0-9]{1,20})$/);
      if (
        type === 'pen' &&
        match &&
        url.pathname === `/${match[1]}/pen/${match[2]}`
      )
        return `https://codepen.io/${match[1]}/embed/${match[2]}?default-tab=result`;
    },
  },
  soundcloud: {
    host: 'soundcloud.com',
    build: (id, type, url) =>
      /^[\w-]{1,100}\/(?:sets\/)?[\w-]{1,150}$/.test(id) &&
      type === (id.includes('/sets/') ? 'playlist' : 'track') &&
      url.pathname === `/${id}`
        ? `https://w.soundcloud.com/player/?url=${encodeURIComponent(url.origin + url.pathname)}&auto_play=false`
        : undefined,
  },
  tiktok: {
    host: 'www.tiktok.com',
    build: (id, type, url) =>
      type === 'video' &&
      /^\d{10,25}$/.test(id) &&
      new RegExp(`^/@[A-Za-z0-9._]{1,50}/video/${id}$`).test(url.pathname)
        ? `https://www.tiktok.com/player/v1/${id}?autoplay=0`
        : undefined,
  },
  spotify: {
    host: 'open.spotify.com',
    build: (id, type, url) =>
      /^(track|album|playlist|episode|show)$/.test(type) &&
      /^[a-zA-Z0-9]{22}$/.test(id) &&
      url.pathname === `/${type}/${id}`
        ? null
        : undefined,
  },
  instagram: {
    host: 'www.instagram.com',
    build: (id, type, url) =>
      /^(p|reel)$/.test(type) &&
      /^[\w-]{1,100}$/.test(id) &&
      url.pathname === `/${type}/${id}/`
        ? null
        : undefined,
  },
  twitch: {
    host: 'www.twitch.tv',
    build: (id, type, url) => {
      if (
        type === 'video' &&
        /^\d{1,20}$/.test(id) &&
        url.pathname === `/videos/${id}`
      )
        return null;
      if (
        type === 'clip' &&
        /^[\w-]{1,100}$/.test(id) &&
        url.pathname === `/clip/${id}`
      )
        return null;
      if (
        type === 'channel' &&
        /^[\w-]{1,25}$/.test(id) &&
        url.pathname === `/${id}`
      )
        return null;
    },
  },
};

export function getEmbed(
  attrs: Record<string, unknown> | undefined,
): Embed | null {
  const { version, provider, contentType, contentId, canonicalUrl, title } =
    attrs ?? {};
  if (
    version !== 1 ||
    typeof provider !== 'string' ||
    !Object.hasOwn(providers, provider) ||
    typeof contentType !== 'string' ||
    typeof contentId !== 'string' ||
    typeof canonicalUrl !== 'string' ||
    typeof title !== 'string' ||
    canonicalUrl.length > 2048
  )
    return null;
  const url = URL.canParse(canonicalUrl) ? new URL(canonicalUrl) : null;
  const adapter = providers[provider];
  if (
    !url ||
    url.protocol !== 'https:' ||
    url.hostname !== adapter.host ||
    url.username ||
    url.password ||
    url.port ||
    url.hash
  )
    return null;
  if (provider !== 'youtube' && url.search) return null;
  const frame = adapter.build(contentId, contentType, url);
  return frame === undefined
    ? null
    : { title: title.slice(0, 200) || 'Externer Inhalt', url: url.href, frame };
}
