export type ProductStatus = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED'
export type OrderStatus =
  | 'NEW'
  | 'CONFIRMED'
  | 'IN_PRODUCTION'
  | 'SHIPPED'
  | 'COMPLETED'
  | 'CANCELLED'

export interface AuthUser {
  id: string
  email: string
  name: string | null
  role: string
}

export interface AuthResponse {
  accessToken: string
  refreshToken: string
  user: AuthUser
}

export interface Category {
  id: string
  slug: string
  title: string
  description?: string | null
  imageUrl?: string | null
  parentId?: string | null
  sortOrder?: number
  children?: Category[]
  _count?: { products?: number }
}

export interface ProductImage {
  id?: string
  url: string
  alt?: string | null
  sortOrder?: number
}

export interface Product {
  id: string
  slug: string
  sku: string
  title: string
  description: string
  price: number
  salePrice?: number | null
  stock: number
  status: ProductStatus
  isNew?: boolean
  isSale?: boolean
  widthMm?: number | null
  heightMm?: number | null
  depthMm?: number | null
  leadTimeDays?: number | null
  brand?: string | null
  collection?: string | null
  room?: string | null
  style?: string | null
  material?: string | null
  color?: string | null
  furnitureType?: string | null
  features?: string[]
  tags?: string[]
  categoryId: string
  category?: Pick<Category, 'id' | 'slug' | 'title'>
  images?: ProductImage[]
  createdAt?: string
  updatedAt?: string
}

export interface ProductForm {
  slug: string
  sku: string
  title: string
  description: string
  price: number | string
  salePrice: number | string | null
  stock: number | string
  status: ProductStatus
  isNew: boolean
  isSale: boolean
  widthMm: number | string | null
  heightMm: number | string | null
  depthMm: number | string | null
  leadTimeDays: number | string | null
  brand: string | null
  collection: string | null
  room: string | null
  style: string | null
  material: string | null
  color: string | null
  furnitureType: string | null
  categoryId: string
  imageUrl: string
}

export interface OrderItem {
  id: string
  title: string
  quantity: number
  unitPrice: number
  isCustom?: boolean
  summary?: string | null
}

export interface Order {
  id: string
  number: string
  status: OrderStatus
  customerName: string
  customerEmail: string
  customerPhone: string
  shippingAddress?: string | null
  comment?: string | null
  subtotal: number
  total: number
  items?: OrderItem[]
  createdAt: string
  updatedAt?: string
}

export interface ContactMessage {
  id: string
  name: string
  email: string
  phone?: string | null
  message: string
  isRead: boolean
  createdAt: string
}

export interface ConstructorOption {
  id: string
  typeId?: string
  groupKey: string
  groupTitle: string
  key: string
  title: string
  priceDelta: number
  swatch?: string | null
  sortOrder: number
  isDefault?: boolean
}

export interface ConstructorType {
  id: string
  slug: string
  title: string
  description?: string | null
  basePrice: number
  pricePerM2: number
  minWidthMm: number
  maxWidthMm: number
  minHeightMm: number
  maxHeightMm: number
  minDepthMm: number
  maxDepthMm: number
  previewHue?: string
  sortOrder: number
  options: ConstructorOption[]
}

export interface Paginated<T> {
  items: T[]
  page: number
  limit: number
  total: number
  totalPages: number
}
