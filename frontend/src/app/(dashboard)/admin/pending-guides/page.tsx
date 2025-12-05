'use client';

import Link from 'next/link';
import { Shield, Check, X, Eye, Clock, FileText } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { EmptyState } from '@/components/ui/Empty';
import { PageSpinner } from '@/components/ui/Spinner';
import { usePendingGuides, useApproveGuide, useRejectGuide } from '@/hooks/api/useAdmin';
import { formatDate, formatRelativeTime } from '@/lib/utils';

export default function AdminPendingGuidesPage() {
  const { data: guides, isLoading } = usePendingGuides();
  const approveGuide = useApproveGuide();
  const rejectGuide = useRejectGuide();

  const handleApprove = async (id: string) => {
    if (confirm('Approve this guide application?')) {
      await approveGuide.mutateAsync(id);
    }
  };

  const handleReject = async (id: string) => {
    const reason = prompt('Reason for rejection:');
    if (reason) {
      await rejectGuide.mutateAsync({ id, reason });
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Pending Guide Approvals</h1>
            <p className="mt-1 text-gray-500">
              Review and approve new guide applications
            </p>
          </div>
          <Badge variant="warning" className="text-base px-4 py-2">
            {guides?.length || 0} Pending
          </Badge>
        </div>

        {/* Pending Guides List */}
        {isLoading ? (
          <PageSpinner />
        ) : !guides || guides.length === 0 ? (
          <EmptyState
            icon={Shield}
            title="No pending applications"
            description="All guide applications have been reviewed."
          />
        ) : (
          <div className="space-y-4">
            {guides.map((guide) => (
              <Card key={guide.id} className="p-6">
                <div className="flex items-start gap-6">
                  {/* Avatar */}
                  <Avatar
                    src={guide.profileImage}
                    firstName={guide.firstName}
                    lastName={guide.lastName}
                    size="xl"
                  />

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3">
                      <h3 className="text-lg font-semibold text-gray-900">
                        {guide.firstName} {guide.lastName}
                      </h3>
                      <Badge variant="warning">
                        <Clock className="h-3 w-3 mr-1" />
                        Pending Review
                      </Badge>
                    </div>

                    <div className="mt-2 grid sm:grid-cols-2 gap-2 text-sm text-gray-500">
                      <p>Email: {guide.email}</p>
                      <p>Phone: {guide.phone}</p>
                      <p>Applied: {formatRelativeTime(guide.createdAt)}</p>
                      <p>Rate: SAR {guide.hourlyRate}/hr</p>
                    </div>

                    {/* Bio Preview */}
                    {guide.bio && (
                      <div className="mt-4">
                        <p className="text-sm text-gray-600 line-clamp-2">{guide.bio}</p>
                      </div>
                    )}

                    {/* Languages & Specialties */}
                    <div className="mt-4 flex flex-wrap gap-2">
                      {guide.languages?.slice(0, 3).map((lang) => (
                        <Badge key={lang} variant="outline">{lang}</Badge>
                      ))}
                      {guide.specialties?.slice(0, 2).map((spec) => (
                        <Badge key={spec} variant="secondary">{spec}</Badge>
                      ))}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col gap-2">
                    <Link href={`/admin/guides/${guide.id}`}>
                      <Button variant="outline" className="w-full">
                        <Eye className="h-4 w-4 mr-2" />
                        Review Details
                      </Button>
                    </Link>
                    <Button
                      onClick={() => handleApprove(guide.id)}
                      isLoading={approveGuide.isPending}
                      className="w-full"
                    >
                      <Check className="h-4 w-4 mr-2" />
                      Approve
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => handleReject(guide.id)}
                      isLoading={rejectGuide.isPending}
                      className="w-full text-red-600 hover:bg-red-50"
                    >
                      <X className="h-4 w-4 mr-2" />
                      Reject
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

