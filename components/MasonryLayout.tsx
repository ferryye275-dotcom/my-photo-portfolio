'use client'

import Image from 'next/image'
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, X, Menu } from 'lucide-react'
import CategoryFilter from './CategoryFilter'
import ImageModal from './ImageModal'
import ThemeToggle from './ThemeToggle'

interface Photo {
  id: number
  title: string
  category: string
  image: string
  width: number
  height: number
}

interface MasonryLayoutProps {
  photos: Photo[]
}

export default function MasonryLayout({ photos }: MasonryLayoutProps) {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [selectedPhoto, setSelectedPhoto] = useState<Photo | null>(null)

  // 使用固定的分类列表，与 CategoryFilter 保持一致
  const categories = ['全部', '人像', '纪实', '城市']

  const filteredPhotos = photos.filter(photo => {
    const matchesSearch = photo.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         photo.category.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = selectedCategory ? photo.category === selectedCategory : true
    return matchesSearch && matchesCategory
  })

  // Sort photos by height for better masonry appearance
  const sortedPhotos = [...filteredPhotos].sort((a, b) => a.height - b.height)

  // Create 3 columns for desktop, 2 for tablet, 1 for mobile
  const columns = 3
  const columnPhotos: Photo[][] = Array.from({ length: columns }, () => [])

  sortedPhotos.forEach((photo, index) => {
    columnPhotos[index % columns].push(photo)
  })

  return (
    <div className="min-h-screen bg-neutral-50">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-neutral-900 tracking-tight">
                Photography
              </h1>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex space-x-8">
              <button
                onClick={() => setSelectedCategory(null)}
                className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                  selectedCategory === null
                    ? 'text-neutral-900 bg-neutral-100'
                    : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100'
                }`}
              >
                全部
              </button>
              {categories.filter(cat => cat !== '全部').map(category => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                    selectedCategory === category
                      ? 'text-neutral-900 bg-neutral-100'
                      : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100'
                  }`}
                >
                  {category}
                </button>
              ))}
            </nav>

            {/* Search */}
            <div className="flex items-center gap-3">
              <ThemeToggle />
              
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Search className="h-4 w-4 text-neutral-400" />
                </div>
                <input
                  type="text"
                  placeholder="Search..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="block w-full pl-10 pr-3 py-2 border border-neutral-300 rounded-md text-sm placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-500 focus:border-transparent"
                />
                {searchTerm && (
                  <button
                    onClick={() => setSearchTerm('')}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  >
                    <X className="h-4 w-4 text-neutral-400 hover:text-neutral-600" />
                  </button>
                )}
              </div>

              {/* Mobile menu button */}
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="ml-4 md:hidden rounded-md p-2 inline-flex items-center justify-center text-neutral-700 hover:text-neutral-900 hover:bg-neutral-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-neutral-500"
              >
                <Menu className="h-6 w-6" />
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden">
            <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3 bg-white border-b border-neutral-200">
              <button
                onClick={() => {
                  setSelectedCategory(null)
                  setIsMenuOpen(false)
                }}
                className={`block px-3 py-2 rounded-md text-base font-medium w-full text-left transition-colors ${
                  selectedCategory === null
                    ? 'text-neutral-900 bg-neutral-100'
                    : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100'
                }`}
              >
                All
              </button>
              {categories.map(category => (
                <button
                  key={category}
                  onClick={() => {
                    setSelectedCategory(category)
                    setIsMenuOpen(false)
                  }}
                  className={`block px-3 py-2 rounded-md text-base font-medium w-full text-left transition-colors ${
                    selectedCategory === category
                      ? 'text-neutral-900 bg-neutral-100'
                      : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>
        )}
      </header>

      {/* Category Filter */}
      <CategoryFilter
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
      />

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        {/* Results Count */}
        <div className="mb-6 flex items-center justify-center">
          <p className="text-sm text-neutral-600">
            {filteredPhotos.length} {filteredPhotos.length === 1 ? 'photo' : 'photos'}
          </p>
        </div>

        {/* Masonry Grid with Animation */}
        <AnimatePresence mode="wait">
          <motion.div
            key={selectedCategory || 'all'}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.5, ease: 'easeInOut' }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
          >
            {columnPhotos.map((column, columnIndex) => (
              <motion.div
                key={columnIndex}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: columnIndex * 0.1 }}
                className="flex flex-col gap-4"
              >
                {column.map((photo, photoIndex) => (
                  <motion.div
                    key={photo.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: photoIndex * 0.05 }}
                    whileHover={{ scale: 1.02 }}
                    onClick={() => setSelectedPhoto(photo)}
                    className="group relative overflow-hidden rounded-lg shadow-sm hover:shadow-md transition-shadow duration-300 cursor-pointer"
                  >
                    <div className="aspect-[4/5] relative">
                      <Image
                        src={photo.image}
                        alt={photo.title}
                        fill
                        className="object-cover transition-transform duration-700 group-hover:scale-105"
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        priority={photo.id <= 3}
                      />
                    </div>
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4">
                      <h3 className="text-white font-medium text-sm">{photo.title}</h3>
                      <p className="text-neutral-200 text-xs mt-1">{photo.category}</p>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            ))}
          </motion.div>
        </AnimatePresence>

        {/* Empty State */}
        {filteredPhotos.length === 0 && (
          <div className="text-center py-20">
            <p className="text-neutral-500 text-lg">No photos found</p>
            <button
              onClick={() => {
                setSearchTerm('')
                setSelectedCategory(null)
              }}
              className="mt-4 text-neutral-700 hover:text-neutral-900 font-medium"
            >
              Clear filters
            </button>
          </div>
        )}
      </main>

      {/* Image Modal */}
      {selectedPhoto && (
        <ImageModal
          photo={selectedPhoto}
          photos={filteredPhotos}
          onClose={() => setSelectedPhoto(null)}
          onNavigate={(direction) => {
            const currentIndex = filteredPhotos.findIndex(p => p.id === selectedPhoto!.id)
            if (direction === 'prev' && currentIndex > 0) {
              setSelectedPhoto(filteredPhotos[currentIndex - 1])
            } else if (direction === 'next' && currentIndex < filteredPhotos.length - 1) {
              setSelectedPhoto(filteredPhotos[currentIndex + 1])
            }
          }}
        />
      )}

      {/* Footer */}
      <footer className="border-t border-neutral-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <p className="text-sm text-neutral-600">
              © 2024 Photography Portfolio. All rights reserved.
            </p>
            <div className="mt-4 md:mt-0 flex space-x-6">
              <a href="#" className="text-sm text-neutral-600 hover:text-neutral-900">
                About
              </a>
              <a href="#" className="text-sm text-neutral-600 hover:text-neutral-900">
                Contact
              </a>
              <a href="#" className="text-sm text-neutral-600 hover:text-neutral-900">
                Privacy
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
