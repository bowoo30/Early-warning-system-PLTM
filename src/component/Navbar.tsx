"use client";

import Image from "next/image";
import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import SearchFilter from "./SearchFilter";
import UserNav from "./UserNav";
import AddPropertyButton from "./AddPropertyButton";
import MobileAuthMenu from "./MobileAuthMenu";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { User } from "next-auth";


const Navbar: React.FC = () => {
    const { data: session, status } = useSession();
    const pathname = usePathname();

    useEffect(() => {
        if (status === "unauthenticated") {
            const isProtectedPage =
                pathname !== "/" &&
                pathname !== "/auth/login" &&
                pathname !== "/register" &&
                !pathname.startsWith("/api");

            if (isProtectedPage) {
                signOut({ callbackUrl: "/" });
            }
        }
    }, [status, pathname]);

    if (status === "loading") {
        return (
            <nav className="w-full fixed top-0 left-0 bg-white border-b border-gray-200 z-10 h-18">
                <div className="max-w-[1500px] mx-auto px-6">
                    <div className="flex items-center justify-between">
                        <Link href="/">
                            <Image src="/image.png" alt="logo" width={130} height={20} />
                        </Link>
                        <div className="flex space-x-6">
                            <SearchFilter />
                        </div>
                        <div className="flex items-center space-x-6">
                            <div className="p-2 text-sm font-light rounded-full text-gray-600">
                                Memuat sesi...
                            </div>
                        </div>
                    </div>
                </div>
            </nav>
        );
    }

    const user = session?.user as User | undefined;

    return (
        <nav className="w-full fixed top-0 left-0 bg-white border-b border-gray-200 z-10 h-18">
            <div className="max-w-[1500px] mx-auto px-6">
                <div className="flex items-center justify-between mt-2">
                    <Link href="/">
                        <Image src="/logo-tamaris.jpg" alt="logo" width={110} height={20} />
                    </Link>

                    <div className="flex space-x-6">
                        <SearchFilter />
                    </div>

                    <div className="flex items-center space-x-6">
                        {user ? (
                            <>
                                <AddPropertyButton userLogin={user} />
                                <UserNav userLogin={user} />
                            </>
                        ) : (
                            <MobileAuthMenu />
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
