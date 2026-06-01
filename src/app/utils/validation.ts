export function validateEmail(email: string): { isValid: boolean; error?: string } {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email) return { isValid: false, error: "L'email est requis" };
  if (!re.test(email)) return { isValid: false, error: "Format d'email invalide" };
  return { isValid: true };
}

export function validatePhone(phone: string): { isValid: boolean; error?: string } {
  const cleaned = phone.replace(/\s/g, '');
  const re = /^(0[67]\d{8})$/;
  if (!phone) return { isValid: false, error: 'Le téléphone est requis' };
  if (!re.test(cleaned)) return { isValid: false, error: 'Format invalide (ex: 06 XX XX XX XX)' };
  return { isValid: true };
}

export function validateAddress(
  street: string,
  postalCode: string,
  city: string,
): { isValid: boolean; errors: Record<string, string> } {
  const errors: Record<string, string> = {};
  if (!street || street.length < 5) errors.street = 'Adresse trop courte (min 5 caractères)';
  if (!postalCode || !/^\d{5}$/.test(postalCode)) errors.postalCode = 'Code postal invalide (5 chiffres)';
  if (!city || city.length < 2) errors.city = 'Ville trop courte';
  return { isValid: Object.keys(errors).length === 0, errors };
}

export function validatePassword(password: string): { isValid: boolean; error?: string } {
  if (!password) return { isValid: false, error: 'Le mot de passe est requis' };
  if (password.length < 8) return { isValid: false, error: 'Minimum 8 caractères' };
  return { isValid: true };
}
