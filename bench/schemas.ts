/**
 * Shared document schemas used by the benchmark cases.
 *
 * They are deliberately modelled after real-world collections (optional and
 * nullable fields, unions, nested arrays of objects, ...) because those are the
 * shapes that stress gnoom's type machinery the most.
 */
import { ObjectId } from 'mongodb';

// ---------------------------------------------------------------------------
// Tiny schema: used as the baseline and for micro benchmarks
// ---------------------------------------------------------------------------

export interface Small {
  _id: ObjectId;
  name: string;
  count: number;
  active: boolean;
  createdAt: Date;
}

// ---------------------------------------------------------------------------
// E-commerce domain
// ---------------------------------------------------------------------------

export interface GeoPoint {
  type: 'Point';
  coordinates: [number, number];
}

export interface Address {
  street: string;
  city: string;
  zip: string;
  country: string;
  geo?: GeoPoint | null;
}

export interface OrderItem {
  productId: ObjectId;
  sku: string;
  name: string;
  quantity: number;
  unitPrice: number;
  discount?: number | null;
  attributes: {
    color?: string;
    size?: 'S' | 'M' | 'L' | 'XL';
    tags: string[];
  };
}

export interface Order {
  _id: ObjectId;
  orderNumber: string;
  customerId: ObjectId;
  status: 'pending' | 'paid' | 'shipped' | 'delivered' | 'cancelled';
  channel: 'web' | 'app' | 'store';
  items: OrderItem[];
  shipping: {
    address: Address;
    method: 'standard' | 'express';
    cost: number;
    trackingNumber?: string | null;
  };
  payment: {
    method: 'card' | 'paypal' | 'invoice';
    amount: number;
    currency: string;
    paidAt?: Date | null;
  };
  couponCode?: string | null;
  tags: string[];
  notes?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface Customer {
  _id: ObjectId;
  name: string;
  email: string;
  tier: 'bronze' | 'silver' | 'gold' | 'platinum';
  addresses: (Address & { label: string; isDefault: boolean })[];
  preferences: {
    newsletter: boolean;
    language: string;
    categories: string[];
  };
  stats: {
    orderCount: number;
    lifetimeValue: number;
    lastOrderAt?: Date | null;
  };
  referredBy?: ObjectId | null;
  createdAt: Date;
}

export interface Product {
  _id: ObjectId;
  sku: string;
  name: string;
  description: string;
  price: number;
  category: string;
  categories: string[];
  stock: { warehouse: string; quantity: number; reserved: number }[];
  ratings: { average: number; count: number };
  dimensions: { width: number; height: number; depth: number; weight: number };
  discontinued: boolean;
  createdAt: Date;
}

export interface Review {
  _id: ObjectId;
  productId: ObjectId;
  customerId: ObjectId;
  rating: 1 | 2 | 3 | 4 | 5;
  title: string;
  body: string;
  helpfulVotes: number;
  createdAt: Date;
}

export interface Employee {
  _id: ObjectId;
  name: string;
  title: string;
  managerId?: ObjectId | null;
  department: string;
  salary: number;
}

// ---------------------------------------------------------------------------
// Analytics / time series
// ---------------------------------------------------------------------------

export interface Measurement {
  _id: ObjectId;
  sensorId: string;
  timestamp: Date;
  temperature?: number | null;
  humidity?: number | null;
  battery: number;
  location: { site: string; floor: number; room: string };
}

export interface PageView {
  _id: ObjectId;
  sessionId: string;
  userId?: ObjectId | null;
  url: string;
  referrer?: string | null;
  durationMs: number;
  device: {
    type: 'desktop' | 'mobile' | 'tablet';
    os: string;
    browser: string;
    screen: { width: number; height: number };
  };
  geo: { country: string; region?: string | null; city?: string | null };
  timestamp: Date;
}

// ---------------------------------------------------------------------------
// Stress schemas
// ---------------------------------------------------------------------------

/** Deeply nested object (6 levels) */
export interface Deep {
  _id: ObjectId;
  l1: {
    a: string;
    n: number;
    l2: {
      a: string;
      n: number;
      l3: {
        a: string;
        n: number;
        l4: {
          a: string;
          n: number;
          l5: {
            a: string;
            n: number;
            l6: { a: string; n: number; d: Date; flags: boolean[] };
          };
        };
      };
    };
  };
}

/** Nested arrays of objects (forum thread -> posts -> comments -> reactions) */
export interface Thread {
  _id: ObjectId;
  title: string;
  authorId: ObjectId;
  posts: {
    postId: ObjectId;
    authorId: ObjectId;
    body: string;
    score: number;
    comments: {
      commentId: ObjectId;
      authorId: ObjectId;
      body: string;
      reactions: { kind: 'like' | 'love' | 'angry'; userId: ObjectId }[];
      editedAt?: Date | null;
    }[];
  }[];
  tags: string[];
  createdAt: Date;
}

/** A wide but flat schema (60 fields) */
export interface Wide {
  _id: ObjectId;
  s01: string;
  s02: string;
  s03: string;
  s04: string;
  s05: string;
  s06: string;
  s07: string;
  s08: string;
  s09: string;
  s10: string;
  s11: string;
  s12: string;
  s13: string;
  s14: string;
  s15: string;
  n01: number;
  n02: number;
  n03: number;
  n04: number;
  n05: number;
  n06: number;
  n07: number;
  n08: number;
  n09: number;
  n10: number;
  n11: number;
  n12: number;
  n13: number;
  n14: number;
  n15: number;
  b01: boolean;
  b02: boolean;
  b03: boolean;
  b04: boolean;
  b05: boolean;
  b06: boolean;
  b07: boolean;
  b08: boolean;
  b09: boolean;
  b10: boolean;
  d01: Date;
  d02: Date;
  d03: Date;
  d04: Date;
  d05: Date;
  o01?: string | null;
  o02?: string | null;
  o03?: string | null;
  o04?: number | null;
  o05?: number | null;
  o06?: number | null;
  o07?: Date | null;
  o08?: boolean | null;
  e01: 'a' | 'b' | 'c' | 'd';
  e02: 'x' | 'y' | 'z';
  e03: 1 | 2 | 3 | 4 | 5;
  a01: string[];
  a02: number[];
  a03: Date[];
  a04: boolean[];
}

/** Wide *and* nested: many sub documents, each with several fields */
export interface WideNested {
  _id: ObjectId;
  profile: {
    firstName: string;
    lastName: string;
    birthday?: Date | null;
    gender?: string | null;
    avatarUrl?: string | null;
    bio: string;
  };
  contact: {
    email: string;
    phone?: string | null;
    address: Address;
    secondaryAddresses: Address[];
  };
  account: {
    plan: 'free' | 'pro' | 'enterprise';
    seats: number;
    trialEndsAt?: Date | null;
    billing: {
      cardLast4?: string | null;
      iban?: string | null;
      invoices: {
        number: string;
        amount: number;
        paid: boolean;
        dueAt: Date;
      }[];
    };
  };
  settings: {
    theme: 'light' | 'dark';
    locale: string;
    timezone: string;
    notifications: {
      email: boolean;
      sms: boolean;
      push: boolean;
      digest: 'daily' | 'weekly' | 'never';
    };
  };
  activity: {
    lastLoginAt?: Date | null;
    loginCount: number;
    devices: { id: string; os: string; lastSeenAt: Date; trusted: boolean }[];
  };
  metrics: {
    visits: number;
    purchases: number;
    revenue: number;
    churnRisk: number;
    segments: string[];
  };
  audit: {
    createdAt: Date;
    createdBy: ObjectId;
    updatedAt: Date;
    updatedBy: ObjectId;
    history: { at: Date; by: ObjectId; change: string }[];
  };
}
