import { HttpsError, CallableRequest } from 'firebase-functions/v2/https';
import * as logger from 'firebase-functions/logger';
import axios from 'axios';
import { defineSecret } from 'firebase-functions/params';
import {
  GetVimeoShowcaseRequest,
  VimeoShowcaseResponse,
  VimeoVideoItem,
} from './common-types';
export const vimeoAccessToken = defineSecret('VIMEO_API_PAC_TOKEN');

type VimeoPaginatedResponse = {
  data: VimeoVideoItem[];
  paging: {
    next: string | null;
  };
};

const VIMEO_API_BASE_URL = 'https://api.vimeo.com';

/**
 * Constructs a full Vimeo API URL from a given path.
 * The path from the Vimeo API already includes query parameters.
 * @param path - The API path, e.g., /showcases/12345/videos or /showcases/12345/videos?page=2
 * @returns The full URL for the Vimeo API.
 */
function buildVimeoUrl(path: string): string {
  return `${VIMEO_API_BASE_URL}${path}`;
}

/**
 * Fetches all videos from a Vimeo showcase.
 * This is a callable function that can be invoked from a client app.
 *
 * @param {{showcaseId: string}} data - The data passed to the function.
 * @param {string} data.showcaseId - The ID of the Vimeo Showcase to fetch videos from.
 * @returns {Promise<VimeoShowcaseResponse>} A promise that resolves with the showcase videos from the Vimeo API.
 * @throws {HttpsError} Throws an error if:
 *  - The access token is not configured ('failed-precondition').
 *  - The showcaseId is missing or invalid ('invalid-argument').
 *  - There's an error fetching data from the Vimeo API ('internal' or 'unknown').
 */
export async function getVimeoShowcaseVideosFn(
  request: CallableRequest<GetVimeoShowcaseRequest>
): Promise<VimeoShowcaseResponse> {
  logger.info('getVimeoShowcaseVideosFn called with data:', request.data);

  if (!vimeoAccessToken.value()) {
    logger.error('Vimeo access token is not configured.');
    throw new HttpsError(
      'failed-precondition',
      'The function is not configured correctly. Please contact the administrator.'
    );
  }

  const { showcaseId } = request.data;
  if (typeof showcaseId !== 'string' || !showcaseId) {
    logger.warn('Missing or invalid showcaseId parameter.', {
      data: request.data,
    });
    throw new HttpsError(
      'invalid-argument',
      'The function must be called with a "showcaseId" argument.'
    );
  }

  let allVideos: VimeoVideoItem[] = [];
  let url: string | null = buildVimeoUrl(
    `/showcases/${showcaseId}/videos?per_page=100`
  );
  const headers = {
    Authorization: `Bearer ${vimeoAccessToken.value()}`,
  };

  try {
    while (url) {
      logger.info('Calling Vimeo API.', { url });
      const vimeoResponse = (await axios.get(url, {
        headers,
      })) as axios.AxiosResponse<VimeoPaginatedResponse>;
      allVideos = allVideos.concat(vimeoResponse.data.data);
      const nextPath = vimeoResponse.data.paging.next;
      url = nextPath ? buildVimeoUrl(nextPath) : null;
    }

    logger.info('Successfully fetched all showcase videos.');
    return { items: allVideos };
  } catch (error) {
    let errorMessage = 'An unexpected error occurred.';
    let errorCode: any = 'unknown';

    if (axios.isAxiosError(error)) {
      logger.error('Axios error fetching showcase videos from Vimeo:', {
        message: error.message,
        status: error.response?.status,
        data: error.response?.data,
      });
      errorMessage = 'Failed to fetch showcase videos from Vimeo.';
      errorCode = 'internal';
    } else {
      logger.error('Unknown error fetching showcase videos:', error);
    }

    throw new HttpsError(errorCode, errorMessage);
  }
}
