/**
 * Guide Verification Flow Integration Test
 * Tests the full flow: Registration → Admin Approval → Trip Creation
 */

import { registerGuide } from '../../src/services/guide/authService';
import { createTrip, saveTripAsDraft, publishTrip } from '../../src/services/guide/tripManagementService';
import { resetMockGuides, getMockGuideById, updateMockGuide } from '../../src/repositories/mockData/guides';
import { resetMockGuideStores } from '../../src/repositories/mockData/guideStores';
import { VerificationStatus } from '../../src/models/Guide';
import { Currency } from '../../src/types/enums';

describe('Guide Verification Flow', () => {
  beforeEach(() => {
    resetMockGuides();
    resetMockGuideStores();
  });

  const validGuideRegistration = {
    email: 'newguide@test.com',
    password: 'SecurePass123!',
    firstName: 'Test',
    lastName: 'Guide',
    phone: '+966501234567',
    bio: 'Test bio for guide registration',
    languages: ['English', 'Arabic'],
    specialties: ['Historical'],
    hourlyRate: 150,
  };

  const validTripData = {
    title: 'Test Trip',
    description: 'Test trip description',
    destination: 'Riyadh',
    price: 500,
    durationHours: 4,
    maxParticipants: 10,
    includedServices: ['Transport'],
    excludedServices: ['Food'],
    meetingPoint: {
      name: 'Riyadh Center',
      address: 'King Fahd Road, Riyadh',
      latitude: 24.7136,
      longitude: 46.6753,
      instructions: 'Meet at the main entrance',
    },
    itinerary: [],
    startDates: [new Date('2025-06-15')],
    currency: Currency.SAR,
    categories: ['Historical'],
    languages: ['English', 'Arabic'],
  };

  describe('Unverified Guide Restrictions', () => {
    it('should prevent unverified guide from creating trips', async () => {
      const guide = await registerGuide(validGuideRegistration);
      
      await expect(createTrip(guide.id, validTripData))
        .rejects.toThrow('Guide must be verified to create trips');
    });

    it('should prevent unverified guide from saving trips as draft', async () => {
      const guide = await registerGuide(validGuideRegistration);
      
      await expect(saveTripAsDraft(guide.id, validTripData))
        .rejects.toThrow('Guide must be verified to save trips as draft');
    });

    it('should throw GUIDE_NOT_VERIFIED error code', async () => {
      const guide = await registerGuide(validGuideRegistration);
      
      try {
        await createTrip(guide.id, validTripData);
        fail('Should have thrown an error');
      } catch (error: any) {
        expect(error.code).toBe('GUIDE_NOT_VERIFIED');
      }
    });
  });

  describe('Verified Guide Permissions', () => {
    it('should allow verified guide to create trips', async () => {
      const guide = await registerGuide(validGuideRegistration);
      
      // Simulate admin approval
      updateMockGuide(guide.id, {
        verificationStatus: VerificationStatus.VERIFIED,
        verificationProcessedAt: new Date(),
        verificationProcessedBy: 'admin-001',
        isVerified: true,
      });

      const trip = await createTrip(guide.id, validTripData);
      
      expect(trip).toBeDefined();
      expect(trip.guideId).toBe(guide.id);
      expect(trip.title).toBe('Test Trip');
    });

    it('should allow verified guide to save trips as draft', async () => {
      const guide = await registerGuide(validGuideRegistration);
      
      updateMockGuide(guide.id, {
        verificationStatus: VerificationStatus.VERIFIED,
        isVerified: true,
      });

      const draft = await saveTripAsDraft(guide.id, validTripData);
      
      expect(draft).toBeDefined();
      expect(draft.guideId).toBe(guide.id);
    });

    it('should allow existing verified mock guides to create trips', async () => {
      // Guide-001 is already verified in mock data
      const trip = await createTrip('guide-001', validTripData);
      
      expect(trip).toBeDefined();
      expect(trip.guideId).toBe('guide-001');
    });
  });

  describe('Rejected Guide Restrictions', () => {
    it('should prevent rejected guide from creating trips', async () => {
      const guide = await registerGuide(validGuideRegistration);
      
      updateMockGuide(guide.id, {
        verificationStatus: VerificationStatus.REJECTED,
        rejectionReason: 'Incomplete documents',
      });

      await expect(createTrip(guide.id, validTripData))
        .rejects.toThrow('Guide must be verified to create trips');
    });
  });

  describe('Documents Requested Status', () => {
    it('should prevent guide with documents_requested status from creating trips', async () => {
      const guide = await registerGuide(validGuideRegistration);
      
      updateMockGuide(guide.id, {
        verificationStatus: VerificationStatus.DOCUMENTS_REQUESTED,
      });

      await expect(createTrip(guide.id, validTripData))
        .rejects.toThrow('Guide must be verified to create trips');
    });
  });
});
