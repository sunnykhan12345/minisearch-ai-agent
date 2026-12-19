import { searchYouTubeVideos } from '../services/youtubeService.js';

/**
 * Video Agent: retrieves relevant YouTube videos via YouTube Data API.
 */
export async function runVideoAgent({ query }) {
  const response = await searchYouTubeVideos({ query });
  return {
    videos: response.videos,
    warning: response.available ? null : response.reason,
  };
}
