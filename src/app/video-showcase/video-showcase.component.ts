import { Component, Input, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { VimeoService } from '../vimeo.service';
import { VimeoVideoItem } from '../../../functions/src/common-types';
import { environment } from '../../environments/environment';

@Component({
  selector: 'app-video-showcase',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './video-showcase.component.html',
  styleUrls: ['./video-showcase.component.scss'],
})
export class VideoShowcaseComponent implements OnInit {
  @Input() showcaseId = environment.defaultShowcaseId;

  videos: VimeoVideoItem[] = [];
  filteredVideos: VimeoVideoItem[] = [];
  selectedVideo: VimeoVideoItem | null = null;
  searchTerm = '';

  private vimeoService = inject(VimeoService);
  private sanitizer = inject(DomSanitizer);

  ngOnInit(): void {
    if (this.showcaseId) {
      this.vimeoService.getShowcaseVideos(this.showcaseId).then((videos) => {
        this.videos = videos.sort(
          (a, b) =>
            new Date(b.created_time).getTime() -
            new Date(a.created_time).getTime()
        );
        this.filteredVideos = this.videos;
      });
    }
  }

  filterVideos(): void {
    const lowerCaseSearchTerm = this.searchTerm.toLowerCase();
    this.filteredVideos = this.videos.filter(
      (video) =>
        video.name.toLowerCase().includes(lowerCaseSearchTerm) ||
        video.created_time.toLowerCase().includes(lowerCaseSearchTerm)
    );
  }

  selectVideo(video: VimeoVideoItem): void {
    this.selectedVideo = video;
  }

  closePlayer(): void {
    this.selectedVideo = null;
  }

  getSafeVideoUrl(video: VimeoVideoItem): SafeResourceUrl {
    const videoId = video.uri.split('/').pop();
    const url = `https://player.vimeo.com/video/${videoId}`;
    return this.sanitizer.bypassSecurityTrustResourceUrl(url);
  }
}
