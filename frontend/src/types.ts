export type Role = 'admin' | 'warehouse' | 'picker' | 'viewer';
export interface Product { id: string; sku: string; barcode: string; name: string; category: string; unitCost: number; unitPrice: number; reorderPoint: number; reorderQty: number; active: boolean; }
export interface StockRow { id: string; productId: string; sku: string; productName: string; locationCode: string; lot: string; expiry: string | null; onHand: number; reserved: number; available: number; }
export interface OrderLine { productId: string; sku: string; qty: number; unitPrice: number; allocations: Allocation[]; }
export interface Allocation { stockId: string; locationId: string; lot: string; expiry: string | null; qty: number; pickedQty: number; }
export type OrderStatus = 'draft' | 'allocated' | 'picking' | 'packed' | 'shipped' | 'cancelled';
export interface Order { id: string; customerName: string; status: OrderStatus; lines: OrderLine[]; total: number; promisedShipBy: string | null; pickErrors: number; }
export interface Location { id: string; code: string; zone: string; capacity: number; usedUnits: number; freeUnits: number; utilisationPct: number; type: string; }
export interface Dashboard { products: number; locations: number; totalUnits: number; stockValueAud: number; lowStockCount: number; openOrders: number; }
