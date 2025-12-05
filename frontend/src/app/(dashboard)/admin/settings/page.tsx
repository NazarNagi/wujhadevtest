'use client';

import { useState } from 'react';
import { Settings, Bell, Shield, Globe, DollarSign, Save } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

export default function AdminSettingsPage() {
  const [activeTab, setActiveTab] = useState('general');

  const tabs = [
    { id: 'general', label: 'General', icon: Settings },
    { id: 'platform', label: 'Platform', icon: DollarSign },
    { id: 'security', label: 'Security', icon: Shield },
    { id: 'notifications', label: 'Notifications', icon: Bell },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Admin Settings</h1>
          <p className="mt-1 text-gray-500">
            Configure platform settings
          </p>
        </div>

        <div className="flex flex-col lg:flex-row gap-6">
          {/* Sidebar */}
          <div className="lg:w-64 flex-shrink-0">
            <Card className="p-2">
              <nav className="space-y-1">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                      activeTab === tab.id
                        ? 'bg-red-50 text-red-700'
                        : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <tab.icon className="h-5 w-5" />
                    {tab.label}
                  </button>
                ))}
              </nav>
            </Card>
          </div>

          {/* Content */}
          <div className="flex-1">
            {activeTab === 'general' && (
              <Card>
                <CardHeader>
                  <CardTitle>General Settings</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="form-group">
                    <label className="form-label">Platform Name</label>
                    <Input defaultValue="Wujha" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Support Email</label>
                    <Input defaultValue="support@wujha.com" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Support Phone</label>
                    <Input defaultValue="+966 11 000 0000" />
                  </div>
                  <Button leftIcon={<Save className="h-4 w-4" />}>Save Changes</Button>
                </CardContent>
              </Card>
            )}

            {activeTab === 'platform' && (
              <Card>
                <CardHeader>
                  <CardTitle>Platform Settings</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="form-group">
                    <label className="form-label">Platform Fee (%)</label>
                    <Input type="number" defaultValue="15" />
                    <p className="mt-1 text-xs text-gray-500">
                      Percentage charged on each booking
                    </p>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Minimum Withdrawal (SAR)</label>
                    <Input type="number" defaultValue="100" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Maximum Withdrawal (SAR)</label>
                    <Input type="number" defaultValue="50000" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Free Cancellation Period (hours)</label>
                    <Input type="number" defaultValue="24" />
                  </div>
                  <Button leftIcon={<Save className="h-4 w-4" />}>Save Changes</Button>
                </CardContent>
              </Card>
            )}

            {activeTab === 'security' && (
              <Card>
                <CardHeader>
                  <CardTitle>Security Settings</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="p-4 rounded-lg border border-gray-200">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-900">Require 2FA for Admins</p>
                        <p className="text-sm text-gray-500">Force all admins to use two-factor authentication</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" className="sr-only peer" defaultChecked />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-red-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-600"></div>
                      </label>
                    </div>
                  </div>
                  <div className="p-4 rounded-lg border border-gray-200">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-900">Session Timeout</p>
                        <p className="text-sm text-gray-500">Auto-logout after inactivity</p>
                      </div>
                      <select className="rounded-lg border border-gray-200 px-4 py-2">
                        <option>30 minutes</option>
                        <option>1 hour</option>
                        <option>2 hours</option>
                        <option>4 hours</option>
                      </select>
                    </div>
                  </div>
                  <Button leftIcon={<Save className="h-4 w-4" />}>Save Changes</Button>
                </CardContent>
              </Card>
            )}

            {activeTab === 'notifications' && (
              <Card>
                <CardHeader>
                  <CardTitle>Notification Settings</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {[
                    { id: 'new_guides', label: 'New guide applications', desc: 'Get notified of pending approvals' },
                    { id: 'withdrawals', label: 'Withdrawal requests', desc: 'Get notified of pending withdrawals' },
                    { id: 'reports', label: 'Content reports', desc: 'Get notified of reported reviews' },
                    { id: 'errors', label: 'System errors', desc: 'Get notified of critical errors' },
                  ].map((item) => (
                    <div key={item.id} className="flex items-center justify-between p-4 rounded-lg border border-gray-200">
                      <div>
                        <p className="font-medium text-gray-900">{item.label}</p>
                        <p className="text-sm text-gray-500">{item.desc}</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" className="sr-only peer" defaultChecked />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-red-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-600"></div>
                      </label>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

