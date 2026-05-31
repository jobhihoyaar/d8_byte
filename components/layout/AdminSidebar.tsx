"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { 
  LayoutDashboard,
  ChevronLeft,
  ChevronRight,
  Clock,
  Users,
  MapPin,
  Activity,
  Settings,
  LogOut,
  Crown,
  BarChart,
  Megaphone,
  AlertTriangle,
  ClipboardList,
  MessageSquare,
  User,
  Bell,
  FileText,
  Shield
} from "lucide-react"

interface NavigationItem {
  name: string
  href: string
  icon: any
  isNew?: boolean
  component?: React.ComponentType<any>
}

interface NavigationSection {
  section: string
  items: NavigationItem[]
}

interface AdminSidebarProps {
  collapsed: boolean
  onCollapse: (collapsed: boolean) => void
}

const navigation: NavigationSection[] = [
  {
    section: "Overview",
    items: [
      {
        name: "Dashboard",
        href: "/admin",
        icon: LayoutDashboard
      }
    ]
  },
  {
    section: "User Management",
    items: [
      {
        name: "All Users",
        href: "/admin/users",
        icon: Users
      },
    ]
  },
  {
    section: "Content Management",
    items: [
      {
        name: "MBTI Tests",
        href: "/admin/mbti-tests",
        icon: ClipboardList
      },
      {
        name: "Announcements",
        href: "/admin/announcements",
        icon: Megaphone
      },
      {
        name: "Messages",
        href: "/admin/messages",
        icon: MessageSquare
      }
    ]
  },
  {
    section: "Analytics",
    items: [
      {
        name: "User Distribution",
        href: "/admin/distribution",
        icon: BarChart
      },
      {
        name: "Location Insights",
        href: "/admin/locations",
        icon: MapPin
      },
    ]
  },
]

export default function AdminSidebar({ collapsed, onCollapse }: AdminSidebarProps) {
  const pathname = usePathname()

  return (
    <div className={`fixed left-0 top-0 h-screen bg-black/95 backdrop-blur-lg border-r border-white/10 transition-all duration-300 ${collapsed ? 'w-16' : 'w-64'}`}>
      <div className="flex flex-col h-full">
        {/* Collapse Button */}
        <div className="flex justify-end p-4">
          <button
            onClick={() => onCollapse(!collapsed)}
            className="p-2 rounded-lg hover:bg-white/10 transition-colors"
          >
            {collapsed ? (
              <ChevronRight className="w-5 h-5 text-white/60" />
            ) : (
              <ChevronLeft className="w-5 h-5 text-white/60" />
            )}
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-2">
          <ul className="space-y-2">
            {navigation.map((group) => (
              <li key={group.section}>
                {!collapsed && (
                  <h3 className="px-4 text-xs font-semibold text-white/40 uppercase tracking-wider mb-1">
                    {group.section}
                  </h3>
                )}
                <div className="space-y-0.5">
                  {group.items.map((item) => {
                    const isActive = pathname === item.href
                    return (
                      <Link
                        key={item.name}
                        href={item.href}
                        className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                          isActive
                            ? "bg-[#fe3e00] text-white"
                            : "text-white/60 hover:bg-white/10 hover:text-white"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <item.icon className="w-5 h-5 flex-shrink-0" />
                          {!collapsed && (
                            <span className="text-sm font-medium truncate">{item.name}</span>
                          )}
                          {!collapsed && item.isNew && (
                            <span className="ml-auto px-1.5 py-0.5 rounded-full text-[10px] font-medium bg-[#fe3e00] text-white whitespace-nowrap">
                              New
                            </span>
                          )}
                        </div>
                      </Link>
                    )
                  })}
                </div>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </div>
  )
}
