import { Router, Request, Response } from 'express';
import { asyncHandler } from '../middleware';
import { getTripsByGuidePublic } from '../controllers/tripController';
import { mockGuides } from '../../repositories/mockData/guides';
import { ApiResponse } from '../types/responses';

const router = Router();

// Public: Get guide profile by ID
router.get('/:id', asyncHandler(async (req: Request, res: Response<ApiResponse>) => {
    const { id } = req.params;

    // Find guide in mock data
    const guide = mockGuides.find(g => g.id === id);

    if (!guide) {
        res.status(404).json({
            success: false,
            error: { message: 'Guide not found', code: 'NOT_FOUND' },
        });
        return;
    }

    // Return public profile (exclude sensitive data)
    const publicProfile = {
        id: guide.id,
        firstName: guide.firstName,
        lastName: guide.lastName,
        email: guide.email,
        phone: guide.phone,
        bio: guide.bio || 'Experienced local guide passionate about sharing the beauty of Saudi Arabia.',
        profileImage: guide.profileImage,
        coverImage: guide.coverImage || null,
        languages: guide.languages || ['English', 'Arabic'],
        specialties: guide.specialties || ['Cultural Tours', 'Adventure'],
        rating: guide.rating,
        reviewCount: guide.reviewCount,
        completedTours: guide.completedTours || 0,
        isVerified: guide.isVerified === true,
        hourlyRate: guide.hourlyRate || 150,
        createdAt: guide.createdAt,
        socialLinks: guide.socialLinks || {},
    };

    res.json({
        success: true,
        data: publicProfile,
    });
}));

// Public: list published trips for a guide
router.get('/:id/trips', asyncHandler(getTripsByGuidePublic));

export default router;


