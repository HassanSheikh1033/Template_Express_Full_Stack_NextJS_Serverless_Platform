'use client'

import React from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

const Footer: React.FC = () => (
  <footer className="bg-gray-800 text-white py-12">
    <div className="container mx-auto px-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        <div>
          <h3 className="text-lg font-semibold mb-4">TemplateExpress</h3>
          <p className="text-gray-400">Empowering creativity through intuitive design tools.</p>
        </div>
        <div>
          <h4 className="text-lg font-semibold mb-4">Quick Links</h4>
          <ul className="space-y-2">
            <li>
              <Link href="#" className="text-gray-400 hover:text-white">
                Home
              </Link>
            </li>
            <li>
              <Link href="#features" className="text-gray-400 hover:text-white">
                Features
              </Link>
            </li>
            <li>
              <Link href="#services" className="text-gray-400 hover:text-white">
                Services
              </Link>
            </li>
            <li>
              <Link href="#testimonials" className="text-gray-400 hover:text-white">
                Testimonials
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <h4 className="text-lg font-semibold mb-4">Connect</h4>
          <ul className="space-y-2">
            <li>
              <Link href="#" className="text-gray-400 hover:text-white">
                Facebook
              </Link>
            </li>
            <li>
              <Link href="#" className="text-gray-400 hover:text-white">
                Twitter
              </Link>
            </li>
            <li>
              <Link href="#" className="text-gray-400 hover:text-white">
                Instagram
              </Link>
            </li>
            <li>
              <Link href="#" className="text-gray-400 hover:text-white">
                LinkedIn
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <h4 className="text-lg font-semibold mb-4">Subscribe</h4>
          <p className="text-gray-400 mb-4">Stay updated with our latest features and news.</p>
          <form className="flex">
            <input
              type="email"
              placeholder="Enter your email"
              className="bg-gray-700 text-white px-4 py-2 rounded-l-md focus:outline-none focus:ring-2 focus:ring-pink-500"
            />
            <Button type="submit" className="bg-pink-500 hover:bg-pink-600 text-white rounded-r-md">
              Subscribe
            </Button>
          </form>
        </div>
      </div>
      <div className="mt-12 text-center text-gray-400">
        &copy; {new Date().getFullYear()} TemplateExpress. All Rights Reserved.
      </div>
    </div>
  </footer>
)

export default Footer
