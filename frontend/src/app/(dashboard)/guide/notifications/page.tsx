'use client';

import { Bell, Calendar, Star, DollarSign, Users, Check, Trash2 } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/Empty';
import { PageSpinner } from '@/components/ui/Spinner';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { formatRelativeTime } from '@/lib/utils';

interface Notification {
  id: string;
  type: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  link?: string;
}

export default function GuideNotificationsPage() {
  const queryClient = useQueryClient();

  const { data: notifications, isLoading } = useQuery({
    queryKey: ['guide', 'notifications'],
    queryFn: () => apiClient.get<Notification[]>('/guide/notifications'),
  });

  const markAsRead = useMutation({
    mutationFn: (id: string) => apiClient.post(`/guide/notifications/${id}/read`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['guide', 'notifications'] });
    },
  });

  const markAllAsRead = useMutation({
    mutationFn: () => apiClient.post('/guide/notifications/read-all'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['guide', 'notifications'] });
    },
  });

  const deleteNotification = useMutation({
    mutationFn: (id: string) => apiClient.delete(`/guide/notifications/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['guide', 'notifications'] });
    },
  });

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'booking':
        return Calendar;
      case 'review':
        return Star;
      case 'earning':
      case 'withdrawal':
        return DollarSign;
      case 'verification':
        return Users;
      default:
        return Bell;
    }
  };

  const unreadCount = notifications?.filter((n) => !n.isRead).length || 0;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Notifications</h1>
            <p className="mt-1 text-gray-500">
              {unreadCount > 0 ? `${unreadCount} unread notifications` : 'All caught up!'}
            </p>
          </div>
          {notifications && notifications.length > 0 && (
            <Button
              variant="outline"
              onClick={() => markAllAsRead.mutate()}
              isLoading={markAllAsRead.isPending}
              leftIcon={<Check className="h-4 w-4" />}
            >
              Mark All as Read
            </Button>
          )}
        </div>

        {/* Notifications List */}
        {isLoading ? (
          <PageSpinner />
        ) : !notifications || notifications.length === 0 ? (
          <EmptyState
            icon={Bell}
            title="No notifications"
            description="You're all caught up! New notifications will appear here."
          />
        ) : (
          <div className="space-y-3">
            {notifications.map((notification) => {
              const Icon = getNotificationIcon(notification.type);
              return (
                <Card
                  key={notification.id}
                  className={`p-4 transition-colors ${
                    !notification.isRead ? 'bg-primary-50 border-primary-200' : ''
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div
                      className={`p-2 rounded-lg ${
                        !notification.isRead
                          ? 'bg-primary-100 text-primary-600'
                          : 'bg-gray-100 text-gray-500'
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3
                            className={`font-medium ${
                              !notification.isRead ? 'text-gray-900' : 'text-gray-700'
                            }`}
                          >
                            {notification.title}
                          </h3>
                          <p className="text-sm text-gray-600 mt-1">
                            {notification.message}
                          </p>
                          <p className="text-xs text-gray-400 mt-2">
                            {formatRelativeTime(notification.createdAt)}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 ml-4">
                          {!notification.isRead && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => markAsRead.mutate(notification.id)}
                              isLoading={markAsRead.isPending}
                            >
                              <Check className="h-4 w-4" />
                            </Button>
                          )}
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => deleteNotification.mutate(notification.id)}
                            className="text-gray-400 hover:text-red-600"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

