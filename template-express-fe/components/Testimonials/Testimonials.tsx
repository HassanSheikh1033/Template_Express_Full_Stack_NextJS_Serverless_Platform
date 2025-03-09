'use client'

import React, { useEffect } from 'react'
import { motion, useAnimation } from 'framer-motion'
import { useInView } from 'react-intersection-observer'
import Testimonial from './Testimonial'

const Testimonials: React.FC = () => {
  const controls = useAnimation()
  const [ref, inView] = useInView()

  useEffect(() => {
    if (inView) {
      controls.start(i => ({
        opacity: 1,
        y: 0,
        transition: { delay: i * 0.2 },
      }))
    }
  }, [controls, inView])

  const testimonials = [
    {
      quote:
        'TemplateExpress has revolutionized our marketing efforts. It\'s so easy to create professional designs now!',
      author: 'Sarah Johnson',
      role: 'Marketing Manager',
    },
    {
      quote:
        'As a small business owner, TemplateExpress has been a game-changer. I can create beautiful graphics in minutes.',
      author: 'Mike Chen',
      role: 'Entrepreneur',
    },
    {
      quote:
        'The templates and intuitive interface make my job so much easier. I highly recommend TemplateExpress!',
      author: 'Emily Rodriguez',
      role: 'Graphic Designer',
    },
  ]

  return (
    <section id="testimonials" className="py-20 bg-gray-900">
      <div className="container mx-auto px-6">
        <h2 className="text-3xl font-bold text-center text-white mb-12">
          What Our Customers Say
        </h2>
        <div ref={ref} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {testimonials.map((testimonial, i) => (
            <motion.div key={i} custom={i} animate={controls} initial={{ opacity: 0, y: 20 }}>
              <Testimonial {...testimonial} />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Testimonials
