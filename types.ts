
export interface Product {
  id: string;
  brand: string;
  name: string;
  price: number;
  image: string;
  size: string;
  quantity: number;
  type: 'RENT' | 'BUY';
}

export interface CartState {
  rentItems: Product[];
  buyItems: Product[];
}
