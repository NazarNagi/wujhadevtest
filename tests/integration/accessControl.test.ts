/**
 * Access Control Integration Test
 * Tests: Tourist cannot access guide functions, Guide cannot access tourist-only functions, Ownership validation
 */

import {
  ACCESS_MATRIX,
  hasPermission,
  getActorPermissions,
  getOwnResourceActions,
  getPublicActions,
  requiresAuth,
  requiresOwnership,
  Actor,
} from '../../src/config/accessControl';

describe('Access Control Integration Test', () => {
  describe('Access Matrix Structure', () => {
    it('should have all expected action categories defined', () => {
      // Trip actions
      expect(ACCESS_MATRIX['trip:search']).toBeDefined();
      expect(ACCESS_MATRIX['trip:view_published']).toBeDefined();
      expect(ACCESS_MATRIX['trip:create']).toBeDefined();
      expect(ACCESS_MATRIX['trip:update']).toBeDefined();
      
      // Booking actions
      expect(ACCESS_MATRIX['booking:create']).toBeDefined();
      expect(ACCESS_MATRIX['booking:lookup']).toBeDefined();
      expect(ACCESS_MATRIX['booking:view_own']).toBeDefined();
      
      // Payment actions
      expect(ACCESS_MATRIX['payment:process']).toBeDefined();
      
      // Review actions
      expect(ACCESS_MATRIX['review:create']).toBeDefined();
      expect(ACCESS_MATRIX['review:respond']).toBeDefined();
      
      // Guide-only actions
      expect(ACCESS_MATRIX['earnings:view']).toBeDefined();
      expect(ACCESS_MATRIX['dashboard:guide']).toBeDefined();
    });

    it('should have valid permission values for all rules', () => {
      Object.values(ACCESS_MATRIX).forEach(rule => {
        expect([true, false, 'own']).toContain(rule.guest);
        expect([true, false, 'own']).toContain(rule.tourist);
        expect([true, false, 'own']).toContain(rule.guide);
      });
    });
  });

  describe('Guest Permissions', () => {
    const actor: Actor = 'guest';

    it('should allow guests to search trips', () => {
      expect(hasPermission(actor, 'trip:search')).toBe(true);
    });

    it('should allow guests to view published trips', () => {
      expect(hasPermission(actor, 'trip:view_published')).toBe(true);
    });

    it('should allow guests to create guest bookings', () => {
      expect(hasPermission(actor, 'booking:create_guest')).toBe(true);
    });

    it('should allow guests to lookup bookings', () => {
      expect(hasPermission(actor, 'booking:lookup')).toBe(true);
    });

    it('should allow guests to process payments', () => {
      expect(hasPermission(actor, 'payment:process')).toBe(true);
    });

    it('should NOT allow guests to create regular bookings', () => {
      expect(hasPermission(actor, 'booking:create')).toBe(false);
    });

    it('should NOT allow guests to create trips', () => {
      expect(hasPermission(actor, 'trip:create')).toBe(false);
    });

    it('should NOT allow guests to view draft trips', () => {
      expect(hasPermission(actor, 'trip:view_draft')).toBe(false);
    });

    it('should NOT allow guests to save payment methods', () => {
      expect(hasPermission(actor, 'payment:save_method')).toBe(false);
    });

    it('should NOT allow guests to manage wishlist', () => {
      expect(hasPermission(actor, 'wishlist:add')).toBe(false);
      expect(hasPermission(actor, 'wishlist:view')).toBe(false);
    });

    it('should NOT allow guests to access dashboard', () => {
      expect(hasPermission(actor, 'dashboard:tourist')).toBe(false);
      expect(hasPermission(actor, 'dashboard:guide')).toBe(false);
    });
  });

  describe('Tourist Permissions', () => {
    const actor: Actor = 'tourist';
    const touristId = 'tourist-001';
    const otherTouristId = 'tourist-002';

    it('should allow tourists to search and view published trips', () => {
      expect(hasPermission(actor, 'trip:search')).toBe(true);
      expect(hasPermission(actor, 'trip:view_published')).toBe(true);
    });

    it('should allow tourists to create bookings', () => {
      expect(hasPermission(actor, 'booking:create')).toBe(true);
    });

    it('should allow tourists to create custom guide bookings', () => {
      expect(hasPermission(actor, 'custom_booking:create')).toBe(true);
    });

    it('should allow tourists to manage their wishlist', () => {
      expect(hasPermission(actor, 'wishlist:add')).toBe(true);
      expect(hasPermission(actor, 'wishlist:remove')).toBe(true);
    });

    it('should allow tourists to view own wishlist only', () => {
      expect(hasPermission(actor, 'wishlist:view', touristId, touristId)).toBe(true);
      expect(hasPermission(actor, 'wishlist:view', otherTouristId, touristId)).toBe(false);
    });

    it('should allow tourists to create reviews', () => {
      expect(hasPermission(actor, 'review:create')).toBe(true);
    });

    it('should allow tourists to update/delete their own reviews', () => {
      expect(hasPermission(actor, 'review:update', touristId, touristId)).toBe(true);
      expect(hasPermission(actor, 'review:delete', touristId, touristId)).toBe(true);
    });

    it('should NOT allow tourists to update/delete others reviews', () => {
      expect(hasPermission(actor, 'review:update', otherTouristId, touristId)).toBe(false);
      expect(hasPermission(actor, 'review:delete', otherTouristId, touristId)).toBe(false);
    });

    it('should NOT allow tourists to create trips', () => {
      expect(hasPermission(actor, 'trip:create')).toBe(false);
    });

    it('should NOT allow tourists to respond to reviews', () => {
      expect(hasPermission(actor, 'review:respond')).toBe(false);
    });

    it('should NOT allow tourists to view earnings', () => {
      expect(hasPermission(actor, 'earnings:view')).toBe(false);
    });

    it('should NOT allow tourists to access guide dashboard', () => {
      expect(hasPermission(actor, 'dashboard:guide')).toBe(false);
    });

    it('should allow tourists to access tourist dashboard', () => {
      expect(hasPermission(actor, 'dashboard:tourist')).toBe(true);
    });
  });

  describe('Guide Permissions', () => {
    const actor: Actor = 'guide';
    const guideId = 'guide-001';
    const otherGuideId = 'guide-002';

    it('should allow guides to search and view published trips', () => {
      expect(hasPermission(actor, 'trip:search')).toBe(true);
      expect(hasPermission(actor, 'trip:view_published')).toBe(true);
    });

    it('should allow guides to create trips', () => {
      expect(hasPermission(actor, 'trip:create')).toBe(true);
    });

    it('should allow guides to manage their own trips', () => {
      expect(hasPermission(actor, 'trip:update', guideId, guideId)).toBe(true);
      expect(hasPermission(actor, 'trip:delete', guideId, guideId)).toBe(true);
      expect(hasPermission(actor, 'trip:publish', guideId, guideId)).toBe(true);
    });

    it('should NOT allow guides to manage other guides trips', () => {
      expect(hasPermission(actor, 'trip:update', otherGuideId, guideId)).toBe(false);
      expect(hasPermission(actor, 'trip:delete', otherGuideId, guideId)).toBe(false);
    });

    it('should allow guides to view their own draft trips', () => {
      expect(hasPermission(actor, 'trip:view_draft', guideId, guideId)).toBe(true);
    });

    it('should NOT allow guides to view other guides draft trips', () => {
      expect(hasPermission(actor, 'trip:view_draft', otherGuideId, guideId)).toBe(false);
    });

    it('should allow guides to confirm/reject bookings for their trips', () => {
      expect(hasPermission(actor, 'booking:confirm', guideId, guideId)).toBe(true);
      expect(hasPermission(actor, 'booking:reject', guideId, guideId)).toBe(true);
    });

    it('should allow guides to respond to reviews on their trips', () => {
      expect(hasPermission(actor, 'review:respond', guideId, guideId)).toBe(true);
    });

    it('should NOT allow guides to respond to reviews for other guides', () => {
      expect(hasPermission(actor, 'review:respond', otherGuideId, guideId)).toBe(false);
    });

    it('should allow guides to view their earnings', () => {
      expect(hasPermission(actor, 'earnings:view', guideId, guideId)).toBe(true);
      expect(hasPermission(actor, 'earnings:history', guideId, guideId)).toBe(true);
    });

    it('should allow guides to manage bank accounts', () => {
      expect(hasPermission(actor, 'bank_account:add')).toBe(true);
      expect(hasPermission(actor, 'bank_account:view', guideId, guideId)).toBe(true);
    });

    it('should allow guides to request withdrawals', () => {
      expect(hasPermission(actor, 'withdrawal:request')).toBe(true);
    });

    it('should NOT allow guides to create regular bookings', () => {
      expect(hasPermission(actor, 'booking:create')).toBe(false);
    });

    it('should NOT allow guides to create reviews', () => {
      expect(hasPermission(actor, 'review:create')).toBe(false);
    });

    it('should NOT allow guides to manage wishlist', () => {
      expect(hasPermission(actor, 'wishlist:add')).toBe(false);
      expect(hasPermission(actor, 'wishlist:view')).toBe(false);
    });

    it('should NOT allow guides to access tourist dashboard', () => {
      expect(hasPermission(actor, 'dashboard:tourist')).toBe(false);
    });

    it('should allow guides to access guide dashboard', () => {
      expect(hasPermission(actor, 'dashboard:guide')).toBe(true);
    });
  });

  describe('Helper Functions', () => {
    describe('getActorPermissions', () => {
      it('should return all permissions for guest', () => {
        const permissions = getActorPermissions('guest');
        expect(permissions).toContain('trip:search');
        expect(permissions).toContain('booking:create_guest');
        expect(permissions).not.toContain('trip:create');
      });

      it('should return all permissions for tourist', () => {
        const permissions = getActorPermissions('tourist');
        expect(permissions).toContain('booking:create');
        expect(permissions).toContain('wishlist:add');
        expect(permissions).not.toContain('trip:create');
      });

      it('should return all permissions for guide', () => {
        const permissions = getActorPermissions('guide');
        expect(permissions).toContain('trip:create');
        expect(permissions).toContain('earnings:view');
        expect(permissions).not.toContain('booking:create');
      });
    });

    describe('getOwnResourceActions', () => {
      it('should return own-resource actions for tourist', () => {
        const ownActions = getOwnResourceActions('tourist');
        expect(ownActions).toContain('booking:view_own');
        expect(ownActions).toContain('review:update');
      });

      it('should return own-resource actions for guide', () => {
        const ownActions = getOwnResourceActions('guide');
        expect(ownActions).toContain('trip:update');
        expect(ownActions).toContain('earnings:view');
      });
    });

    describe('getPublicActions', () => {
      it('should return actions available to all actors', () => {
        const publicActions = getPublicActions();
        expect(publicActions).toContain('trip:search');
        expect(publicActions).toContain('trip:view_published');
        expect(publicActions).toContain('availability:view');
      });
    });

    describe('requiresAuth', () => {
      it('should return false for guest-accessible actions', () => {
        expect(requiresAuth('trip:search')).toBe(false);
        expect(requiresAuth('booking:lookup')).toBe(false);
      });

      it('should return true for authenticated-only actions', () => {
        expect(requiresAuth('booking:create')).toBe(true);
        expect(requiresAuth('wishlist:add')).toBe(true);
        expect(requiresAuth('trip:create')).toBe(true);
      });
    });

    describe('requiresOwnership', () => {
      it('should identify ownership-required actions for tourist', () => {
        expect(requiresOwnership('tourist', 'booking:view_own')).toBe(true);
        expect(requiresOwnership('tourist', 'review:update')).toBe(true);
        expect(requiresOwnership('tourist', 'booking:create')).toBe(false);
      });

      it('should identify ownership-required actions for guide', () => {
        expect(requiresOwnership('guide', 'trip:update')).toBe(true);
        expect(requiresOwnership('guide', 'earnings:view')).toBe(true);
        expect(requiresOwnership('guide', 'trip:create')).toBe(false);
      });
    });
  });

  describe('Cross-Actor Boundary Tests', () => {
    it('should prevent tourists from accessing guide-only functions', () => {
      const touristDeniedActions = [
        'trip:create',
        'trip:update',
        'trip:delete',
        'trip:publish',
        'booking:confirm',
        'booking:reject',
        'review:respond',
        'earnings:view',
        'withdrawal:request',
        'dashboard:guide',
      ];

      touristDeniedActions.forEach(action => {
        expect(hasPermission('tourist', action)).toBe(false);
      });
    });

    it('should prevent guides from accessing tourist-only functions', () => {
      const guideDeniedActions = [
        'booking:create',
        'booking:create_guest',
        'custom_booking:create',
        'review:create',
        'wishlist:add',
        'wishlist:remove',
        'dashboard:tourist',
      ];

      guideDeniedActions.forEach(action => {
        expect(hasPermission('guide', action)).toBe(false);
      });
    });

    it('should prevent guests from accessing authenticated functions', () => {
      const guestDeniedActions = [
        'booking:create',
        'booking:view_own',
        'booking:cancel_own',
        'payment:save_method',
        'wishlist:add',
        'review:create',
        'trip:create',
        'dashboard:tourist',
        'dashboard:guide',
      ];

      guestDeniedActions.forEach(action => {
        expect(hasPermission('guest', action)).toBe(false);
      });
    });
  });
});
