export interface User {
  id: number;
  name: string;
  phone: string;
  email: string;
  password: string;
  role: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Employee {
  id: number;
  position: string;
  name: string;
  registrationNumber: string;
  password: string;
  role: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Order {
  id: number;
  userId: number;
  originZipCode: string;
  destinationZipCode: string;
  weight: number;
  freightType: string;
  distance: number;
  price: number;
  paymentMethod: string;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface TimeClock {
  id: number;
  employeeId: number;
  type: string;
  timestamp: Date;
}
