export interface ResourceCreate {
  title: string;
  description: string;
  type: string;
  url: string;
}

export interface ResourceUpdate {
  title?: string;
  description?: string;
  type?: string;
  url?: string;
  status?: string;
}

export interface ResourceResponse {
  id: number;
  title: string;
  description: string;
  type: string;
  url: string;
  status: string;
  downloadCount: number;
  userId: number;
  username: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ResourceListResponse {
  resources: ResourceResponse[];
  total: number;
  page: number;
  pageSize: number;
}
