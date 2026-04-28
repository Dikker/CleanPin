export interface TrashPost {
  id: string;
  lat: number;
  lng: number;
  description: string;
  imageUrl?: string;
  createdAt: string;
  userName: string;
}

export interface NewsItem {
  id: string;
  title: string;
  summary: string;
  date: string;
  source: string;
}
