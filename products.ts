import express from 'express';
import { body, query } from 'express-validator';
import {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  createProductReview,
} from '../controllers/productController';
import { authenticate, authorize } from '../middleware/auth';
import { validate } from '../middleware/validation';

const router = express.Router();

// @route   GET /api/products
// @desc    Get all products with filtering, sorting, and pagination
// @access  Public
router.get(
  '/',
  validate([
    query('page')
      .optional()
      .isInt({ min: 1 })
      .withMessage('Page must be a positive integer'),
    query('limit')
      .optional()
      .isInt({ min: 1, max: 100 })
      .withMessage('Limit must be between 1 and 100'),
    query('category')
      .optional()
      .isIn([
        'electronics',
        'clothing',
        'home',
        'sports',
        'books',
        'beauty',
        'toys',
        'automotive',
        'other',
      ])
      .withMessage('Invalid category'),
    query('search')
      .optional()
      .isLength({ min: 1, max: 100 })
      .withMessage('Search term must be between 1 and 100 characters'),
    query('sort')
      .optional()
      .isIn(['name', '-name', 'price', '-price', 'rating', '-rating', 'createdAt', '-createdAt'])
      .withMessage('Invalid sort option'),
  ]),
  getProducts
);

// @route   GET /api/products/:id
// @desc    Get single product by ID
// @access  Public
router.get('/:id', getProduct);

// @route   POST /api/products
// @desc    Create a new product
// @access  Private/Admin
router.post(
  '/',
  authenticate,
  authorize('admin'),
  validate([
    body('name')
      .trim()
      .isLength({ min: 1, max: 100 })
      .withMessage('Product name must be between 1 and 100 characters'),
    body('description')
      .trim()
      .isLength({ min: 1, max: 1000 })
      .withMessage('Description must be between 1 and 1000 characters'),
    body('price')
      .isFloat({ min: 0 })
      .withMessage('Price must be a positive number'),
    body('category')
      .isIn([
        'electronics',
        'clothing',
        'home',
        'sports',
        'books',
        'beauty',
        'toys',
        'automotive',
        'other',
      ])
      .withMessage('Invalid category'),
    body('brand')
      .trim()
      .isLength({ min: 1, max: 50 })
      .withMessage('Brand must be between 1 and 50 characters'),
    body('images')
      .isArray({ min: 1 })
      .withMessage('At least one image is required'),
    body('images.*')
      .isURL()
      .withMessage('Each image must be a valid URL'),
    body('stock')
      .isInt({ min: 0 })
      .withMessage('Stock must be a non-negative integer'),
  ]),
  createProduct
);

// @route   PUT /api/products/:id
// @desc    Update a product
// @access  Private/Admin
router.put(
  '/:id',
  authenticate,
  authorize('admin'),
  validate([
    body('name')
      .optional()
      .trim()
      .isLength({ min: 1, max: 100 })
      .withMessage('Product name must be between 1 and 100 characters'),
    body('description')
      .optional()
      .trim()
      .isLength({ min: 1, max: 1000 })
      .withMessage('Description must be between 1 and 1000 characters'),
    body('price')
      .optional()
      .isFloat({ min: 0 })
      .withMessage('Price must be a positive number'),
    body('category')
      .optional()
      .isIn([
        'electronics',
        'clothing',
        'home',
        'sports',
        'books',
        'beauty',
        'toys',
        'automotive',
        'other',
      ])
      .withMessage('Invalid category'),
    body('brand')
      .optional()
      .trim()
      .isLength({ min: 1, max: 50 })
      .withMessage('Brand must be between 1 and 50 characters'),
    body('images')
      .optional()
      .isArray({ min: 1 })
      .withMessage('At least one image is required'),
    body('images.*')
      .optional()
      .isURL()
      .withMessage('Each image must be a valid URL'),
    body('stock')
      .optional()
      .isInt({ min: 0 })
      .withMessage('Stock must be a non-negative integer'),
  ]),
  updateProduct
);

// @route   DELETE /api/products/:id
// @desc    Delete a product
// @access  Private/Admin
router.delete('/:id', authenticate, authorize('admin'), deleteProduct);

// @route   POST /api/products/:id/reviews
// @desc    Create a product review
// @access  Private
router.post(
  '/:id/reviews',
  authenticate,
  validate([
    body('rating')
      .isInt({ min: 1, max: 5 })
      .withMessage('Rating must be between 1 and 5'),
    body('comment')
      .trim()
      .isLength({ min: 1, max: 500 })
      .withMessage('Comment must be between 1 and 500 characters'),
  ]),
  createProductReview
);

export { router as productRoutes };
