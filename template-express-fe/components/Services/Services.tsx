'use client'

import React from 'react'
import Service from './Service'

const Services: React.FC = () => (
  <section id="services" className="py-20 bg-gray-800">
    <div className="container mx-auto px-6">
      <h2 className="text-3xl font-bold text-center text-white mb-12">Our Design Services</h2>
      <Service
        title="Social Media Graphics"
        description="Create eye-catching graphics for all your social media platforms. Boost engagement and maintain a consistent brand presence across channels."
        image="/placeholder.svg?height=300&width=400"
      />
      <Service
        title="Marketing Materials"
        description="Design professional brochures, flyers, and posters that effectively communicate your message and attract potential customers."
        image="/placeholder.svg?height=300&width=400"
      />
      <Service
        title="Brand Identity"
        description="Develop a cohesive brand identity with custom logos, color palettes, and typography that reflect your company's values and personality."
        image="/placeholder.svg?height=300&width=400"
      />
    </div>
  </section>
)

export default Services
