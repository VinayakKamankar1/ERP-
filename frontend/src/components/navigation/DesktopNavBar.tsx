import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronDown, ChevronRight } from 'lucide-react'
import { SUPER_ADMIN_NAVIGATION } from '@/config/navigation'
import type { NavCategoryKey, NavigationMatch } from '@/types/navigation'

interface DesktopNavBarProps {
  activeMatch: NavigationMatch
}

export function DesktopNavBar({ activeMatch }: DesktopNavBarProps) {
  const navigate = useNavigate()
  const navRef = useRef<HTMLElement>(null)
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const [openCategoryKey, setOpenCategoryKey] = useState<NavCategoryKey | null>(
    null,
  )
  const [openParentId, setOpenParentId] = useState<string | null>(null)

  const clearCloseTimer = () => {
    if (closeTimerRef.current !== null) {
      clearTimeout(closeTimerRef.current)
      closeTimerRef.current = null
    }
  }

  const scheduleClose = () => {
    clearCloseTimer()
    closeTimerRef.current = setTimeout(() => {
      setOpenCategoryKey(null)
      setOpenParentId(null)
    }, 120)
  }

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        clearCloseTimer()
        setOpenCategoryKey(null)
        setOpenParentId(null)
      }
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        clearCloseTimer()
        setOpenCategoryKey(null)
        setOpenParentId(null)
      }
    }

    document.addEventListener('mousedown', handleOutsideClick)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      clearCloseTimer()
      document.removeEventListener('mousedown', handleOutsideClick)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [])

  const handleCategoryHoverEnter = (key: NavCategoryKey) => {
    clearCloseTimer()
    if (openCategoryKey !== key) {
      setOpenCategoryKey(key)
      setOpenParentId(null)
    }
  }

  const handleToggleCategory = (key: NavCategoryKey) => {
    clearCloseTimer()
    if (openCategoryKey === key) {
      setOpenCategoryKey(null)
      setOpenParentId(null)
    } else {
      setOpenCategoryKey(key)
      setOpenParentId(null)
    }
  }

  const handleNavigate = (path: string) => {
    clearCloseTimer()
    setOpenCategoryKey(null)
    setOpenParentId(null)
    navigate(path)
  }

  const handleCategoryKeyDown = (
    event: ReactKeyboardEvent<HTMLButtonElement>,
    key: NavCategoryKey,
  ) => {
    if (event.key === 'ArrowDown' && openCategoryKey !== key) {
      event.preventDefault()
      clearCloseTimer()
      setOpenCategoryKey(key)
      setOpenParentId(null)
    } else if (event.key === 'Escape' && openCategoryKey === key) {
      event.preventDefault()
      clearCloseTimer()
      setOpenCategoryKey(null)
      setOpenParentId(null)
    }
  }

  const handleSubmenuParentKeyDown = (
    event: ReactKeyboardEvent<HTMLButtonElement>,
    parentId: string,
  ) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault()
      setOpenParentId(parentId)
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault()
      setOpenParentId(null)
    }
  }

  return (
    <nav
      ref={navRef}
      aria-label="Primary ERP navigation"
      className="hidden lg:block w-full bg-[#dce7d8] border-b border-[#d5dde0] relative z-20"
    >
      <div className="w-full max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-8">
        <ul className="grid grid-cols-5 items-stretch divide-x divide-[#c6d4c0]">
          {SUPER_ADMIN_NAVIGATION.map((category, categoryIndex) => {
            const CategoryIcon = category.icon
            const isActiveCategory = activeMatch.category.key === category.key
            const isOpen = openCategoryKey === category.key
            const alignRight = categoryIndex === SUPER_ADMIN_NAVIGATION.length - 1
            const flipNestedLeft = categoryIndex >= 3

            return (
              <li
                key={category.key}
                className="relative"
                onMouseEnter={() => handleCategoryHoverEnter(category.key)}
                onMouseLeave={scheduleClose}
              >
                <button
                  type="button"
                  onClick={() => handleToggleCategory(category.key)}
                  onKeyDown={(e) => handleCategoryKeyDown(e, category.key)}
                  aria-haspopup="menu"
                  aria-expanded={isOpen}
                  aria-current={isActiveCategory ? 'true' : undefined}
                  className={`rounded-none w-full h-12 px-3 xl:px-4 flex items-center justify-center gap-2.5 text-xs lg:text-[13px] font-bold uppercase tracking-[0.06em] whitespace-nowrap border-b-[3px] transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#1b263b] ${
                    isActiveCategory
                      ? 'border-[#1b263b] text-[#ffffff] bg-[#3a5a40]'
                      : isOpen
                        ? 'border-[#3a5a40] text-[#ffffff] bg-[#314d36]'
                        : 'border-transparent text-[#1b263b] hover:bg-[#3a5a40]/15'
                  }`}
                >
                  <CategoryIcon
                    className={`w-4 h-4 shrink-0 ${
                      isActiveCategory || isOpen ? 'text-[#ffffff]' : 'text-[#3a5a40]'
                    }`}
                    aria-hidden="true"
                  />
                  <span className="leading-none">{category.label}</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 shrink-0 transition-transform duration-200 ${
                      isActiveCategory || isOpen ? 'text-[#dce7d8]' : 'text-[#5d6b7f]'
                    } ${isOpen ? 'rotate-180' : ''}`}
                    aria-hidden="true"
                  />
                </button>

                {isOpen && (
                  <div
                    role="menu"
                    aria-label={`${category.label} submenu`}
                    onMouseEnter={clearCloseTimer}
                    className={`absolute top-full mt-0 w-full min-w-[260px] rounded-none bg-[#ffffff] border border-[#d5dde0] shadow-sm z-30 erp-dropdown-in ${
                      alignRight ? 'right-0' : 'left-0'
                    }`}
                  >
                    <div className="px-4 py-2 bg-[#3a5a40] border-b border-[#314d36]">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#ffffff]">
                        {category.label} Modules
                      </span>
                    </div>

                    <ul>
                      {category.items.map((item) => {
                        const ItemIcon = item.icon
                        const hasChildren = Boolean(
                          item.children && item.children.length > 0,
                        )
                        const isItemActive = activeMatch.item.id === item.id
                        const isChildMenuOpen = openParentId === item.id

                        return (
                          <li
                            key={item.id}
                            className="relative border-b border-[#e5e7eb] last:border-b-0"
                            onMouseEnter={() => {
                              clearCloseTimer()
                              setOpenParentId(hasChildren ? item.id : null)
                            }}
                          >
                            {hasChildren ? (
                              <>
                                <button
                                  type="button"
                                  role="menuitem"
                                  aria-haspopup="menu"
                                  aria-expanded={isChildMenuOpen}
                                  onClick={() =>
                                    setOpenParentId(
                                      isChildMenuOpen ? null : item.id,
                                    )
                                  }
                                  onKeyDown={(e) =>
                                    handleSubmenuParentKeyDown(e, item.id)
                                  }
                                  className={`w-full text-left px-4 py-2.5 flex items-center justify-between gap-2 text-xs font-bold transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#3a5a40] ${
                                    isItemActive
                                      ? 'bg-[#dce7d8]/75 text-[#3a5a40] border-l-2 border-l-[#3a5a40]'
                                      : isChildMenuOpen
                                        ? 'bg-[#edf1ef] text-[#1b263b]'
                                        : 'text-[#1b263b] hover:bg-[#edf1ef]'
                                  }`}
                                >
                                  <span className="flex items-center gap-2.5 min-w-0">
                                    <ItemIcon
                                      className="w-4 h-4 text-[#3a5a40] shrink-0"
                                      aria-hidden="true"
                                    />
                                    <span className="truncate">{item.label}</span>
                                  </span>
                                  <ChevronRight
                                    className={`w-3.5 h-3.5 text-[#5d6b7f] shrink-0 transition-transform duration-150 ${
                                      isChildMenuOpen
                                        ? 'translate-x-0.5 text-[#3a5a40]'
                                        : ''
                                    }`}
                                    aria-hidden="true"
                                  />
                                </button>

                                {isChildMenuOpen && item.children && (
                                  <div
                                    role="menu"
                                    aria-label={`${item.label} nested submenu`}
                                    onMouseEnter={clearCloseTimer}
                                    className={`absolute top-0 w-64 rounded-none bg-[#ffffff] border border-[#d5dde0] shadow-sm z-40 erp-dropdown-in ${
                                      flipNestedLeft ? 'right-full' : 'left-full'
                                    }`}
                                  >
                                    <div className="px-4 py-2 bg-[#1b263b] border-b border-[#1b263b]">
                                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#ffffff]">
                                        {item.label}
                                      </span>
                                    </div>
                                    <ul>
                                      {item.children.map((child) => {
                                        const ChildIcon = child.icon
                                        const isChildActive =
                                          activeMatch.child?.id === child.id
                                        return (
                                          <li
                                            key={child.id}
                                            className="border-b border-[#e5e7eb] last:border-b-0"
                                          >
                                            <button
                                              type="button"
                                              role="menuitem"
                                              aria-current={
                                                isChildActive
                                                  ? 'page'
                                                  : undefined
                                              }
                                              onClick={() =>
                                                handleNavigate(child.path)
                                              }
                                              className={`w-full text-left pl-5 pr-4 py-2.5 flex items-center gap-2.5 text-xs font-bold transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#3a5a40] ${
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
                                          </li>
                                        )
                                      })}
                                    </ul>
                                  </div>
                                )}
                              </>
                            ) : (
                              <button
                                type="button"
                                role="menuitem"
                                aria-current={isItemActive ? 'page' : undefined}
                                onClick={() =>
                                  item.path && handleNavigate(item.path)
                                }
                                className={`w-full text-left px-4 py-2.5 flex items-center gap-2.5 text-xs font-bold transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#3a5a40] ${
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
                          </li>
                        )
                      })}
                    </ul>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      </div>
    </nav>
  )
}
