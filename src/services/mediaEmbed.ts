export type EmbedKind = 'iframe' | 'video' | 'audio' | 'external';

export interface ParsedMediaEmbed {
  kind: EmbedKind;
  embedUrl: string;
  originalUrl: string;
  providerLabel: string;
  hint?: string;
}

export const MEDIA_PRESETS: Array<{ label: string; url: string; icon: 'music' | 'film' | 'headphones' }> = [
  {
    label: 'Lo-fi học tập (YouTube)',
    url: 'https://www.youtube.com/watch?v=jfKfPfyJRdk',
    icon: 'headphones',
  },
  {
    label: 'TED-Ed (Tiếng Anh)',
    url: 'https://www.youtube.com/watch?v=H14bBuluwB8',
    icon: 'film',
  },
  {
    label: 'Spotify Chill',
    url: 'https://open.spotify.com/playlist/37i9dQZF1DX8Uebhn9wzrS',
    icon: 'music',
  },
];

/**
 * Converts a pasted video/music link into an embeddable player URL
 * so everyone stays inside the same study room without switching tabs.
 */
export function parseMediaEmbed(rawUrl: string): ParsedMediaEmbed | null {
  const input = rawUrl.trim();
  if (!input) return null;

  const normalized = /^https?:\/\//i.test(input) ? input : `https://${input}`;
  let url: URL;
  try {
    url = new URL(normalized);
  } catch {
    return null;
  }

  const host = url.hostname.replace(/^www\./i, '').toLowerCase();
  const path = url.pathname;

  // YouTube (watch, shorts, live, embed, youtu.be)
  if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
    const v = url.searchParams.get('v');
    const shortMatch = path.match(/^\/(?:shorts|live|embed)\/([a-zA-Z0-9_-]{6,})/);
    const videoId = v || shortMatch?.[1];
    if (videoId) {
      return {
        kind: 'iframe',
        embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}?rel=0`,
        originalUrl: normalized,
        providerLabel: 'YouTube',
      };
    }
    const listId = url.searchParams.get('list');
    if (listId) {
      return {
        kind: 'iframe',
        embedUrl: `https://www.youtube-nocookie.com/embed/videoseries?list=${encodeURIComponent(listId)}`,
        originalUrl: normalized,
        providerLabel: 'YouTube Playlist',
      };
    }
  }
  if (host === 'youtu.be') {
    const videoId = path.replace('/', '').split('/')[0];
    if (videoId) {
      return {
        kind: 'iframe',
        embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}?rel=0`,
        originalUrl: normalized,
        providerLabel: 'YouTube',
      };
    }
  }

  // Vimeo
  if (host === 'vimeo.com') {
    const id = path.match(/\/(\d+)/)?.[1];
    if (id) {
      return {
        kind: 'iframe',
        embedUrl: `https://player.vimeo.com/video/${id}`,
        originalUrl: normalized,
        providerLabel: 'Vimeo',
      };
    }
  }

  // Spotify (track, album, playlist, episode, show)
  if (host === 'open.spotify.com') {
    const match = path.match(/\/(track|album|playlist|episode|show)\/([a-zA-Z0-9]+)/);
    if (match) {
      return {
        kind: 'iframe',
        embedUrl: `https://open.spotify.com/embed/${match[1]}/${match[2]}?utm_source=generator`,
        originalUrl: normalized,
        providerLabel: 'Spotify',
      };
    }
  }

  // SoundCloud
  if (host === 'soundcloud.com' || host === 'm.soundcloud.com') {
    return {
      kind: 'iframe',
      embedUrl: `https://w.soundcloud.com/player/?url=${encodeURIComponent(normalized)}&auto_play=false&visual=true`,
      originalUrl: normalized,
      providerLabel: 'SoundCloud',
    };
  }

  // Dailymotion
  if (host === 'dailymotion.com' || host === 'dai.ly') {
    const id = host === 'dai.ly' ? path.replace('/', '') : path.match(/\/video\/([a-zA-Z0-9]+)/)?.[1];
    if (id) {
      return {
        kind: 'iframe',
        embedUrl: `https://www.dailymotion.com/embed/video/${id}`,
        originalUrl: normalized,
        providerLabel: 'Dailymotion',
      };
    }
  }

  // Direct video/audio file links
  if (/\.(mp4|webm|mov)(\?.*)?$/i.test(path)) {
    return {
      kind: 'video',
      embedUrl: normalized,
      originalUrl: normalized,
      providerLabel: 'Video trực tiếp',
    };
  }
  if (/\.(mp3|wav|m4a|ogg)(\?.*)?$/i.test(path)) {
    return {
      kind: 'audio',
      embedUrl: normalized,
      originalUrl: normalized,
      providerLabel: 'Audio trực tiếp',
    };
  }

  return {
    kind: 'external',
    embedUrl: normalized,
    originalUrl: normalized,
    providerLabel: host,
    hint: 'Trang này có thể chặn nhúng trực tiếp (như Netflix/TikTok). Hãy bấm mở ngoài hoặc dùng link YouTube / Spotify / SoundCloud.',
  };
}
