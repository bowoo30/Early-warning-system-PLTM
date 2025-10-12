'use client'

import { IoMenu } from "react-icons/io5";
import { CiUser } from "react-icons/ci";
import { useState } from "react";
import { MdOutlineCancel } from "react-icons/md";
import MenuLink from "./MenuLink";
import { signOut } from "next-auth/react";
import { usePathname } from "next/navigation";
import { User } from "next-auth";

interface Props {
  userLogin: User;
}


const UserNav = ({ userLogin }: Props) => {
    const pathname = usePathname();
    const showmenu = pathname !== "/dashboard";
    const [isOpen, setIsOpen] = useState(false);

    const handleClick = () => setIsOpen(!isOpen);

    const handleLogout = () => {
        signOut({ callbackUrl: "/" }); // atau '/login'
    };
    const historyPage = () => {
        window.location.href = '/history';
    };
    const clustering = () => {
        window.location.href = '/cluster';
    };
    const home = () => {
        window.location.href = '/dashboard';
    };

    // console.log(typeof userLogin.role_id);
    // console.log("Role ID:", userLogin.role_id);
    

    return (
        <div className="p-2 relative inline-block border border-gray-200 rounded-full">
            <button onClick={handleClick} className="flex items-center cursor-pointer">
                {isOpen ? <MdOutlineCancel size={24} /> : <IoMenu size={24} />}
                <CiUser size={24} />
            </button>

            {isOpen && (
                <div className="absolute right-0 top-10 mt-2 w-48 bg-white border border-gray-200 rounded-xl shadow-lg">
                    {userLogin.role_id === 2 ? (
                        <>
                            {showmenu && <MenuLink label="Home" onClick={home} />}
                            <MenuLink label="History" onClick={historyPage} />
                            <MenuLink label="Clustering" onClick={clustering} />
                            <MenuLink label="Logout" onClick={handleLogout} />
                            
                        </>
                    ) : (
                        <MenuLink label="Logout" onClick={handleLogout} />
                    )}
                </div>
            )}
        </div>
    );
};

export default UserNav;
