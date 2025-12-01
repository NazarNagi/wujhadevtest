/**
 * Guide Verification Flow Integration Test
 * Tests the full flow: Registration → Admin Approval → Trip Creation
 */

import { registerGuide, calculateAutoApprovalDate } from '../../src/services/guide/authService';
import { createTrip, saveTripAsDraft, publishTrip } from '../../src/services/guide/tripManagementService';
import { resetMockGuides, getMockGuideById, updateMockGuide } from '../../src/repositories/mockData/guides';
import { resetMockGuideStores } from '../../src/repositories/mockData/guideStores';
import { VerificationStatus } from '../../src/models/Guide';
import { MeetingPoint } from '../../src/models/Trip';
import { ADMIN_CONFIG } from '../../src/config/constants';
import { Currency } from '../../src/types/enums';

describe('Guide Verification Full Flow', () => {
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

  const validMeetingPoint: MeetingPoint = {
    name: 'Riyadh Center',
    address: 'King Fahd Road, Riyadh',
    latitude: 24.7136,
    longitude: 46.6753,
    instructions: 'Meet at the main entrance',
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
    meetingPoint: validMeetingPoint,
    itinerary: [],
    startDates: [new Date('2025-06-15')],
    currency: Currency.SAR,
    categories: ['Historical'],
    languages: ['English', 'Arabic'],
  };

  describe('Registration → Admin Approval → Trip Creation', () => {
    it('should set pending_verification on guide registration', async () => {
      const guide = await registerGuide(validGuideRegistration);

      expect(guide.verificationStatus).toBe(VerificationStatus.PENDING_VERIFICATION);
      expect(guide.autoApprovalEligibleAt).toBeDefined();
      expect(guide.isVerified).toBe(false);
      expect(guide.verificationSubmittedAt).toBeDefined();
    });

    it('should calculate auto-approval date correctly (7 days from registration)', async () => {
      const guide = await registerGuide(validGuideRegistration);

      const registrationDate = guide.verificationSubmittedAt!;
      const expectedAutoApproval = new Date(registrationDate);
      expectedAutoApproval.setDate(expectedAutoApproval.getDate() + ADMIN_CONFIG.AUTO_APPROVAL_DAYS);

      expect(guide.autoApprovalEligibleAt!.getTime()).toBe(expectedAutoApproval.getTime());
    });

    it('should prevent unverified guide from creating trips', async () => {
      const guide = await registerGuide(validGuideRegistration);

      // Attempt to create trip before verification
      await expect(
        createTrip(guide.id, validTripData)
      ).rejects.toThrow('Guide must be verified to create trips');
    });

    it('should prevent unverified guide from saving trips as draft', async () => {
      const guide = await registerGuide(validGuideRegistration);

      await expect(
        saveTripAsDraft(guide.id, validTripData)
      ).rejects.toThrow('Guide must be verified to save trips as draft');
    });

    it('should allow verified guide to create trips', async () => {
      // Register guide
      const guide = await registerGuide(validGuideRegistration);
      expect(guide.verificationStatus).toBe(VerificationStatus.PENDING_VERIFICATION);

      // Simulate admin approval
      updateMockGuide(guide.id, {
        verificationStatus: VerificationStatus.VERIFIED,
        verificationProcessedAt: new Date(),
        verificationProcessedBy: 'admin-001',
        isVerified: true,
      });

      // Now guide can create trips
      const trip = await createTrip(guide.id, validTripData);

      expect(trip).toBeDefined();
      expect(trip.guideId).toBe(guide.id);
      expect(trip.title).toBe('Test Trip');
    });

    it('should allow verified guide to save trips as draft', async () => {
      const guide = await registerGuide(validGuideRegistration);

      // Simulate admin approval
      updateMockGuide(guide.id, {
        verificationStatus: VerificationStatus.VERIFIED,
        isVerified: true,
      });

      const draft = await saveTripAsDraft(guide.id, validTripData);

      expect(draft).toBeDefined();
      expect(draft.guideId).toBe(guide.id);
    });

    it('should reject guide and prevent trip creation', async () => {
      const guide = await registerGuide(validGuideRegistration);

      // Simulate admin rejection
      updateMockGuide(guide.id, {
        verificationStatus: VerificationStatus.REJECTED,
        verificationProcessedAt: new Date(),
        verificationProcessedBy: 'admin-001',
        rejectionReason: 'Incomplete documents',
        isVerified: false,
      });

      // Rejected guide cannot create trips
      await expect(
        createTrip(guide.id, validTripData)
      ).rejects.toThrow('Guide must be verified to create trips');

      const rejectedGuide = getMockGuideById(guide.id);
      expect(rejectedGuide?.verificationStatus).toBe(VerificationStatus.REJECTED);
      expect(rejectedGuide?.rejectionReason).toBe('Incomplete documents');
    });
  });

  describe('calculateAutoApprovalDate Function', () => {
    it('should return date 7 days from input date', () => {
      const registrationDate = new Date('2024-01-01');
      const autoApprovalDate = calculateAutoApprovalDate(registrationDate);

      expect(autoApprovalDate.getDate()).toBe(8); // Jan 8
      expect(autoApprovalDate.getMonth()).toBe(0); // January
      expect(autoApprovalDate.getFullYear()).toBe(2024);
    });

    it('should handle month boundary correctly', () => {
      const registrationDate = new Date('2024-01-28');
      const autoApprovalDate = calculateAutoApprovalDate(registrationDate);

      expect(autoApprovalDate.getDate()).toBe(4); // Feb 4
      expect(autoApprovalDate.getMonth()).toBe(1); // February
    });
  });

  describe('Verification Status Enum Values', () => {
    it('should have all required verification statuses', () => {
      expect(VerificationStatus.PENDING_VERIFICATION).toBe('pending_verification');
      expect(VerificationStatus.DOCUMENTS_REQUESTED).toBe('documents_requested');
      expect(VerificationStatus.VERIFIED).toBe('verified');
      expect(VerificationStatus.REJECTED).toBe('rejected');
    });
  });

  describe('Mock Guides Verification Fields', () => {
    it('should have verification fields on existing mock guides', () => {
      // Guide-001 is a verified guide in mock data
      const guide = getMockGuideById('guide-001');

      expect(guide).toBeDefined();
      expect(guide!.verificationStatus).toBe(VerificationStatus.VERIFIED);
      expect(guide!.verificationSubmittedAt).toBeDefined();
      expect(guide!.verificationProcessedAt).toBeDefined();
      expect(guide!.verificationProcessedBy).toBe('admin-001');
      expect(guide!.autoApprovalEligibleAt).toBeDefined();
      expect(guide!.isVerified).toBe(true);
    });

    it('should allow verified mock guides to create trips', async () => {
      // Guide-001 is verified
      const trip = await createTrip('guide-001', validTripData);

      expect(trip).toBeDefined();
      expect(trip.guideId).toBe('guide-001');
    });
  });

  describe('Documents Requested Status', () => {
    it('should prevent guide with documents_requested status from creating trips', async () => {
      const guide = await registerGuide(validGuideRegistration);

      // Simulate documents requested
      updateMockGuide(guide.id, {
        verificationStatus: VerificationStatus.DOCUMENTS_REQUESTED,
        documentRequest: {
          types: ['ID', 'License'],
          message: 'Please provide ID and license',
          requestedAt: new Date(),
          requestedBy: 'admin-001',
        },
      });

      await expect(
        createTrip(guide.id, validTripData)
      ).rejects.toThrow('Guide must be verified to create trips');
    });
  });

  describe('Publish Trip Verification Check', () => {
    it('should prevent unverified guide from publishing trips', async () => {
      // Use an existing verified guide to create a draft first
      const draft = await saveTripAsDraft('guide-001', validTripData);

      // Register a new unverified guide
      const newGuide = await registerGuide({
        ...validGuideRegistration,
        email: 'anotherguide@test.com',
      });

      // Try to publish the trip as the unverified guide (should fail on ownership first)
      await expect(
        publishTrip(newGuide.id, draft.id)
      ).rejects.toThrow('Unauthorized');
    });
  });
});
