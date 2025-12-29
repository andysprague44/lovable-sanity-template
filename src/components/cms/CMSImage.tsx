/**
 * CMS Image Component
 * 
 * Renders images from Sanity CMS with automatic URL building and optimization.
 * 
 * @example
 * import { CMSImage } from '@/components/cms/CMSImage';
 * 
 * function Hero({ image }) {
 *   return <CMSImage image={image} width={1200} className="w-full" />;
 * }
 */

import React from 'react';
import imageUrlBuilder from '@sanity/image-url';
import { createClient } from '@sanity/client';
import { SANITY_CONFIG } from '@/config/api';

// ===========================================
// Types
// ===========================================

export interface SanityImage {
  _type?: 'image';
  asset?: {
    _ref?: string;
    _type?: 'reference';
    url?: string;
    _id?: string;
  };
  crop?: {
    top: number;
    bottom: number;
    left: number;
    right: number;
  };
  hotspot?: {
    x: number;
    y: number;
    height: number;
    width: number;
  };
  alt?: string;
}

export interface CMSImageProps {
  /** Sanity image object */
  image: SanityImage | null | undefined;
  /** Desired width in pixels */
  width?: number;
  /** Desired height in pixels */
  height?: number;
  /** Image quality (1-100) */
  quality?: number;
  /** Fit mode */
  fit?: 'clip' | 'crop' | 'fill' | 'fillmax' | 'max' | 'scale' | 'min';
  /** Alt text override */
  alt?: string;
  /** CSS class name */
  className?: string;
  /** Loading strategy */
  loading?: 'lazy' | 'eager';
  /** Additional img attributes */
  imgProps?: React.ImgHTMLAttributes<HTMLImageElement>;
}

// ===========================================
// Image URL Builder
// ===========================================

const client = createClient({
  projectId: SANITY_CONFIG.projectId,
  dataset: SANITY_CONFIG.dataset,
  useCdn: true,
  apiVersion: SANITY_CONFIG.apiVersion,
});

const builder = imageUrlBuilder(client);

/**
 * Build an optimized image URL from a Sanity image object
 */
export function buildImageUrl(
  image: SanityImage,
  options?: {
    width?: number;
    height?: number;
    quality?: number;
    fit?: 'clip' | 'crop' | 'fill' | 'fillmax' | 'max' | 'scale' | 'min';
  }
) {
  if (!image?.asset) return null;

  let imageBuilder = builder.image(image);

  if (options?.width) {
    imageBuilder = imageBuilder.width(options.width);
  }

  if (options?.height) {
    imageBuilder = imageBuilder.height(options.height);
  }

  if (options?.quality) {
    imageBuilder = imageBuilder.quality(options.quality);
  }

  if (options?.fit) {
    imageBuilder = imageBuilder.fit(options.fit);
  }

  // Auto-format for best browser support
  imageBuilder = imageBuilder.auto('format');

  return imageBuilder.url();
}

// ===========================================
// Component
// ===========================================

export function CMSImage({
  image,
  width,
  height,
  quality = 80,
  fit = 'clip',
  alt,
  className = '',
  loading = 'lazy',
  imgProps = {},
}: CMSImageProps) {
  if (!image?.asset) {
    return null;
  }

  const imageUrl = buildImageUrl(image, { width, height, quality, fit });

  if (!imageUrl) {
    return null;
  }

  // Build srcSet for responsive images
  const srcSet = width
    ? [
        `${buildImageUrl(image, { width: width * 0.5, quality, fit })} ${width * 0.5}w`,
        `${buildImageUrl(image, { width, quality, fit })} ${width}w`,
        `${buildImageUrl(image, { width: width * 1.5, quality, fit })} ${width * 1.5}w`,
        `${buildImageUrl(image, { width: width * 2, quality, fit })} ${width * 2}w`,
      ].join(', ')
    : undefined;

  return (
    <img
      src={imageUrl}
      srcSet={srcSet}
      sizes={width ? `(max-width: ${width}px) 100vw, ${width}px` : undefined}
      alt={alt || image.alt || ''}
      className={className}
      loading={loading}
      {...imgProps}
    />
  );
}

export default CMSImage;

