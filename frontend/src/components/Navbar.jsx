import React, { useContext, useState } from 'react'
import { BookA, BookOpen, LogOut, Menu, ShieldUser, User } from 'lucide-react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from '@/components/ui/sheet'
import { UserContext } from '@/context/userContext'
import { toast } from 'sonner'
import ModeToggle from '@/components/ModeToggle'
import { userApi } from '@/api/axios'

function Navbar() {
    const [open, setOpen] = useState(false)
    const navigate = useNavigate()
    const context = useContext(UserContext)
    const user = context?.user || null
    const setUser = context?.setUser || (() => { })

    const getUserInitials = () => {
        if (user?.username) return user.username.charAt(0).toUpperCase()
        if (user?.email) return user.email.charAt(0).toUpperCase()
        return 'U'
    }

    const logoutHandler = async () => {
        try {
            const res = await userApi.post(`/logout`, {}, {})
            if (res.data.success) {
                setUser(null)
                setOpen(false)
                toast.success('Logged out successfully!!')
                localStorage.clear()
                navigate('/login')
            }
        } catch (error) {
            console.error(error)
            toast.error('Something went wrong during logout.')
        }
    }

    const navLinks = [
        { to: '/', label: '🏚️ Home', end: true },
        ...(user ? [{ to: '/to-notes', label: '📝 Notes' }] : []),
        { to: '/features', label: '🪶 Features' },
        { to: '/about', label: '❓ About' },
    ]

    const navLinkClasses = ({ isActive }) =>
        `px-3 py-2 rounded-lg transition-all duration-200 flex items-center gap-1.5 ${isActive
            ? 'bg-green-100 text-green-700 font-semibold dark:bg-green-900/40 dark:text-green-400'
            : 'text-slate-700 hover:text-green-600 hover:bg-slate-100/70 dark:text-slate-200 dark:hover:text-green-400 dark:hover:bg-slate-800/60'
        }`

    const renderUserDropdown = () => (
        <DropdownMenu>
            <DropdownMenuTrigger className="relative h-9 w-9 sm:h-10 sm:w-10 rounded-full cursor-pointer focus:outline-none flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors select-none">
                <Avatar className="h-9 w-9 sm:h-10 sm:w-10 pointer-events-none">
                    <AvatarImage src={user?.profilePicture} alt="Profile" />
                    <AvatarFallback className="bg-green-600 text-white font-semibold text-sm uppercase">
                        {getUserInitials()}
                    </AvatarFallback>
                </Avatar>
            </DropdownMenuTrigger>

            <DropdownMenuContent className="w-56 mt-2 z-50" align="end">
                <DropdownMenuGroup>
                    <DropdownMenuLabel className="font-normal">
                        <div className="flex flex-col space-y-1">
                            <p className="text-sm font-medium leading-none">My Account</p>
                            <p className="text-xs leading-none text-muted-foreground mt-1">
                                {user?.email || 'Active User'}
                            </p>
                        </div>
                    </DropdownMenuLabel>
                </DropdownMenuGroup>

                <DropdownMenuSeparator />

                <DropdownMenuGroup>
                    <DropdownMenuItem
                        className="cursor-pointer gap-2"
                        onClick={() => navigate('/profile')}
                    >
                        <User className="h-4 w-4" />
                        <span>Profile</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem
                        className="cursor-pointer gap-2"
                        onClick={() => navigate('/admin')}
                    >
                        <ShieldUser className="h-4 w-4" />
                        <span>Admin Dashboard</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem
                        className="cursor-pointer gap-2"
                        onClick={() => navigate('/to-notes')}
                    >
                        <BookA className="h-4 w-4" />
                        <span>Notes</span>
                    </DropdownMenuItem>
                </DropdownMenuGroup>

                <DropdownMenuSeparator />

                <DropdownMenuItem
                    onClick={logoutHandler}
                    className="cursor-pointer text-rose-600 focus:text-rose-700 focus:bg-rose-50 dark:focus:bg-rose-950/50 gap-2"
                >
                    <LogOut className="h-4 w-4" />
                    <span>Log Out</span>
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    )

    return (
        <nav className="sticky top-0 left-0 w-full px-4 py-2.5 z-50 bg-background/10 backdrop-blur-sm border-b">
            <div className="max-w-7xl mx-auto flex justify-between items-center h-11 sm:h-12">
                {/* Logo Section */}
                <Link
                    to="/"
                    className="flex gap-2 items-center hover:opacity-90 transition-opacity shrink-0"
                >
                    <BookOpen className="h-6 w-6 text-green-700 dark:text-green-500" />
                    <span className="font-bold text-xl text-slate-900 ">
                        <span className="text-green-600 dark:text-green-500">Notes</span>App
                    </span>
                </Link>

                {/* Desktop Links + Actions */}
                <div className="hidden sm:flex items-center gap-4">
                    <ul className="flex items-center gap-2 text-sm font-medium">
                        {navLinks.map((link) => (
                            <li key={link.to}>
                                <NavLink to={link.to} end={link.end} className={navLinkClasses}>
                                    {link.label}
                                </NavLink>
                            </li>
                        ))}
                    </ul>

                    <ModeToggle />

                    {user ? (
                        renderUserDropdown()
                    ) : (
                        <div className="flex items-center gap-2 text-sm font-medium">
                            <NavLink
                                to="/login"
                                className={({ isActive }) =>
                                    `px-3 py-1.5 rounded-lg transition-colors ${isActive
                                        ? 'bg-green-100 text-green-700 font-semibold dark:bg-green-900/40 dark:text-green-400'
                                        : 'text-slate-700 hover:text-green-600 dark:text-slate-200 dark:hover:text-green-400'
                                    }`
                                }
                            >
                                Log In
                            </NavLink>
                            <Link
                                to="/signup"
                                className="bg-green-600 text-white hover:bg-green-500 px-3 py-1.5 rounded-lg transition-colors"
                            >
                                Sign Up
                            </Link>
                        </div>
                    )}
                </div>

                {/* Mobile Actions: Theme Toggle + Avatar (if logged in) + Hamburger Drawer */}
                <div className="flex items-center gap-2 sm:hidden">
                    <ModeToggle />
                    {user && renderUserDropdown()}

                    <Sheet open={open} onOpenChange={setOpen}>
                        {/* Note: Use `asChild` for standard Radix Shadcn, or `render={...}` if this project uses Base UI */}
                        <SheetTrigger
                            render={
                                <Button variant="outline" size="icon" aria-label="Open menu">
                                    <Menu className="h-5 w-5" />
                                </Button>
                            }
                        />

                        <SheetContent side="right" className="w-64 bg-background border-border">
                            <SheetHeader className="text-left border-b border-border pb-4">
                                <SheetTitle className="flex items-center gap-2 text-slate-900 ">
                                    <BookOpen className="h-5 w-5 text-green-700 dark:text-green-500" />
                                    <span>
                                        <span className="text-green-600 dark:text-green-500">Notes</span>App
                                    </span>
                                </SheetTitle>
                                <SheetDescription className="sr-only">
                                    Mobile navigation links
                                </SheetDescription>
                            </SheetHeader>

                            <ul className="flex flex-col gap-2 mt-6 text-base font-medium">
                                {navLinks.map((link) => (
                                    <li key={link.to}>
                                        <NavLink
                                            to={link.to}
                                            end={link.end}
                                            className={navLinkClasses}
                                            onClick={() => setOpen(false)}
                                        >
                                            {link.label}
                                        </NavLink>
                                    </li>
                                ))}
                            </ul>

                            {/* Show Login / Signup buttons inside drawer when logged out and also shows logout option when logged in */}
                            {!user ? (
                                <div className="flex flex-col gap-2 m-6 pt-6 border-t border-border text-sm font-medium">
                                    <Link
                                        to="/login"
                                        onClick={() => setOpen(false)}
                                        className="w-full text-center px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                                    >
                                        Log In
                                    </Link>
                                    <Link
                                        to="/signup"
                                        onClick={() => setOpen(false)}
                                        className="w-full text-center bg-green-600 text-white hover:bg-green-500 px-3 py-2 rounded-lg transition-colors"
                                    >
                                        Sign Up
                                    </Link>
                                </div>
                            ) : (
                                <div className="flex flex-col gap-2 m-6 pt-6 border-t border-border text-sm font-medium">
                                    <div
                                        onClick={logoutHandler}
                                        className="flex cursor-pointer text-rose-600 focus:text-rose-700 focus:bg-rose-50 dark:focus:bg-rose-950/50 gap-2"
                                    >
                                        <LogOut className="h-4 w-4" />
                                        <span>Log Out</span>
                                    </div>
                                </div>
                            )}
                        </SheetContent>
                    </Sheet>
                </div>
            </div>
        </nav>
    )
}

export default Navbar
