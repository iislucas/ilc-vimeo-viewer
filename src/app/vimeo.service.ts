import { Injectable } from '@angular/core';
import { getFunctions, HttpsCallable, httpsCallable } from 'firebase/functions';
import { initializeApp } from 'firebase/app';
import { getAnalytics } from 'firebase/analytics';
import { environment } from '../environments/environment';
import {
  GetVimeoShowcaseRequest,
  VimeoShowcaseResponse,
  VimeoVideoItem,
} from '../../functions/src/common-types';

@Injectable({
  providedIn: 'root',
})
export class VimeoService {
  getVimeoShowcaseVideos: HttpsCallable<
    GetVimeoShowcaseRequest,
    VimeoShowcaseResponse
  >;

  constructor() {
    const app = initializeApp(environment.firebase);
    getAnalytics(app);
    const functions = getFunctions(app);

    this.getVimeoShowcaseVideos = httpsCallable<
      GetVimeoShowcaseRequest,
      VimeoShowcaseResponse
    >(functions, 'getVimeoShowcaseVideosFn');
  }

  async getShowcaseVideos(showcaseId: string): Promise<VimeoVideoItem[]> {
    console.log('getShowcaseVideos about to get videos...', showcaseId);
    const result = await this.getVimeoShowcaseVideos({ showcaseId });
    console.log('getShowcaseVideos result', result);
    const response = result.data as VimeoShowcaseResponse | undefined;

    if (!response || !response.items) {
      return [];
    }

    return response.items;
  }
}
