"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { BookOpen, GraduationCap, Home, LogIn, LogOut, Users } from "lucide-react";

import useStore from "../store/useStore";

const LoginModal = dynamic(() => import("./LoginModal"), { ssr: false });

const links = [
  { label: "หน้าแรก", href: "/", icon: Home },
  { label: "นักเรียน", href: "/student", icon: GraduationCap },
  { label: "อาจารย์", href: "/teacher", icon: Users },
];

export default function Navbar() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const user = useStore((state) => state.user);
  const logout = useStore((state) => state.logout);
  const pathname = usePathname();
  const SessionIcon = user ? LogOut : LogIn;

  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link href="/" className="brand">
          <span className="brand-icon"><BookOpen size={23} aria-hidden="true" /></span>
          <span>TCAS69 <small>Portfolio</small></span>
        </Link>
        <nav className="site-nav" aria-label="เมนูหลัก">
          {links.map(({ label, href, icon: Icon }) => (
            <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined}>
              <Icon size={17} aria-hidden="true" /> {label}
            </Link>
          ))}
        </nav>
        <button type="button" className="session-button" onClick={user ? logout : () => setIsModalOpen(true)}>
          <SessionIcon size={17} aria-hidden="true" /> {user ? "ออกจากระบบ" : "เข้าสู่ระบบ"}
        </button>
      </div>
      {isModalOpen && <LoginModal open={isModalOpen} setOpen={setIsModalOpen} />}
    </header>
  );
}
