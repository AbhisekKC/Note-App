import React, { useContext } from 'react'
import { BookA, BookOpen, LogOut, User, ShieldUser } from 'lucide-react'
import { Link, useNavigate, NavLink } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { UserContext } from '@/context/userContext'
import { toast } from 'sonner'
import ModeToggle from '@/components/ModeToggle'
import { userApi } from '@/api/axios'

function Navbar() {
    const navigate = useNavigate()
    const context = useContext(UserContext)
    const user = context?.user || null
    const setUser = context?.setUser || (() => { })

    const getUserInitials = () => {
        if (user?.username) {
            return user.username.charAt(0).toUpperCase();
        }
        if (user?.email) {
            return user.email.charAt(0).toUpperCase();
        }
    }

    const logoutHandler = async () => {
        try {
            const res = await userApi.post(`/logout`, {}, {})
            if (res.data.success) {
                setUser(null)
                toast.success('Logged out successfully!!')
                localStorage.clear()
                navigate('/login')
            }
        } catch (error) {
            console.error(error)
            toast.error('Something went wrong during logout.')
        }
    }

    // Dynamic highlight styling for NavLink
    const navLinkClasses = ({ isActive }) =>
        `px-3 py-1.5 rounded-lg transition-all duration-200 flex items-center gap-1.5 ${
            isActive
                ? 'bg-green-100 text-green-700 font-semibold dark:bg-green-900/40 dark:text-green-400'
                : 'text-slate-700 hover:text-green-600 hover:bg-slate-100/70 dark:text-slate-200 dark:hover:text-green-400 dark:hover:bg-slate-800/60'
        }`

    return (
        <nav className='sticky top-0 left-0 w-full px-4 py-3 z-50 backdrop-blur-sm border-b border-slate-200/50 dark:border-slate-800/50'>
            <div className="max-w-7xl mx-auto px-1 sm:px-4">
                <div className="flex flex-col sm:flex-row justify-between items-center gap-3 sm:gap-0 sm:h-12">

                    {/* Logo Section */}
                    <Link
                        to="/"
                        className="flex gap-2 items-center hover:opacity-90 transition-opacity shrink-0"
                    >
                        <BookOpen className="h-6 w-6 text-green-700 dark:text-green-500" />
                        <span className="font-bold text-xl text-slate-900 dark:text-white">
                            <span className="text-green-600 dark:text-green-500">Notes</span>App
                        </span>
                    </Link>

                    {/* Navigation Links */}
                    <div className="flex flex-wrap justify-center sm:justify-end items-center gap-4 sm:gap-6 w-full sm:w-auto">
                        <ul className="flex items-center gap-2 sm:gap-3 text-sm font-medium">
                            <li>
                                <NavLink to="/" end className={navLinkClasses}>
                                    🏚️ Home
                                </NavLink>
                            </li>
                            {/* Optional: Direct Notes link when logged in */}
                            {user && (
                                <li>
                                    <NavLink to="/to-notes" className={navLinkClasses}>
                                        📝 Notes
                                    </NavLink>
                                </li>
                            )}
                            <li>
                                <NavLink to="/features" className={navLinkClasses}>
                                    🪶 Features
                                </NavLink>
                            </li>
                            <li>
                                <NavLink to="/about" className={navLinkClasses}>
                                    ❓ About
                                </NavLink>
                            </li>
                            
                            <li className="ml-1">
                                <ModeToggle />
                            </li>
                        </ul>
                    </div>

                    {/* User/Auth Actions */}
                    <div className="flex items-center gap-4 sm:gap-6">
                        {user ? (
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
                                        <DropdownMenuItem className="cursor-pointer gap-2" onClick={() => navigate('/profile')}>
                                            <User className="h-4 w-4" />
                                            <span>Profile</span>
                                        </DropdownMenuItem>
                                        <DropdownMenuItem className="cursor-pointer gap-2" onClick={() => navigate('/admin')}>
                                            <ShieldUser className="h-4 w-4" />
                                            <span>Admin Dashboard</span>
                                        </DropdownMenuItem>
                                        <DropdownMenuItem className="cursor-pointer gap-2" onClick={() => navigate('/to-notes')}>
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
                        ) : (
                            <div className="flex items-center gap-2 text-sm font-medium">
                                <NavLink
                                    to="/login"
                                    className={({ isActive }) =>
                                        `px-3 py-1.5 rounded-lg transition-colors ${
                                            isActive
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

                </div>
            </div>
        </nav>
    )
}

export default Navbar
