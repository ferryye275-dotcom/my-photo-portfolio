import MasonryLayout from '@/components/MasonryLayout'
import photos from '@/data/data.json'

export default function Home() {
  return <MasonryLayout photos={photos} />
}
