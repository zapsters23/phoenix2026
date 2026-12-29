/** Real, freely licensed photographs. Each entry records who took it and under which licence. */
export interface Photo {
  src: string;
  w: number;
  h: number;
  /** Widths of the smaller copies saved beside the photo, as name-700.webp. Leave out if there are none. */
  webp?: number[];
  /** There is an upright cut for phones, name-tall.webp, taken around `focus` */
  tall?: boolean;
  /** CSS object-position that keeps the subject in frame when the photo is cropped */
  focus: string;
  alt: string;
  credit: string;
  license: string;
  licenseUrl: string;
  sourceUrl: string;
}

type PhotoMap = Record<string, Photo | undefined>;

const files = import.meta.glob<PhotoMap>('./photos/*.json', { eager: true, import: 'default' });

export const CITY_PHOTOS: PhotoMap = files['./photos/cities.json'] ?? {};

export const COLLEGE_PHOTOS: PhotoMap = {
  ...files['./photos/tamil-nadu.json'],
  ...files['./photos/karnataka.json'],
};

const copy = (photo: Photo, kind: string | number) => photo.src.replace(/\.\w+$/, `-${kind}.webp`);

/** The upright cut: same height as the photo and shifted to `focus`, so an upright screen shows the same view */
export const tallSource = (photo: Photo) => (photo.tall ? copy(photo, 'tall') : undefined);

/** Attributes that let the browser pick the smallest copy that is sharp enough. `sizes` is the width on screen. */
export const photoSource = (photo: Photo, sizes: string) => {
  const widths = photo.webp ?? [];
  const copies = widths.map((w) => `${copy(photo, w)} ${w}w`);
  if (!widths.includes(photo.w)) copies.push(`${photo.src} ${photo.w}w`);
  return { sizes, srcSet: copies.join(', '), src: photo.src, width: photo.w, height: photo.h };
};

/** The photo at the top of a page. Phones get the same copy as on a card, so it is ready when a card opens. */
export const BANNER_SIZES = '(max-width: 767px) 92vw, 100vw';
