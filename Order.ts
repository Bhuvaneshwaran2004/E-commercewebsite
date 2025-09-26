import mongoose, { Document, Schema } from 'mongoose';

export interface IOrderItem {
  name: string;
  qty: number;
  image: string;
  price: number;
  product: mongoose.Types.ObjectId;
}

export interface IShippingAddress {
  address: string;
  city: string;
  postalCode: string;
  country: string;
}

export interface IPaymentResult {
  id: string;
  status: string;
  update_time: string;
  email_address: string;
}

export interface IOrder extends Document {
  user: mongoose.Types.ObjectId;
  orderItems: IOrderItem[];
  shippingAddress: IShippingAddress;
  paymentMethod: string;
  paymentResult?: IPaymentResult;
  taxPrice: number;
  shippingPrice: number;
  totalPrice: number;
  isPaid: boolean;
  paidAt?: Date;
  isDelivered: boolean;
  deliveredAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const orderItemSchema = new Schema<IOrderItem>(
  {
    name: {
      type: String,
      required: [true, 'Order item name is required'],
    },
    qty: {
      type: Number,
      required: [true, 'Quantity is required'],
      min: [1, 'Quantity must be at least 1'],
    },
    image: {
      type: String,
      required: [true, 'Order item image is required'],
    },
    price: {
      type: Number,
      required: [true, 'Order item price is required'],
      min: [0, 'Price cannot be negative'],
    },
    product: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: 'Product',
    },
  },
  {
    _id: true,
  }
);

const shippingAddressSchema = new Schema<IShippingAddress>(
  {
    address: {
      type: String,
      required: [true, 'Shipping address is required'],
      maxlength: [200, 'Address cannot be more than 200 characters'],
    },
    city: {
      type: String,
      required: [true, 'City is required'],
      maxlength: [50, 'City name cannot be more than 50 characters'],
    },
    postalCode: {
      type: String,
      required: [true, 'Postal code is required'],
      maxlength: [20, 'Postal code cannot be more than 20 characters'],
    },
    country: {
      type: String,
      required: [true, 'Country is required'],
      maxlength: [50, 'Country name cannot be more than 50 characters'],
    },
  },
  {
    _id: false,
  }
);

const paymentResultSchema = new Schema<IPaymentResult>(
  {
    id: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      required: true,
    },
    update_time: {
      type: String,
      required: true,
    },
    email_address: {
      type: String,
      required: true,
    },
  },
  {
    _id: false,
  }
);

const orderSchema = new Schema<IOrder>(
  {
    user: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: 'User',
    },
    orderItems: [orderItemSchema],
    shippingAddress: {
      type: shippingAddressSchema,
      required: true,
    },
    paymentMethod: {
      type: String,
      required: [true, 'Payment method is required'],
      enum: ['card', 'paypal', 'stripe'],
    },
    paymentResult: paymentResultSchema,
    taxPrice: {
      type: Number,
      required: true,
      default: 0,
      min: [0, 'Tax price cannot be negative'],
    },
    shippingPrice: {
      type: Number,
      required: true,
      default: 0,
      min: [0, 'Shipping price cannot be negative'],
    },
    totalPrice: {
      type: Number,
      required: true,
      min: [0, 'Total price cannot be negative'],
    },
    isPaid: {
      type: Boolean,
      default: false,
    },
    paidAt: {
      type: Date,
    },
    isDelivered: {
      type: Boolean,
      default: false,
    },
    deliveredAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for better query performance
orderSchema.index({ user: 1 });
orderSchema.index({ createdAt: -1 });
orderSchema.index({ isPaid: 1 });
orderSchema.index({ isDelivered: 1 });

// Calculate total price before saving
orderSchema.pre('save', function (next) {
  if (this.orderItems && this.orderItems.length > 0) {
    const itemsPrice = this.orderItems.reduce(
      (total, item) => total + item.price * item.qty,
      0
    );
    this.totalPrice = itemsPrice + this.taxPrice + this.shippingPrice;
  }
  next();
});

export const Order = mongoose.model<IOrder>('Order', orderSchema);
