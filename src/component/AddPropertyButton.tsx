'use client';

import { useSession } from "next-auth/react";
import { User } from "next-auth";

interface Props {
  userLogin: User;
}

const AddPropertyButton = ({ userLogin }: Props) => {
    const { data: session, status } = useSession();

    if (status === 'loading') return <div>Loading...</div>;
    if (!session) return null;

    return (
        <div className="p-2 cursor-pointer text-sm font-light rounded-full hover:bg-gray-200">
            <strong>{userLogin?.name}</strong>
        </div>
    );
};

export default AddPropertyButton;
