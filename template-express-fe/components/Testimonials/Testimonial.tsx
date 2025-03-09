'use client'

import React from 'react'
import { motion } from 'framer-motion'

interface TestimonialProps {
  quote: string
  author: string
  role: string
}

const Testimonial: React.FC<TestimonialProps> = ({ quote, author, role }) => (
  <motion.div
    className="bg-gray-800 p-6 rounded-lg shadow-lg"
    whileHover={{ scale: 1.05 }}
    transition={{ duration: 0.3 }}
  >
    <p className="text-gray-300 mb-4">&ldquo;{quote}&rdquo;</p>
    <div className="flex items-center">
      <div className="mr-4">
        <div className="w-12 h-12 bg-gradient-to-r from-pink-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold text-xl">
          {author && author.length > 0 ? author[0] : ''}
        </div>
      </div>
      <div>
        <p className="text-white font-semibold">{author}</p>
        <p className="text-gray-400">{role}</p>
      </div>
    </div>
  </motion.div>
)

export default Testimonial
