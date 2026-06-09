export interface OrderCreate {
  itemId: number;
}

export interface OrderPay {
  orderId: number;
}

export interface OrderReview {
  orderId: number;
  rating: number;
  review: string;
}

export interface OrderResponse {
  id: number;
  itemId: number;
  itemTitle: string;
  buyerId: number;
  buyerName: string;
  sellerId: number;
  sellerName: string;
  price: number;
  status: string;
  rating?: number;
  review?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface OrderListResponse {
  orders: OrderResponse[];
  total: number;
  page: number;
  pageSize: number;
}
