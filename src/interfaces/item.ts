export interface ItemCreate {
  title: string;
  description: string;
  price: number;
  condition: string;
  categoryId: number;
}

export interface ItemUpdate {
  title?: string;
  description?: string;
  price?: number;
  condition?: string;
  categoryId?: number;
  status?: string;
}

export interface ItemSearch {
  keyword?: string;
  minPrice?: number;
  maxPrice?: number;
  categoryId?: number;
  condition?: string;
  status?: string;
  page?: number;
  pageSize?: number;
}

export interface ItemResponse {
  id: number;
  title: string;
  description: string;
  price: number;
  condition: string;
  status: string;
  userId: number;
  categoryId: number;
  categoryName: string;
  username: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ItemListResponse {
  items: ItemResponse[];
  total: number;
  page: number;
  pageSize: number;
}
