// app/components/MobileAuthMenu.tsx
'use client'

import { useState } from "react";
import { IoMenu } from "react-icons/io5";
import { MdOutlineCancel } from "react-icons/md";

const MobileAuthMenu = () => {
  const [isOpen, setIsOpen] = useState(false);
  const toggleOpen = () => setIsOpen(!isOpen);

  return (
    <div className="relative">
      <button onClick={toggleOpen} className="text-sm font-medium text-gray-500 hover:underline cursor-pointer">
        {isOpen ? <MdOutlineCancel size={24} /> : <IoMenu size={24} />}
      </button>

      {isOpen && (
        <div className="absolute right-0 top-5 mt-2 w-30 bg-white border border-gray-200 rounded-xl shadow-lg">
          <div className="flex flex-col space-y-2 p-2">
            <button className="cursor-pointer rounded-xl hover:bg-gray-200 transition" onClick={() => window.location.href = '/register'}>Register</button>
            <button className="cursor-pointer rounded-xl hover:bg-gray-200 transition" onClick={() => window.location.href = '/login'}>Login</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default MobileAuthMenu;
