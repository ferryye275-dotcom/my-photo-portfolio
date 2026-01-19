const fs = require('fs')
const path = require('path')
const glob = require('glob')
const piexif = require('piexifjs')

// Configuration
const UPLOADS_DIR = path.join(__dirname, '../public/uploads')
const DATA_FILE = path.join(__dirname, '../data/data.json')

// Supported image extensions
const IMAGE_EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp', 'gif']

// Parse EXIF data from image buffer
function parseEXIF(imageBuffer, filename) {
  try {
    const exifStr = imageBuffer.toString('binary')
    const exifObj = piexif.load(exifStr)
    
    const exifData = {
      iso: null,
      aperture: null,
      shutter: null,
      focalLength: null,
      date: null
    }
    
    // Extract ISO
    if (exifObj['Exif'][piexif.ExifIFD.ISOSpeedRatings]) {
      exifData.iso = exifObj['Exif'][piexif.ExifIFD.ISOSpeedRatings]
    }
    
    // Extract Aperture (FNumber)
    if (exifObj['Exif'][piexif.ExifIFD.FNumber]) {
      const aperture = exifObj['Exif'][piexif.ExifIFD.FNumber]
      if (Array.isArray(aperture) && aperture.length === 2) {
        const fStop = aperture[0] / aperture[1]
        exifData.aperture = `f/${fStop.toFixed(1)}`
      }
    }
    
    // Extract Shutter Speed
    if (exifObj['Exif'][piexif.ExifIFD.ExposureTime]) {
      const shutter = exifObj['Exif'][piexif.ExifIFD.ExposureTime]
      if (Array.isArray(shutter) && shutter.length === 2) {
        const seconds = shutter[0] / shutter[1]
        if (seconds < 1) {
          exifData.shutter = `1/${Math.round(1 / seconds)}`
        } else {
          exifData.shutter = `${seconds.toFixed(1)}s`
        }
      }
    }
    
    // Extract Focal Length
    if (exifObj['Exif'][piexif.ExifIFD.FocalLength]) {
      const focal = exifObj['Exif'][piexif.ExifIFD.FocalLength]
      if (Array.isArray(focal) && focal.length === 2) {
        const length = focal[0] / focal[1]
        exifData.focalLength = `${Math.round(length)}mm`
      }
    }
    
    // Extract Date
    if (exifObj['Exif'][piexif.ExifIFD.DateTimeOriginal]) {
      exifData.date = exifObj['Exif'][piexif.ExifIFD.DateTimeOriginal]
    }
    
    return exifData
  } catch (error) {
    console.log(`  ⚠️  No EXIF data found for ${filename}`)
    return null
  }
}

// Guess category from filename
function guessCategory(filename) {
  const name = filename.toLowerCase()
  
  // Portrait keywords
  const portraitKeywords = ['portrait', '人像', 'people', 'person', 'face', 'headshot']
  if (portraitKeywords.some(keyword => name.includes(keyword))) {
    return '人像'
  }
  
  // City keywords
  const cityKeywords = ['city', '城市', 'urban', 'building', 'architecture', 'street', 'skyline']
  if (cityKeywords.some(keyword => name.includes(keyword))) {
    return '城市'
  }
  
  // Documentary keywords
  const documentaryKeywords = ['documentary', '纪实', 'street', 'life', 'daily', 'market']
  if (documentaryKeywords.some(keyword => name.includes(keyword))) {
    return '纪实'
  }
  
  // Default to 人像 if no match
  return '人像'
}

// Generate title from filename
function generateTitle(filename) {
  const name = path.parse(filename).name
  
  // Replace underscores and hyphens with spaces
  const title = name
    .replace(/_/g, ' ')
    .replace(/-/g, ' ')
    .replace(/\d+$/, '') // Remove trailing numbers
    .trim()
  
  // Capitalize first letter
  return title.charAt(0).toUpperCase() + title.slice(1) || 'Untitled'
}

