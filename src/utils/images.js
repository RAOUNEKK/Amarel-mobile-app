import { API_URL } from '../config';
import { LOCAL_PHOTOS } from '../data/productImages';

// Turns the picture address stored in MongoDB into an <Image source>.
//  - "/products/product-07.jpg"  -> photo bundled in the app (same photos as the website)
//  - "/api/images/<id>"          -> photo uploaded by the owner, served by the API
//  - "https://..."               -> any other full address
export function photoSource(path) {
  if (!path) return null;
  if (LOCAL_PHOTOS[path]) return LOCAL_PHOTOS[path];
  if (path.startsWith('/api/images/')) return { uri: `${API_URL}${path}` };
  if (/^https?:\/\//.test(path)) return { uri: path };
  return null;
}
