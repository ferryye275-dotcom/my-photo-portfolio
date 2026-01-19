'use client'

import { motion } from 'framer-motion'

interface CategoryFilterProps {
  selectedCategory: string | null
  onSelectCategory: (category: string | null) => void
}

const categories = ['全部', '人像', '纪实', '城市']

export default function CategoryFilter({
  selectedCategory,
  onSelectCategory,
}: CategoryFilterProps) {
  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex flex-wrap justify-center gap-3"
      >
        {categories.map((category, index) => {
          const isSelected = selectedCategory === (category === '全部' ? null : category)
          
          return (
            <motion.button
              key={category}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              onClick={() =>
                onSelectCategory(category === '全部' ? null : category)
              }
              className={`px-6 py-2.5 rounded-full text-sm font-medium transition-all duration-300 ${
                isSelected
                  ? 'bg-neutral-900 text-white shadow-lg shadow-neutral-900/20'
                  : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
              }`}
            >
              {category}
            </motion.button>
          )
        })}
      </motion.div>
    </div>
  )
}
