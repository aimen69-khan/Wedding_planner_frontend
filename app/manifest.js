// Web app manifest — lets users "Add to Home Screen" with a real
// name, icon and theme colour. Lives at /manifest.webmanifest.
export default function manifest() {
  return {
    name: 'Mehfil Bithao',
    short_name: 'Mehfil Bithao',
    description: "Pakistan's wedding marketplace — verified venues, vendors and planners with transparent pricing and a smart budget matcher.",
    start_url: '/',
    display: 'standalone',
    background_color: '#FBF4E9',
    theme_color: '#5B1A2E',
    icons: [
      { src: '/favicon.ico', sizes: 'any', type: 'image/x-icon' },
    ],
  }
}
