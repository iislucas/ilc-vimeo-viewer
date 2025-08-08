import { Component, computed, effect, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { environment } from '../environments/environment';
import { VideoShowcaseComponent } from './video-showcase/video-showcase.component';

@Component({
  selector: 'app-root',
  imports: [VideoShowcaseComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent {
  title = 'toy-app';

  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private queryParams = toSignal(this.route.queryParams);
  readonly showCaseId = signal(environment.defaultShowcaseId);

  constructor() {
    effect(() => {
      const params = this.queryParams();
      if (!params) {
        return;
      } else {
        console.log('params', params);
        this.showCaseId.set(
          params['showCaseId'] || environment.defaultShowcaseId
        );
      }
    });
  }

  onShowcaseIdChange(id: string): void {
    if (this.showCaseId() !== id) {
      this.router.navigate([], {
        queryParams: { showCaseId: id },
        queryParamsHandling: 'merge',
      });
    }
  }
}
