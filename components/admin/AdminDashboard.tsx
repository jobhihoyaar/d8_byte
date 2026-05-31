'use client'

import { useState } from 'react'
import { Card } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Activity, Users, MessageSquare, Bell, Megaphone } from 'lucide-react'
import AnnouncementManager from './features/AnnouncementManager'
import UserAnalytics from './features/UserAnalytics'
import ChatModeration from './features/ChatModeration'
import UserManagement from './features/UserManagement'
import NotificationCenter from './features/NotificationCenter'
import DashboardStats from './features/DashboardStats'

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('overview')

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Admin Dashboard</h1>
        <p className="text-muted-foreground">Manage your application and monitor activity</p>
      </div>

      {/* Quick Stats */}
      <DashboardStats />

      {/* Main Content */}
      <Card className="p-6">
        <Tabs defaultValue="overview" className="w-full" onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-5 gap-4 bg-transparent p-0">
            <TabsTrigger 
              value="overview" 
              className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
            >
              <Activity className="w-4 h-4 mr-2" />
              Overview
            </TabsTrigger>
            
            <TabsTrigger 
              value="users"
              className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
            >
              <Users className="w-4 h-4 mr-2" />
              Users
            </TabsTrigger>
            
            <TabsTrigger 
              value="chat"
              className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
            >
              <MessageSquare className="w-4 h-4 mr-2" />
              Chat Mod
            </TabsTrigger>
            
            <TabsTrigger 
              value="announcements"
              className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
            >
              <Megaphone className="w-4 h-4 mr-2" />
              Announcements
            </TabsTrigger>
            
            <TabsTrigger 
              value="notifications"
              className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
            >
              <Bell className="w-4 h-4 mr-2" />
              Notifications
            </TabsTrigger>
          </TabsList>

          <div className="mt-6">
            <TabsContent value="overview">
              <UserAnalytics />
            </TabsContent>

            <TabsContent value="users">
              <UserManagement />
            </TabsContent>

            <TabsContent value="chat">
              <ChatModeration />
            </TabsContent>

            <TabsContent value="announcements">
              <AnnouncementManager />
            </TabsContent>

            <TabsContent value="notifications">
              <NotificationCenter />
            </TabsContent>
          </div>
        </Tabs>
      </Card>
    </div>
  )
} 