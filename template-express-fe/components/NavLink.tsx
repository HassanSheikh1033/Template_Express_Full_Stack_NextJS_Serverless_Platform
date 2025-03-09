'use client'

import React from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'

const MotionLink = motion(Link)

const NavLink = ({ href, children }: { href: string; children: React.ReactNode }) => {
  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const targetId = href.replace('#', '');
    const element = document.getElementById(targetId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <MotionLink 
      href={href} 
      onClick={handleClick}
      className="text-gray-300 hover:text-white transition-colors"
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.9 }}
    >
      {children}
    </MotionLink>
  );
};

export default NavLink
