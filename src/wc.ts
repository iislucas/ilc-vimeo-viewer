import { createApplication } from '@angular/platform-browser';
import { createCustomElement } from '@angular/elements';
import { VideoShowcaseComponent } from './app/video-showcase/video-showcase.component';
import { appConfig } from './app/wc.config';

(async () => {
  const app = await createApplication(appConfig);
  const videoShowcaseElement = createCustomElement(VideoShowcaseComponent, {
    injector: app.injector,
  });
  customElements.define('video-showcase-component', videoShowcaseElement);
})();
