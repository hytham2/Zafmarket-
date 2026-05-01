export type UserRole = 'customer' | 'vendor' | 'rider' | 'admin';

export interface UserProfile {
  uid: string;
  fullName: string;
  email: string;
  phone: string;
  role: UserRole;
  status: 'active' | 'banned';
  createdAt: any;
  updatedAt: any;
  vendorId?: string;
  riderId?: string;
  adminPinChanged?: boolean;
}

export interface VendorProfile {
  id: string;
  shopName: string;
  ownerName: string;
  email: string;
  phone: string;
  businessLicenseUrl?: string;
  logoUrl?: string;
  bannerUrl?: string;
  description?: string;
  hours?: string;
  location?: {
    lat: number;
    lng: number;
    address: string;
  };
  rating: number;
  walletBalance: number;
  approved: boolean;
  category?: string;
}

export interface MenuItem {
  id: string;
  vendorId: string;
  name: string;
  price: number;
  description: string;
  photoUrl: string;
  outOfStock: boolean;
  category: string;
}

export interface Order {
  id: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  vendorId: string;
  vendorName: string;
  riderId?: string;
  riderName?: string;
  status: 'pending' | 'accepted' | 'ready' | 'picked_up' | 'on_the_way' | 'delivered' | 'cancelled';
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  commission: number;
  total: number;
  paymentMethod: 'MPESA' | 'TIGO' | 'AIRTEL' | 'COD';
  deliveryAddress: {
    lat: number;
    lng: number;
    address: string;
  };
  createdAt: any;
  updatedAt: any;
}

export interface CartItem extends MenuItem {
  quantity: number;
}
