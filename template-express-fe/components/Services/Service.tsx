'use client'

import React, { useEffect } from 'react'
import { motion, useAnimation } from 'framer-motion'
import { useInView } from 'react-intersection-observer'
import { Button } from '@/components/ui/button'

interface ServiceProps {
  title: string
  description: string
  image: string
}

const Service: React.FC<ServiceProps> = ({ title, description, image }) => {
  const controls = useAnimation()
  const [ref, inView] = useInView()

  useEffect(() => {
    if (inView) {
      controls.start({ opacity: 1, x: 0 })
    }
  }, [controls, inView])

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, x: -50 }}
      animate={controls}
      transition={{ duration: 0.5 }}
      className="flex flex-col md:flex-row items-center gap-8 mb-12"
    >
      <div className="w-full md:w-1/2">
        <h3 className="text-2xl font-bold text-white mb-4">{title}</h3>
        <p className="text-gray-400 mb-4">{description}</p>
        <Button variant="outline" className="text-pink-500 border-pink-500 hover:bg-pink-500 hover:text-white">
          Learn More
        </Button>
      </div>
      <div className="w-full md:w-1/2">
        <img src={image} alt={title} className="rounded-lg shadow-lg" />
      </div>
    </motion.div>
  )
}

export default Service
