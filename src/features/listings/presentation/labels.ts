import type { Category, Condition, ListingStatus, Unit } from '../domain/catalog';
import type { ListingIssue, ListingRule, PhotoCountIssue } from '../domain/listing';

export const CATEGORY_LABELS: Record<Category, string> = {
  tiles: 'Pisos y cerámicos',
  electrical: 'Electricidad',
  drywall: 'Drywall y gypsum',
  paint: 'Pinturas',
  plumbing: 'Grifería y sanitarios',
  tools: 'Herramientas',
  finishes: 'Acabados',
  other: 'Otros',
};

export const UNIT_LABELS: Record<Unit, string> = {
  unit: 'unidad(es)',
  box: 'caja(s)',
  m2: 'm²',
  m: 'm',
  roll: 'rollo(s)',
  gallon: 'galón(es)',
  kg: 'kg',
};

export const CONDITION_LABELS: Record<Condition, string> = {
  new_sealed: 'Nuevo sellado',
  new_opened: 'Nuevo abierto',
  used_good: 'Usado en buen estado',
};

export const STATUS_LABELS: Record<ListingStatus, string> = {
  active: 'Activa',
  paused: 'Pausada',
  sold: 'Vendida',
};

export const LISTING_ISSUE_MESSAGES: Record<ListingIssue, string> = {
  too_short: 'Es demasiado corto.',
  too_long: 'Es demasiado largo.',
  invalid_option: 'Elige una opción.',
  must_be_positive: 'Ingresa un número mayor que 0.',
  must_not_be_negative: 'Ingresa un precio válido (0 o más).',
};

export const PHOTO_ISSUE_MESSAGES: Record<PhotoCountIssue, string> = {
  photos_required: 'Agrega al menos una foto.',
  too_many_photos: 'Puedes subir como máximo 2 fotos.',
};

export const LISTING_RULE_MESSAGES: Record<ListingRule, string> = {
  only_vendors: 'Solo los vendedores pueden publicar.',
  not_owner: 'Solo el vendedor dueño puede modificar esta publicación.',
  not_found: 'La publicación ya no existe.',
};

export function formatPriceUsd(price: number): string {
  return `US$ ${price.toFixed(2)}`;
}

export function formatQuantity(quantity: number, unit: Unit): string {
  return `${quantity} ${UNIT_LABELS[unit]}`;
}

/** "8 caja(s), nuevo sellado" */
export function describeAmount(listing: { quantity: number; unit: Unit; condition: Condition }): string {
  return `${formatQuantity(listing.quantity, listing.unit)}, ${CONDITION_LABELS[listing.condition].toLowerCase()}`;
}
