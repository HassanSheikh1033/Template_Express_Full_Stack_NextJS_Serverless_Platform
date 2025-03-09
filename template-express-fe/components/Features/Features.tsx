'use client'

import React from 'react'
import Feature from './Feature'
import { Layout, ImageIcon, Zap } from 'lucide-react'

const Features = () => (
  <section id="features" className="py-20 bg-gray-900">
    <div className="container mx-auto px-6">
      <h2 className="text-3xl font-bold text-center text-white mb-12">
        Powerful Features for Your Design Needs
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        <Feature
          icon={<Layout className="w-10 h-10" />}
          title="Intuitive Editor"
          description="Our drag-and-drop editor makes design accessible to everyone, regardless of skill level."
        />
        <Feature
          icon={<ImageIcon className="w-10 h-10" />}
          title="Vast Asset Library"
          description="Access millions of high-quality images, icons, and graphics to enhance your designs."
        />
        <Feature
          icon={<Zap className="w-10 h-10" />}
          title="Quick Templates"
          description="Start with professionally designed templates and customize them to fit your brand."
        />
      </div>
    </div>
  </section>
)

export default Features
