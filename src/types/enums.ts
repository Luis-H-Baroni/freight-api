export enum FreightType {
  Normal = 'Normal',
  Sedex = 'Sedex',
  Sedex10 = 'Sedex10',
}

export enum UserRole {
  USER = 'user',
  MANAGER = 'manager',
  DELIVERY = 'delivery',
}

export enum PaymentMethod {
  CREDIT_CARD = 'credit_card',
  DEBIT_CARD = 'debit_card',
  PIX = 'pix',
}

export enum TimeClockType {
  ENTRY = 'entry',
  EXIT = 'exit',
}

export enum OrderStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  PAID = 'paid',
  SHIPPED = 'shipped',
  DELIVERED = 'delivered',
  CANCELLED = 'cancelled',
}
