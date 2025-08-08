/**
 * Import function triggers from their respective submodules:
 *
 * import {onCall} from "firebase-functions/v2/https";
 * import {onDocumentWritten} from "firebase-functions/v2/firestore";
 *
 * See a full list of supported triggers at https://firebase.google.com/docs/functions
 */

import { onCall } from 'firebase-functions/v2/https';
import { environment } from './environment/environment';
import {
  getVimeoShowcaseVideosFn,
  vimeoAccessToken,
} from './get-vimeo-showcase';
const allowedOrigins = environment.domains;
if (process.env.GCLOUD_PROJECT) {
  allowedOrigins.push(`https://${process.env.GCLOUD_PROJECT}.web.app`);
}

export const getVimeoShowcaseVideos = onCall(
  { secrets: [vimeoAccessToken], cors: allowedOrigins },
  getVimeoShowcaseVideosFn
);
