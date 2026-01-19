'use client'

import { motion, AnimatePresence } from 'framer-motion'
import Image from 'next/image'
import { X, ChevronLeft, ChevronRight } from 'lucide-react'

interface Photo {
  id: number
  title: string
  category: string
  image: string
  width: number
  height: number
  story?: string
  exif?: {
    iso: number
    aperture: string
    shutter: string
  }
}

interface ImageModalProps {
  photo: Photo | null
  photos: Photo[]
  onClose: () => void
  onNavigate: (direction: 'prev' | 'next') => void
}

// Generate random histogram data
const generateHistogramData = () => {
  return Array.from({ length: 256 }, (_, i) => {
    const center = 128
    const spread = 60
    const height = Math.exp(-Math.pow((i - center) / spread, 2)) * 100
    return Math.max(height * (0.5 + Math.random() * 0.5), 5)
  })
}

export default function ImageModal({ photo, photos, onClose, onNavigate }: ImageModalProps) {
  const histogramData = generateHistogramData()

  if (!photo) return null

  const currentIndex = photos.findIndex(p => p.id === photo.id)
  const hasPrev = currentIndex > 0
  const hasNext = currentIndex < photos.length - 1

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3 }}
        className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4 md:p-8"
        onClick={onClose}
      >
        {/* Modal Content */}
        <motion.div
          initial={{ scale: 0.95, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.95, y: -20 }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
          className="relative w-full max-w-7xl h-full max-h-[90vh] flex flex-col md:flex-row gap-8"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Close Button */}
          <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={onClose}
            className="absolute top-4 right-4 z-10 bg-white/10 backdrop-blur-sm hover:bg-white/20 p-2 rounded-full transition-colors"
          >
            <X className="h-6 w-6 text-white" />
          </motion.button>

          {/* Left: Large Image */}
          <div className="flex-1 relative overflow-hidden rounded-lg bg-neutral-900">
            <Image
              src={photo.image}
              alt={photo.title}
              fill
              className="object-contain"
              priority
            />
            
            {/* Navigation Arrows */}
            {hasPrev && (
              <motion.button
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => onNavigate('prev')}
                className="absolute left-4 top-1/2 -translate-y-1/2 z-10 bg-white/10 backdrop-blur-sm hover:bg-white/20 p-3 rounded-full transition-colors"
              >
                <ChevronLeft className="h-8 w-8 text-white" />
              </motion.button>
            )}
            
            {hasNext && (
              <motion.button
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => onNavigate('next')}
                className="absolute right-4 top-1/2 -translate-y-1/2 z-10 bg-white/10 backdrop-blur-sm hover:bg-white/20 p-3 rounded-full transition-colors"
              >
                <ChevronRight className="h-8 w-8 text-white" />
              </motion.button>
            )}
          </div>

          {/* Right: Details */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="w-full md:w-96 flex flex-col gap-6 overflow-y-auto"
          >
            {/* Title */}
            <div>
              <h2 className="text-3xl font-bold text-white mb-2">{photo.title}</h2>
              <p className="text-neutral-400 text-sm">{photo.category}</p>
            </div>

            {/* Story */}
            <div className="bg-neutral-800/50 backdrop-blur-sm rounded-lg p-6">
              <h3 className="text-lg font-medium text-white mb-3">拍摄故事</h3>
              <p className="text-neutral-300 text-sm leading-relaxed">
                {photo.story || `这是一张精美的${photo.category}摄影作品。通过精心的构图和光线控制，摄影师捕捉到了这个令人难忘的瞬间。每一个细节都经过深思熟虑，展现了对摄影艺术的深刻理解和热爱。`}
              </p>
            </div>

            {/* Histogram */}
            <div className="bg-neutral-800/50 backdrop-blur-sm rounded-lg p-6">
              <h3 className="text-lg font-medium text-white mb-4">灰度直方图</h3>
              <div className="relative h-32 w-full bg-neutral-900 rounded overflow-hidden">
                <div className="absolute inset-0 flex items-end">
                  {histogramData.map((height, i) => (
                    <motion.div
                      key={i}
                      initial={{ height: 0 }}
                      animate={{ height: `${height}%` }}
                      transition={{ delay: i * 0.002, duration: 0.8 }}
                      className="flex-1 mx-px bg-gradient-to-t from-neutral-500 to-white/30"
                      style={{
                        opacity: 0.3 + (height / 100) * 0.7
                      }}
                    />
                  ))}
                </div>
                {/* Histogram labels */}
                <div className="absolute bottom-0 left-0 right-0 flex justify-between px-1 text-xs text-neutral-500">
                  <span>0</span>
                  <span>128</span>
                  <span>255</span>
                </div>
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2 text-xs text-neutral-400">
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 bg-gradient-to-r from-black to-neutral-700 rounded"></div>
                  <span>阴影</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 bg-gradient-to-r from-neutral-700 to-neutral-300 rounded"></div>
                  <span>中间调</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 bg-gradient-to-r from-neutral-300 to-white rounded"></div>
                  <span>高光</span>
                </div>
              </div>
            </div>

            {/* EXIF Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-neutral-800/50 backdrop-blur-sm rounded-lg p-6 mt-auto"
            >
              <h3 className="text-lg font-medium text-white mb-4">技术参数</h3>
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center">
                  <p className="text-neutral-400 text-xs mb-1">ISO</p>
                  <p className="text-white font-mono text-lg">{photo.exif?.iso || '100'}</p>
                </div>
                <div className="text-center">
                  <p className="text-neutral-400 text-xs mb-1">光圈</p>
                  <p className="text-white font-mono text-lg">{photo.exif?.aperture || 'f/2.8'}</p>
                </div>
                <div className="text-center">
                  <p className="text-neutral-400 text-xs mb-1">快门</p>
                  <p className="text-white font-mono text-lg">{photo.exif?.shutter || '1/500'}</p>
                </div>
              </div>
            </motion.div>

            {/* Navigation Info */}
            <div className="text-center text-neutral-500 text-sm">
              {currentIndex + 1} / {photos.length}
            </div>
          </motion.div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
