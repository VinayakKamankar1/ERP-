import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Bell,
  ChevronDown,
  ChevronRight,
  GraduationCap,
  LogOut,
  Menu,
  Search,
  User as UserIcon,
  X,
} from 'lucide-react'
import { getSearchableNavigationEntries } from '@/config/navigation'
import type { AuthUser } from '@/types/auth'
import type { BreadcrumbItem } from '@/types/navigation'

interface TopUtilityBarProps {
  pageTitle: string
  breadcrumbs: BreadcrumbItem[]
  user: AuthUser | null
  mobileMenuOpen: boolean
  onToggleMobileMenu: () => void
  onLogout: () => Promise<void>
}

function getUserInitials(name: string | undefined): string {
  if (!name) return ''
  const parts = name
    .trim()
    .split(/\s+/)
    .filter((part) => !part.endsWith('.'))
  if (parts.length === 0) return name.trim().charAt(0).toUpperCase()
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase()
  return (
    parts[0].charAt(0) + parts[parts.length - 1].charAt(0)
  ).toUpperCase()
}

export function TopUtilityBar({
  pageTitle,
  breadcrumbs,
  user,
  mobileMenuOpen,
  onToggleMobileMenu,
  onLogout,
}: TopUtilityBarProps) {
  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [signingOut, setSigningOut] = useState(false)

  const searchRef = useRef<HTMLDivElement>(null)
  const notificationsRef = useRef<HTMLDivElement>(null)
  const profileRef = useRef<HTMLDivElement>(null)

  const searchableEntries = useMemo(() => getSearchableNavigationEntries(), [])

  const filteredEntries = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    if (!query) return []
    return searchableEntries.filter(
      (entry) =>
        entry.label.toLowerCase().includes(query) ||
        entry.categoryLabel.toLowerCase().includes(query),
    )
  }, [searchQuery, searchableEntries])

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      const target = event.target as Node
      if (searchRef.current && !searchRef.current.contains(target)) {
        setSearchOpen(false)
      }
      if (
        notificationsRef.current &&
        !notificationsRef.current.contains(target)
      ) {
        setNotificationsOpen(false)
      }
      if (profileRef.current && !profileRef.current.contains(target)) {
        setProfileOpen(false)
      }
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSearchOpen(false)
        setNotificationsOpen(false)
        setProfileOpen(false)
      }
    }

    document.addEventListener('mousedown', handleOutsideClick)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [])

  const handleSelectSearchResult = (path: string) => {
    setSearchQuery('')
    setSearchOpen(false)
    navigate(path)
  }

  const handleSignOut = async () => {
    setSigningOut(true)
    try {
      await onLogout()
    } finally {
      setSigningOut(false)
      setProfileOpen(false)
    }
  }

  const primaryRole = user?.roles[0] ?? 'Super Admin'
  const initials = getUserInitials(user?.name)
  const unreadNotificationCount = 0

  return (
    <header className="w-full bg-[#ffffff] border-t-4 border-t-[#3a5a40] border-b border-[#e5e7eb] relative z-30">
      <div className="w-full max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-8 min-h-[68px] py-3 flex items-center justify-between gap-4 sm:gap-6 lg:gap-10">
        {/* Left: Branding + Page Title & Breadcrumb */}
        <div className="flex items-center gap-4 sm:gap-5 lg:gap-6 min-w-0 flex-1">
          <button
            type="button"
            onClick={onToggleMobileMenu}
            aria-label={
              mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'
            }
            aria-expanded={mobileMenuOpen}
            className="lg:hidden rounded-none bg-[#f7f9f8] border border-[#d5dde0] h-10 w-10 flex items-center justify-center text-[#1b263b] hover:bg-[#edf1ef] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#3a5a40] shrink-0 transition-colors"
          >
            {mobileMenuOpen ? (
              <X className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Menu className="w-4 h-4" aria-hidden="true" />
            )}
          </button>

          <Link
            to="/super-admin"
            className="flex items-center gap-3 rounded-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#3a5a40] shrink-0 group"
          >
            <span className="rounded-none w-9 h-9 bg-[#3a5a40] text-[#ffffff] border border-[#314d36] flex items-center justify-center shrink-0">
              <GraduationCap className="w-4 h-4" aria-hidden="true" />
            </span>
            <div className="leading-tight">
              <span className="block text-xs sm:text-[13px] font-bold uppercase tracking-[0.16em] text-[#1b263b] group-hover:text-[#3a5a40] transition-colors whitespace-nowrap">
                COLLEGE ERP
              </span>
              <span className="hidden sm:block text-[11px] font-normal text-[#5d6b7f] whitespace-nowrap">
                Administrative Portal
              </span>
            </div>
          </Link>

          <span
            className="hidden sm:block h-8 w-px bg-[#d5dde0] shrink-0"
            aria-hidden="true"
          />

          <div className="min-w-0 flex-1">
            <h1 className="text-base lg:text-lg font-bold text-[#1b263b] truncate leading-snug">
              {pageTitle}
            </h1>
            <nav aria-label="Breadcrumb" className="hidden sm:block mt-0.5">
              <ol className="flex flex-wrap items-center gap-1.5 text-xs font-normal text-[#5d6b7f]">
                {breadcrumbs.map((crumb, index) => {
                  const isLast = index === breadcrumbs.length - 1
                  return (
                    <li
                      key={`${crumb.label}-${index}`}
                      className="inline-flex items-center gap-1.5"
                    >
                      {index > 0 && (
                        <ChevronRight
                          className="w-3 h-3 text-[#73808f] shrink-0"
                          aria-hidden="true"
                        />
                      )}
                      {crumb.path && !isLast ? (
                        <Link
                          to={crumb.path}
                          className="hover:text-[#3a5a40] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#3a5a40] whitespace-nowrap"
                        >
                          {crumb.label}
                        </Link>
                      ) : (
                        <span
                          aria-current={isLast ? 'page' : undefined}
                          className={`whitespace-nowrap ${
                            isLast ? 'font-bold text-[#1b263b]' : ''
                          }`}
                        >
                          {crumb.label}
                        </span>
                      )}
                    </li>
                  )
                })}
              </ol>
            </nav>
          </div>
        </div>

        {/* Right: Search, Notifications, Profile */}
        <div className="flex items-center gap-3 sm:gap-4 lg:gap-5 shrink-0">
          {/* Live Module Search */}
          <div ref={searchRef} className="relative hidden md:block w-52 lg:w-64 xl:w-72">
            <div className="relative flex items-center">
              <Search
                className="w-3.5 h-3.5 text-[#73808f] absolute left-3 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value)
                  setSearchOpen(true)
                }}
                onFocus={() => {
                  if (searchQuery.trim()) setSearchOpen(true)
                }}
                aria-label="Search navigation modules"
                placeholder="Search modules..."
                className="rounded-none w-full h-10 bg-[#f7f9f8] border border-[#d5dde0] pl-9 pr-3 text-xs sm:text-sm font-normal text-[#1b263b] placeholder:text-[#73808f] focus:outline-none focus:border-[#3a5a40] transition-colors"
              />
            </div>

            {searchOpen && searchQuery.trim().length > 0 && (
              <div
                role="listbox"
                aria-label="Module search results"
                className="absolute right-0 mt-1.5 w-full rounded-none bg-[#ffffff] border border-[#d5dde0] shadow-sm z-40 erp-dropdown-in max-h-64 overflow-y-auto"
              >
                {filteredEntries.length === 0 ? (
                  <p className="px-4 py-3 text-xs font-normal text-[#5d6b7f]">
                    No matching modules
                  </p>
                ) : (
                  filteredEntries.map((entry) => {
                    const EntryIcon = entry.icon
                    return (
                      <button
                        key={entry.id}
                        type="button"
                        role="option"
                        aria-selected={false}
                        onClick={() => handleSelectSearchResult(entry.path)}
                        className="w-full text-left px-4 py-2.5 flex items-center gap-3 border-b border-[#e5e7eb] last:border-b-0 hover:bg-[#edf1ef] focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#3a5a40] transition-colors"
                      >
                        <EntryIcon
                          className="w-4 h-4 text-[#3a5a40] shrink-0"
                          aria-hidden="true"
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[#1b263b] truncate">
                            {entry.label}
                          </p>
                          <p className="text-[11px] font-normal text-[#5d6b7f] truncate">
                            {entry.categoryLabel}
                          </p>
                        </div>
                      </button>
                    )
                  })
                )}
              </div>
            )}
          </div>

          {/* Notification Bell */}
          <div ref={notificationsRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setNotificationsOpen((prev) => !prev)
                setProfileOpen(false)
              }}
              aria-label="Notifications"
              aria-expanded={notificationsOpen}
              className="rounded-none bg-[#f7f9f8] border border-[#d5dde0] h-10 w-10 sm:w-auto sm:px-3 flex items-center justify-center gap-2 text-[#1b263b] hover:bg-[#edf1ef] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#3a5a40] transition-colors"
            >
              <Bell className="w-4 h-4 text-[#3a5a40] shrink-0" aria-hidden="true" />
              {unreadNotificationCount > 0 && (
                <span className="rounded-none bg-[#dce7d8] text-[#3a5a40] px-1.5 py-0.5 text-[11px] font-bold leading-none">
                  {unreadNotificationCount}
                </span>
              )}
            </button>

            {notificationsOpen && (
              <div className="absolute right-0 mt-1.5 w-64 rounded-none bg-[#ffffff] border border-[#d5dde0] shadow-sm z-40 erp-dropdown-in">
                <div className="px-4 py-2.5 bg-[#1b263b] border-b border-[#1b263b] flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#ffffff]">
                    Notifications
                  </span>
                  {unreadNotificationCount > 0 && (
                    <span className="text-[11px] font-normal text-[#dce7d8]">
                      {unreadNotificationCount} unread
                    </span>
                  )}
                </div>
                <div className="px-4 py-6 text-center">
                  <p className="text-xs font-normal text-[#5d6b7f]">
                    No notifications
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Administrator Profile Section */}
          <div ref={profileRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setProfileOpen((prev) => !prev)
                setNotificationsOpen(false)
              }}
              aria-label="User profile menu"
              aria-expanded={profileOpen}
              className="rounded-none bg-[#f7f9f8] border border-[#d5dde0] h-10 px-2.5 sm:px-3.5 flex items-center gap-3 hover:bg-[#edf1ef] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#3a5a40] transition-colors"
            >
              <span className="rounded-none w-7 h-7 bg-[#3a5a40] text-[#ffffff] border border-[#314d36] flex items-center justify-center text-xs font-bold shrink-0">
                {initials || (
                  <UserIcon className="w-3.5 h-3.5" aria-hidden="true" />
                )}
              </span>
              <div className="hidden sm:block text-left leading-tight">
                <p className="text-xs font-bold text-[#1b263b] truncate max-w-[150px] whitespace-nowrap">
                  {user?.name ?? ''}
                </p>
                <p className="text-[11px] font-normal text-[#5d6b7f] truncate max-w-[150px] whitespace-nowrap">
                  {primaryRole}
                </p>
              </div>
              <ChevronDown
                className={`w-3.5 h-3.5 text-[#5d6b7f] shrink-0 transition-transform duration-150 ${
                  profileOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {profileOpen && (
              <div className="absolute right-0 mt-1.5 w-72 rounded-none bg-[#ffffff] border border-[#d5dde0] shadow-sm z-40 erp-dropdown-in">
                <div className="px-4 py-3.5 border-b border-[#314d36] bg-[#1b263b] flex items-start gap-3">
                  <span className="rounded-none w-9 h-9 bg-[#3a5a40] text-[#ffffff] border border-[#588157] flex items-center justify-center text-xs font-bold shrink-0">
                    {initials || (
                      <UserIcon className="w-4 h-4" aria-hidden="true" />
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-[#ffffff] truncate">
                      {user?.name ?? ''}
                    </p>
                    <p className="text-xs font-normal text-[#d5dde0] truncate mt-0.5">
                      {user?.email ?? ''}
                    </p>
                    <span className="inline-block mt-2 rounded-none bg-[#3a5a40] text-[#ffffff] border border-[#588157] px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider">
                      {primaryRole}
                    </span>
                  </div>
                </div>

                <div className="p-2">
                  <button
                    type="button"
                    disabled={signingOut}
                    onClick={() => void handleSignOut()}
                    className="rounded-none w-full px-3 py-2 flex items-center gap-2.5 text-xs font-bold uppercase tracking-wider text-[#1b263b] hover:bg-[#f2e1de] hover:text-[#8f5048] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#3a5a40] erp-btn-interactive disabled:opacity-60"
                  >
                    <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{signingOut ? 'Signing Out...' : 'Sign Out'}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Compact Breadcrumb Strip on Extra-Small Screens */}
      <div className="sm:hidden border-t border-[#e5e7eb] bg-[#f7f9f8] px-4 py-2">
        <nav aria-label="Mobile breadcrumb">
          <ol className="flex flex-wrap items-center gap-1.5 text-[11px] font-normal text-[#5d6b7f]">
            {breadcrumbs.map((crumb, index) => {
              const isLast = index === breadcrumbs.length - 1
              return (
                <li
                  key={`mobile-${crumb.label}-${index}`}
                  className="inline-flex items-center gap-1"
                >
                  {index > 0 && (
                    <ChevronRight
                      className="w-3 h-3 text-[#73808f]"
                      aria-hidden="true"
                    />
                  )}
                  <span className={isLast ? 'font-bold text-[#1b263b]' : ''}>
                    {crumb.label}
                  </span>
                </li>
              )
            })}
          </ol>
        </nav>
      </div>
    </header>
  )
}
