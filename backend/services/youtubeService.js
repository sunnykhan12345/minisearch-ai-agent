/**
 * Searches YouTube videos via YouTube Data API v3 using YOUTUBE_API_KEY.
 */
export async function searchYouTubeVideos({ query, maxResults = 4 }) {
  const apiKey = process.env.YOUTUBE_API_KEY?.trim();
  if (!apiKey) {
    return {
      available: false,
      videos: [],
      reason: 'YouTube video results are not enabled yet.',
    };
  }

  try {
    const url = new URL('https://www.googleapis.com/youtube/v3/search');
    url.searchParams.set('part', 'snippet');
    url.searchParams.set('type', 'video');
    url.searchParams.set('maxResults', String(maxResults));
    url.searchParams.set('q', query);
    url.searchParams.set('key', apiKey);

    const response = await fetch(url);
    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      return {
        available: false,
        videos: [],
        reason: data.error?.message || `YouTube API error (${response.status}).`,
      };
    }

    const videos = (data.items || [])
      .filter((item) => item.id?.videoId)
      .map((item) => ({
        id: item.id.videoId,
        title: item.snippet?.title || 'YouTube Video',
        channelTitle: item.snippet?.channelTitle || '',
        publishedAt: item.snippet?.publishedAt || null,
        thumbnail:
          item.snippet?.thumbnails?.medium?.url ||
          item.snippet?.thumbnails?.default?.url ||
          null,
        url: `https://www.youtube.com/watch?v=${item.id.videoId}`,
      }));

    return {
      available: true,
      videos,
      reason: null,
    };
  } catch (err) {
    return {
      available: false,
      videos: [],
      reason: `YouTube request failed: ${err.message}`,
    };
  }
}
