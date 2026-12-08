import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronDown, ChevronRight, GraduationCap, X } from 'lucide-react'
import { SUPER_ADMIN_NAVIGATION } from '@/config/navigation'
import type { AuthUser } from '@/types/auth'
import type { NavCategoryKey, NavigationMatch } from '@/types/navigation'

interface MobileNavDrawerProps {
  open: boolean
  activeMatch: NavigationMatch
  user: AuthUser | null
  onClose: () => void
}

export function MobileNavDrawer({
  open,
  activeMatch,
  user,
  onClose,
}: MobileNavDrawerProps) {
  const navigate = useNavigate()
  const [expandedCategory, setExpandedCategory] =
    useState<NavCategoryKey | null>(activeMatch.category.key)
  const [expandedParentId, setExpandedParentId] = useState<string | null>(
    activeMatch.child ? activeMatch.item.id : null,
  )

  useEffect(() => {
    if (!open) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [open, onClose])

  if (!open) {
    return null
  }

  const handleNavigate = (path: string) => {
    onClose()
    navigate(path)
  }

  return (
    <div
      className="fixed inset-0 z-50 lg:hidden flex"
      role="dialog"
      aria-modal="true"
      aria-label="Mobile navigation drawer"
    >
      {/* Backdrop */}
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 bg-[#1b263b]/40"
      />

      {/* Slide-in Drawer Panel */}
      <aside className="relative z-10 w-80 max-w-[85vw] h-full bg-[#ffffff] border-r border-[#d5dde0] shadow-lg flex flex-col erp-drawer-in">
        <div className="px-4 py-3.5 bg-[#3a5a40] border-b border-[#314d36] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="rounded-none w-8 h-8 bg-[#1b263b] text-[#ffffff] border border-[#588157] flex items-center justify-center">
              <GraduationCap className="w-4 h-4" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#ffffff]">
                COLLEGE ERP
              </p>
              <p className="text-[11px] font-normal text-[#dce7d8]">
                Navigation Menu
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close mobile drawer"
            className="rounded-none bg-[#314d36] border border-[#588157] p-1.5 text-[#ffffff] hover:bg-[#1b263b] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#ffffff]"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <nav
          aria-label="Mobile ERP navigation"
          className="flex-1 overflow-y-auto divide-y divide-[#e5e7eb]"
        >
          {SUPER_ADMIN_NAVIGATION.map((category) => {
            const CategoryIcon = category.icon
            const isCategoryExpanded = expandedCategory === category.key
            const isActiveCategory = activeMatch.category.key === category.key

            return (
              <div key={category.key}>
                <button
                  type="button"
                  aria-expanded={isCategoryExpanded}
                  onClick={() =>
                    setExpandedCategory(isCategoryExpanded ? null : category.key)
                  }
                  className={`w-full px-4 py-3 flex items-center justify-between text-sm font-bold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#3a5a40] ${
                    isActiveCategory
                      ? 'bg-[#dce7d8]/80 text-[#3a5a40] border-l-4 border-[#3a5a40]'
                      : 'bg-[#f7f9f8] text-[#1b263b] hover:bg-[#edf1ef]'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <CategoryIcon
                      className="w-4 h-4 text-[#3a5a40] shrink-0"
                      aria-hidden="true"
                    />
                    <span>{category.label}</span>
                  </span>
                  {isCategoryExpanded ? (
                    <ChevronDown
                      className="w-4 h-4 text-[#5d6b7f]"
                      aria-hidden="true"
                    />
                  ) : (
                    <ChevronRight
                      className="w-4 h-4 text-[#5d6b7f]"
                      aria-hidden="true"
                    />
                  )}
                </button>

                {isCategoryExpanded && (
                  <div className="bg-[#ffffff] border-t border-[#e5e7eb]">
                    {category.items.map((item) => {
                      const ItemIcon = item.icon
                      const hasChildren = Boolean(
                        item.children && item.children.length > 0,
                      )
                      const isParentExpanded = expandedParentId === item.id
                      const isItemActive = activeMatch.item.id === item.id

                      return (
                        <div
                          key={item.id}
                          className="border-b border-[#e5e7eb] last:border-b-0"
                        >
                          {hasChildren ? (
                            <>
                              <button
                                type="button"
                                aria-expanded={isParentExpanded}
                                onClick={() =>
                                  setExpandedParentId(
                                    isParentExpanded ? null : item.id,
                                  )
                                }
                                className={`w-full pl-8 pr-4 py-2.5 flex items-center justify-between text-xs font-bold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#3a5a40] ${
                                  isItemActive
                                    ? 'bg-[#dce7d8]/50 text-[#3a5a40]'
                                    : 'text-[#1b263b] hover:bg-[#edf1ef]'
                                }`}
                              >
                                <span className="flex items-center gap-2.5">
                                  <ItemIcon
                                    className="w-4 h-4 text-[#3a5a40] shrink-0"
                                    aria-hidden="true"
                                  />
                                  <span>{item.label}</span>
                                </span>
                                {isParentExpanded ? (
                                  <ChevronDown
                                    className="w-3.5 h-3.5 text-[#5d6b7f]"
                                    aria-hidden="true"
                                  />
                                ) : (
                                  <ChevronRight
                                    className="w-3.5 h-3.5 text-[#5d6b7f]"
                                    aria-hidden="true"
                                  />
                                )}
                              </button>

                              {isParentExpanded && item.children && (
                                <div className="bg-[#f7f9f8] border-t border-[#e5e7eb] pl-8">
                                  <div className="border-l border-[#d5dde0]">
                                    {item.children.map((child) => {
                                      const ChildIcon = child.icon
                                      const isChildActive =
                                        activeMatch.child?.id === child.id
                                      return (
                                        <button
                                          key={child.id}
                                          type="button"
                                          onClick={() =>
                                            handleNavigate(child.path)
                                          }
                                          className={`w-full pl-4 pr-4 py-2 flex items-center gap-2.5 text-xs font-bold border-b border-[#e5e7eb] last:border-b-0 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#3a5a40] ${
                                            isChildActive
                                              ? 'bg-[#dce7d8] text-[#3a5a40] border-l-2 border-l-[#3a5a40]'
                                              : 'text-[#1b263b] hover:bg-[#edf1ef]'
                                          }`}
                                        >
                                          <ChildIcon
                                            className="w-4 h-4 text-[#3a5a40] shrink-0"
                                            aria-hidden="true"
                                          />
                                          <span>{child.label}</span>
                                        </button>
                                      )
                                    })}
                                  </div>
                                </div>
                              )}
                            </>
                          ) : (
                            <button
                              type="button"
                              onClick={() =>
                                item.path && handleNavigate(item.path)
                              }
                              className={`w-full pl-8 pr-4 py-2.5 flex items-center gap-2.5 text-xs font-bold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#3a5a40] ${
                                isItemActive
                                  ? 'bg-[#dce7d8] text-[#3a5a40] border-l-2 border-l-[#3a5a40]'
                                  : 'text-[#1b263b] hover:bg-[#edf1ef]'
                              }`}
                            >
                              <ItemIcon
                                className="w-4 h-4 text-[#3a5a40] shrink-0"
                                aria-hidden="true"
                              />
                              <span>{item.label}</span>
                            </button>
                          )}
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            )
          })}
        </nav>

        {user && (
          <div className="px-4 py-3 bg-[#f7f9f8] border-t border-[#e5e7eb]">
            <p className="text-xs font-bold text-[#1b263b] truncate">
              {user.name}
            </p>
            <p className="text-[11px] font-normal text-[#5d6b7f] truncate">
              {user.email}
            </p>
          </div>
        )}
      </aside>
    </div>
  )
}
