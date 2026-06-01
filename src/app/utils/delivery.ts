import type { Coordinates, DeliveryEstimate, ToulouseDistrict, CourierStatus } from '../types/delivery';

const DEFAULT_TOULOUSE: Coordinates = { lat: 43.6047, lng: 1.4442 };

const postalCodeCoordinates: Record<string, { lat: number; lng: number }> = {
  '31000': { lat: 43.6047, lng: 1.4442 },
  '31100': { lat: 43.5891, lng: 1.4624 },
  '31120': { lat: 43.5728, lng: 1.3752 },
  '31140': { lat: 43.5551, lng: 1.4986 },
  '31150': { lat: 43.5336, lng: 1.4263 },
  '31170': { lat: 43.5447, lng: 1.5012 },
  '31200': { lat: 43.6320, lng: 1.4580 },
  '31240': { lat: 43.5280, lng: 1.5244 },
  '31270': { lat: 43.5148, lng: 1.4842 },
  '31300': { lat: 43.6167, lng: 1.4006 },
  '31320': { lat: 43.5803, lng: 1.3573 },
  '31400': { lat: 43.5791, lng: 1.4258 },
  '31500': { lat: 43.6497, lng: 1.5027 },
  '31520': { lat: 43.5563, lng: 1.5518 },
  '31600': { lat: 43.5666, lng: 1.4009 },
  '31650': { lat: 43.5426, lng: 1.4598 },
  '31670': { lat: 43.5395, lng: 1.5125 },
  '31700': { lat: 43.6450, lng: 1.3850 },
  '31770': { lat: 43.5987, lng: 1.3432 },
  '31850': { lat: 43.6748, lng: 1.4895 },
};

function toRadians(deg: number): number {
  return deg * (Math.PI / 180);
}

export function calculateDistance(coord1: Coordinates, coord2: Coordinates): number {
  const R = 6371;
  const dLat = toRadians(coord2.lat - coord1.lat);
  const dLng = toRadians(coord2.lng - coord1.lng);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(coord1.lat)) *
      Math.cos(toRadians(coord2.lat)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function determineDistrict(postalCode: string, coordinates?: Coordinates): ToulouseDistrict {
  const centreCodes = ['31000', '31100'];
  const procheCodes = ['31200', '31300', '31400', '31500'];
  if (centreCodes.includes(postalCode)) return 'Centre';
  if (procheCodes.includes(postalCode)) return 'Proche';
  if (coordinates) {
    const dist = calculateDistance(DEFAULT_TOULOUSE, coordinates);
    if (dist < 2) return 'Centre';
    if (dist < 5) return 'Proche';
  }
  return 'Périphérie';
}

export function getTrafficFactor(): number {
  const hour = new Date().getHours();
  const day = new Date().getDay();
  if (day === 0 || day === 6) {
    if (hour >= 11 && hour <= 14) return 1.2;
    return 1.0;
  }
  if (hour >= 8 && hour <= 9) return 1.8;
  if (hour >= 12 && hour <= 14) return 1.5;
  if (hour >= 17 && hour <= 19) return 2.0;
  if (hour >= 19 && hour <= 21) return 1.4;
  if (hour >= 21 || hour <= 6) return 0.8;
  return 1.0;
}

function getPreparationTime(district: ToulouseDistrict): number {
  if (district === 'Centre') return 5;
  if (district === 'Proche') return 7;
  return 10;
}

export function estimateCoordinatesFromPostalCode(postalCode: string): Coordinates {
  return postalCodeCoordinates[postalCode] || DEFAULT_TOULOUSE;
}

export function formatDeliveryEstimate(estimate: DeliveryEstimate): string {
  return `${estimate.minMinutes}-${estimate.maxMinutes} min`;
}

/** Estimate delivery directly from coordinates (no shopLocations map needed). */
export function estimateDeliveryFromCoords(
  shopCoords: Coordinates,
  shopDistrict: ToulouseDistrict,
  customerCoords: Coordinates,
  customerPostalCode: string,
): DeliveryEstimate {
  const customerDistrict = determineDistrict(customerPostalCode, customerCoords);
  const distanceKm = calculateDistance(shopCoords, customerCoords);
  const trafficFactor = getTrafficFactor();
  const baseSpeed = 25;
  const adjustedSpeed = baseSpeed / trafficFactor;
  const travelTime = (distanceKm / adjustedSpeed) * 60;
  const prepTime = getPreparationTime(shopDistrict);
  const totalMinutes = travelTime + prepTime;
  const minMinutes = Math.max(10, Math.round(totalMinutes * 0.8));
  const maxMinutes = Math.round(totalMinutes * 1.2);
  return {
    minMinutes,
    maxMinutes,
    distanceKm: Math.round(distanceKm * 10) / 10,
    district: customerDistrict,
    shopDistrict,
    trafficFactor,
  };
}

export function generateCourierStatus(
  shopCoords: Coordinates,
  deliveryCoords: Coordinates,
  estimatedMinutes: number,
): CourierStatus {
  const courierNames = [
    'Mohamed', 'Karim', 'Youssef', 'Ahmed', 'Sofiane',
    'Rayan', 'Mehdi', 'Amine', 'Bilal', 'Hamza',
  ];
  const name = courierNames[Math.floor(Math.random() * courierNames.length)];
  const progressRatio = Math.random() * 0.3;
  const currentLocation: Coordinates = {
    lat: shopCoords.lat + (deliveryCoords.lat - shopCoords.lat) * progressRatio,
    lng: shopCoords.lng + (deliveryCoords.lng - shopCoords.lng) * progressRatio,
  };
  const distanceRemaining = calculateDistance(currentLocation, deliveryCoords);
  const estimatedArrival = new Date(Date.now() + estimatedMinutes * 60000);
  return { name, currentLocation, targetLocation: deliveryCoords, estimatedArrival, distanceRemaining };
}