// Process all images in uploads directory
async function processImages() {
  console.log('📸 开始处理图片...\n')
  
  // Find all image files
  const imagePaths = []
  
  for (const ext of IMAGE_EXTENSIONS) {
    const pattern = path.join(UPLOADS_DIR, `*.${ext}`)
    const files = glob.sync(pattern)
    imagePaths.push(...files)
  }
  
  if (imagePaths.length === 0) {
    console.log('❌ 没有找到图片文件，请先将图片上传到 public/uploads/ 目录')
    process.exit(1)
  }
  
  console.log(`✅ 找到 ${imagePaths.length} 张图片\n`)
  
  // Process each image
  const photos = []
  
  for (let i = 0; i < imagePaths.length; i++) {
    const imagePath = imagePaths[i]
    const filename = path.basename(imagePath)
    
    console.log(`🔄 处理中 (${i + 1}/${imagePaths.length}): ${filename}`)
    
    try {
      // Read image file
      const imageBuffer = fs.readFileSync(imagePath)
      
      // Parse EXIF data
      const exifData = parseEXIF(imageBuffer, filename)
      
      // Guess category
      const category = guessCategory(filename)
      
      // Generate title
      const title = generateTitle(filename)
      
      // Create photo object
      const photo = {
        id: i + 1,
        title: title,
        category: category,
        image: `/uploads/${filename}`,
        width: 1920, // Default width
        height: 1080, // Default height (will be adjusted)
        story: `这是一张精美的${category}摄影作品。通过精心的构图和光线控制，摄影师捕捉到了这个令人难忘的瞬间。`,
        exif: {
          iso: exifData?.iso || 100,
          aperture: exifData?.aperture || 'f/4.0',
          shutter: exifData?.shutter || '1/200'
        }
      }
      
      // Try to get actual dimensions using file size heuristic
      const fileStats = fs.statSync(imagePath)
      const fileSizeKB = fileStats.size / 1024
      
      // Estimate dimensions based on file size (rough estimate)
      if (fileSizeKB > 0) {
        // Assume average JPG quality (this is a rough estimate)
        const aspectRatio = 4 / 3 // Common photo aspect ratio
        const estimatedWidth = Math.sqrt(fileSizeKB * 10 * aspectRatio)
        const estimatedHeight = estimatedWidth / aspectRatio
        
        photo.width = Math.round(estimatedWidth)
        photo.height = Math.round(estimatedHeight)
      }
      
      photos.push(photo)
      
      console.log(`  ✅ 已处理: ${title}`)
      console.log(`  📁 分类: ${category}`)
      if (exifData) {
        console.log(`  📊 EXIF: ISO ${exifData.iso || 'N/A'}, ${exifData.aperture || 'N/A'}, ${exifData.shutter || 'N/A'}`)
      }
      console.log()
      
    } catch (error) {
      console.log(`  ❌ 处理失败: ${error.message}\n`)
    }
  }
  
  // Write data.json
  try {
    const jsonData = JSON.stringify(photos, null, 2)
    fs.writeFileSync(DATA_FILE, jsonData, 'utf-8')
    
    console.log('\n🎉 处理完成！')
    console.log(`📝 已生成 ${photos.length} 条记录`)
    console.log(`📄 数据文件: ${DATA_FILE}\n`)
    
    // Summary
    console.log('📊 统计信息:')
    const categoryCounts = {}
    photos.forEach(photo => {
      categoryCounts[photo.category] = (categoryCounts[photo.category] || 0) + 1
    })
    
    for (const [category, count] of Object.entries(categoryCounts)) {
      console.log(`  • ${category}: ${count} 张`)
    }
    
    console.log(`\n💡 提示: 运行 'npm run dev' 查看你的摄影作品集`)
    
  } catch (error) {
    console.log('❌ 写入数据文件失败:', error.message)
    process.exit(1)
  }
}

// Run the script
processImages().catch(error => {
  console.error('❌ 脚本执行失败:', error.message)
  process.exit(1)
})
