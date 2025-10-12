'use client';

interface MenuLinkProps {
    label: string;
    onClick: () => void;
}

const MenuLink: React.FC<MenuLinkProps> = ({
    label,
    onClick, // Add this line to destructure the onClick property
}) => {
    return (
        <div
            className="px-5 py-2 cursor-pointer hover:bg-gray-100 transition"
            onClick={onClick}
        >
            {label}
        </div>
    )
}

export default MenuLink;