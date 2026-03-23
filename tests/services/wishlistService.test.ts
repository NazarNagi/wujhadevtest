/**
 * Tests for Wishlist Service
 */

import {
  addToWishlist,
  removeFromWishlist,
  getWishlist,
  isInWishlist,
  getWishlistCount,
  clearWishlist,
  toggleWishlist,
  WishlistError,
} from '../../src/services/tourist/wishlistService';
import { resetMockTourists, getMockTouristById } from '../../src/repositories/mockData/tourists';
import { resetMockTrips } from '../../src/repositories/mockData/trips';

describe('Wishlist Service', () => {
  beforeEach(() => {
    resetMockTourists();
    resetMockTrips();
  });

  describe('addToWishlist', () => {
    it('should add a trip to wishlist', async () => {
      // tourist-003 has trips trip-005 and trip-007 in wishlist
      // Add a new trip
      await addToWishlist('tourist-003', 'trip-002');

      const isIn = await isInWishlist('tourist-003', 'trip-002');
      expect(isIn).toBe(true);
    });

    it('should throw error when trip already in wishlist', async () => {
      // tourist-003 already has trip-005 in wishlist
      await expect(addToWishlist('tourist-003', 'trip-005')).rejects.toThrow(WishlistError);
    });

    it('should throw error for non-existent tourist', async () => {
      await expect(addToWishlist('non-existent-tourist', 'trip-001')).rejects.toThrow(WishlistError);
    });

    it('should throw error for non-existent trip', async () => {
      await expect(addToWishlist('tourist-001', 'non-existent-trip')).rejects.toThrow(WishlistError);
    });
  });

  describe('removeFromWishlist', () => {
    it('should remove a trip from wishlist', async () => {
      // tourist-001 has trip-001 in wishlist
      await removeFromWishlist('tourist-001', 'trip-001');

      const isIn = await isInWishlist('tourist-001', 'trip-001');
      expect(isIn).toBe(false);
    });

    it('should throw error when trip not in wishlist', async () => {
      await expect(removeFromWishlist('tourist-001', 'trip-002')).rejects.toThrow(WishlistError);
    });
  });

  describe('getWishlist', () => {
    it('should return trips in wishlist', async () => {
      const wishlist = await getWishlist('tourist-001');

      expect(wishlist).toBeDefined();
      expect(Array.isArray(wishlist)).toBe(true);
      // tourist-001 has trip-001 and trip-003 in wishlist
      expect(wishlist.length).toBe(2);
    });

    it('should throw error for non-existent tourist', async () => {
      await expect(getWishlist('non-existent-tourist')).rejects.toThrow(WishlistError);
    });
  });

  describe('isInWishlist', () => {
    it('should return true for trip in wishlist', async () => {
      const isIn = await isInWishlist('tourist-001', 'trip-001');
      expect(isIn).toBe(true);
    });

    it('should return false for trip not in wishlist', async () => {
      const isIn = await isInWishlist('tourist-001', 'trip-002');
      expect(isIn).toBe(false);
    });
  });

  describe('getWishlistCount', () => {
    it('should return correct count', async () => {
      const count = await getWishlistCount('tourist-001');
      expect(count).toBe(2); // tourist-001 has 2 items
    });
  });

  describe('clearWishlist', () => {
    it('should clear the entire wishlist', async () => {
      await clearWishlist('tourist-001');

      const count = await getWishlistCount('tourist-001');
      expect(count).toBe(0);
    });
  });

  describe('toggleWishlist', () => {
    it('should add trip if not in wishlist', async () => {
      const result = await toggleWishlist('tourist-001', 'trip-002');

      expect(result).toBe(true);
      const isIn = await isInWishlist('tourist-001', 'trip-002');
      expect(isIn).toBe(true);
    });

    it('should remove trip if already in wishlist', async () => {
      const result = await toggleWishlist('tourist-001', 'trip-001');

      expect(result).toBe(false);
      const isIn = await isInWishlist('tourist-001', 'trip-001');
      expect(isIn).toBe(false);
    });
  });
});
