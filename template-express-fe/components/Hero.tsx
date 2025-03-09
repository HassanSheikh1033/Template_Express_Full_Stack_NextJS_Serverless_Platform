'use client'

import React from 'react'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { ArrowRight } from 'lucide-react'

const Hero = () => (
  <section className="pt-32 pb-20 bg-gray-900">
    <div className="container mx-auto px-6">
      <motion.div className="text-center"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-clip-text text-transparent bg-gradient-to-r from-pink-500 to-purple-500">
          Unleash Your Creativity with TemplateExpress
        </h1>
        <p className="text-xl text-gray-300 mb-8">
          Create stunning designs effortlessly with our intuitive platform
        </p>
        <Button className="bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white text-lg px-8 py-3">
          Get Started Free
          <ArrowRight className="ml-2" />
        </Button>
      </motion.div>
    </div>
  </section>
)

export default Hero
