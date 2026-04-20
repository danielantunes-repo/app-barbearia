import { TransactionStatus, PaymentMethod } from './enums';

export interface TransactionResponse {
  id: string;
  code: string;
  status: TransactionStatus;
  subtotal: number;
  discount: number;
  tip: number;
  total: number;
  commissionAmount: number;
  paidAt: string | null;
  notes: string | null;
  clientId: string | null;
  clientName: string | null;
  barberId: string | null;
  barberName: string | null;
  appointmentId: string | null;
  items: TransactionItemResponse[];
  payments: PaymentResponse[];
  createdAt: string;
}

export interface TransactionItemResponse {
  id: string;
  serviceId: string | null;
  description: string;
  unitPrice: number;
  quantity: number;
  total: number;
}

export interface PaymentResponse {
  id: string;
  method: PaymentMethod;
  amount: number;
  pixQrCode: string | null;
  cardLast4: string | null;
  receivedAt: string;
}

export interface OpenTransactionRequest {
  appointmentId?: string;
  clientId?: string;
  barberId?: string;
  items?: CreateTransactionItemRequest[];
}

export interface CreateTransactionItemRequest {
  serviceId?: string;
  description: string;
  unitPrice: number;
  quantity?: number;
}

export interface AddItemRequest {
  serviceId?: string;
  description: string;
  unitPrice: number;
  quantity?: number;
}

export interface RegisterPaymentRequest {
  method: PaymentMethod;
  amount: number;
  pixTxid?: string;
  cardLast4?: string;
}

export interface UpdateTransactionRequest {
  discount?: number;
  tip?: number;
  notes?: string;
}
