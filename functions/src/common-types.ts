export type GetVimeoShowcaseRequest = { showcaseId: string };

export type VimeoVideoItem = {
  uri: string;
  name: string;
  description: string | null;
  link: string;
  duration: number;
  pictures: {
    base_link: string;
    sizes: {
      width: number;
      height: number;
      link: string;
      link_with_play_button: string;
    }[];
  };
  created_time: string;
};

export type VimeoShowcaseResponse = {
  items: VimeoVideoItem[];
};
