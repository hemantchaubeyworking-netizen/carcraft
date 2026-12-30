/**
 * CarCraft Official Automotive Photography & Parts Assets
 * High-definition, authentic automotive imagery matching Black/Dark Navy/Electric Blue theme.
 */

import {
  vehicleCatalog,
  getAccurateVehicleImage,
  FALLBACK_VEHICLE_IMAGE,
  handleVehicleImageError,
} from './vehicleCatalogData';
export {
  vehicleCatalog,
  getAccurateVehicleImage,
  FALLBACK_VEHICLE_IMAGE,
  handleVehicleImageError,
};

export const categoryImages = {
  suv: '/images/vehicles/fortuner/front.jpg',
  sedan: '/images/vehicles/bmw_3/front.jpg',
  electric: '/images/vehicles/punch_ev/front.png',
  hybrid: '/images/vehicles/grand_vitara/front.png',
  performance: '/images/vehicles/thar_roxx/front.jpg',
};

export const serviceImages = {
  'Oil Change': '/images/services/oil_change.jpg',
  'Engine Oil': '/images/services/oil_change.jpg',
  'Brake Service': '/images/services/brake_service.jpg',
  'Brake System': '/images/services/brake_service.jpg',
  'AC Service': '/images/services/ac_service.jpg',
  'Climate Control': '/images/services/ac_service.jpg',
  'Wheel Alignment': '/images/services/wheel_alignment.jpg',
  'Alignment': '/images/services/wheel_alignment.jpg',
  'Diagnostics': '/images/services/diagnostics.jpg',
  'Engine Diagnostics': '/images/services/diagnostics.jpg',
  'Car Wash': '/images/services/car_wash.jpg',
  'Detailing': '/images/services/car_wash.jpg',
  'Periodic Maintenance': '/images/services/periodic_maintenance.jpg',
  'General Periodic': '/images/services/periodic_maintenance.jpg',
  'Ceramic Coating': '/images/services/ceramic_coating.jpg',
  'Paint Protection': '/images/services/ceramic_coating.jpg',
  'Engine Overhaul': '/images/services/oil_change.jpg',
  default: '/images/services/periodic_maintenance.jpg',
};

/**
 * High-definition, authentic individual part photography
 */
export const distinctPartImages = {
  'brake pad': '/images/parts/brake_pad.jpg',
  'brake disc': '/images/parts/brake_disc.jpg',
  'air filter': '/images/parts/air_filter.jpg',
  'spark plug': '/images/parts/spark_plug.jpg',
  'headlight': '/images/parts/headlight.jpg',
  'floor mat': '/images/parts/floor_mat.jpg',
  'engine oil': '/images/parts/engine_oil.jpg',
  'battery': '/images/parts/battery.jpg',
  'oil filter': '/images/parts/oil_filter.png',
  'tyre': '/images/parts/tyre.jpg',
  'tire': '/images/parts/tyre.jpg',
  'wheel': '/images/parts/tyre.jpg',
  'wiper': '/images/parts/wiper.jpg',
  'suspension': '/images/parts/brake_disc.jpg',
  'car cover': '/images/parts/floor_mat.jpg',
};

export const partCategoryImages = {
  'Brakes': '/images/parts/brake_pad.jpg',
  'Engine': '/images/parts/oil_filter.png',
  'Tires': '/images/parts/tyre.jpg',
  'Electrical': '/images/parts/battery.jpg',
  'Suspension': '/images/parts/brake_disc.jpg',
  'Accessories': '/images/parts/floor_mat.jpg',
  default: '/images/parts/brake_pad.jpg',
};

export const showroomImages = {
  flagshipFloor: 'https://images.unsplash.com/photo-1562911791-c7a97b729ec5?auto=format&fit=crop&w=1200&q=80',
  serviceBay: '/images/services/periodic_maintenance.jpg',
  lounge: 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=1200&q=80',
  fallback: '/images/vehicles/bmw_3/front.jpg',
};

export function handleStaticImageError(event, fallbackSrc) {
  const img = event.currentTarget;
  if (!img || img.dataset.fallbackApplied === 'true') return;
  img.dataset.fallbackApplied = 'true';
  img.src = fallbackSrc;
}

export function getServiceImage(serviceOrName) {
  if (!serviceOrName) return serviceImages.default;

  // If passed an object with image_url / image
  if (typeof serviceOrName === 'object') {
    if (serviceOrName.image_url) return serviceOrName.image_url;
    if (serviceOrName.image) return serviceOrName.image;
    serviceOrName = serviceOrName.name || '';
  }

  const name = String(serviceOrName).toLowerCase();
  for (const [key, url] of Object.entries(serviceImages)) {
    if (name.includes(key.toLowerCase())) {
      return url;
    }
  }
  return serviceImages.default;
}

/**
 * Returns distinct, actual product photography for parts
 */
export function getPartImage(category, name) {
  if (name) {
    const lowerName = name.toLowerCase();
    for (const [key, url] of Object.entries(distinctPartImages)) {
      if (lowerName.includes(key)) {
        return url;
      }
    }
  }

  if (category && partCategoryImages[category]) {
    return partCategoryImages[category];
  }

  return partCategoryImages.default;
}
