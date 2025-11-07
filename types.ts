
export interface Book {
  id: string;
  title: string;
  author: string;
  cover: string;
  category: string;
  available: boolean;
}

export interface Category {
  id: string;
  name: string;
  count: number;
}
