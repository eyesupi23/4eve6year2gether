/** สร้างอัตโนมัติจากโฟลเดอร์ public/gallery (ดู gallery-plugin.js) */
declare module 'virtual:gallery' {
  import type { GalleryPhoto } from './data/debutGallery'
  export const conPhotos: GalleryPhoto[]
  export const wallPhotos: GalleryPhoto[]
}
