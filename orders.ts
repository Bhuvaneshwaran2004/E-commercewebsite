import express from 'express';
import { body } from 'express-validator';
import {
  getOrders,
  getOrder,
  createOrder,
  updateOrderToPaid,
  updateOrderToDelivered,
} from '../controllers/orderController';
import { authenticate, authorize } from '../middleware/auth';
import { validate } from '../middleware/validation';

const router = express.Router();

// @route   GET /api/orders
// @desc    Get all orders for the logged-in user
// @access  Private
router.get('/', authenticate, getOrders);

// @route   GET /api/orders/:id
// @desc    Get single order by ID
// @access  Private
router.get('/:id', authenticate, getOrder);

// @route   POST /api/orders
// @desc    Create a new order
// @access  Private
router.post(
  '/',
  authenticate,
  validate([
    body('orderItems')
      .isArray({ min: 1 })
      .withMessage('Order must contain at least one item'),
    body('orderItems.*.name')
      .notEmpty()
      .withMessage('Order item name is required'),
    body('orderItems.*.qty')
      .isInt({ min: 1 })
      .withMessage('Order item quantity must be at least 1'),
    body('orderItems.*.image')
      .isURL()
      .withMessage('Order item image must be a valid URL'),
    body('orderItems.*.price')
      .isFloat({ min: 0 })
      .withMessage('Order item price must be a positive number'),
    body('orderItems.*.product')
      .isMongoId()
      .withMessage('Order item product must be a valid ID'),
    body('shippingAddress.address')
      .notEmpty()
      .withMessage('Shipping address is required'),
    body('shippingAddress.city')
      .notEmpty()
      .withMessage('Shipping city is required'),
    body('shippingAddress.postalCode')
      .notEmpty()
      .withMessage('Shipping postal code is required'),
    body('shippingAddress.country')
      .notEmpty()
      .withMessage('Shipping country is required'),
    body('paymentMethod')
      .isIn(['card', 'paypal', 'stripe'])
      .withMessage('Invalid payment method'),
    body('taxPrice')
      .isFloat({ min: 0 })
      .withMessage('Tax price must be a positive number'),
    body('shippingPrice')
      .isFloat({ min: 0 })
      .withMessage('Shipping price must be a positive number'),
    body('totalPrice')
      .isFloat({ min: 0 })
      .withMessage('Total price must be a positive number'),
  ]),
  createOrder
);

// @route   PUT /api/orders/:id/pay
// @desc    Update order to paid
// @access  Private
router.put(
  '/:id/pay',
  authenticate,
  validate([
    body('id')
      .notEmpty()
      .withMessage('Payment ID is required'),
    body('status')
      .notEmpty()
      .withMessage('Payment status is required'),
    body('update_time')
      .notEmpty()
      .withMessage('Payment update time is required'),
    body('email_address')
      .isEmail()
      .withMessage('Payment email must be valid'),
  ]),
  updateOrderToPaid
);

// @route   PUT /api/orders/:id/deliver
// @desc    Update order to delivered
// @access  Private/Admin
router.put('/:id/deliver', authenticate, authorize('admin'), updateOrderToDelivered);

export { router as orderRoutes };
