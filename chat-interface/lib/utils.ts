export function cn(...classes: (string | undefined | false | null)[]): string {
  return classes.filter(Boolean).join(' ');
}

export function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function generateId(): string {
  return Math.random().toString(36).slice(2, 11);
}

export function categoryLabel(category: string | null | undefined): string {
  if (!category) return '';
  const labels: Record<string, string> = {
    hours: 'Hours',
    location: 'Location',
    menu: 'Menu',
    ordering: 'Ordering',
    pricing: 'Pricing',
    allergens: 'Allergens ⚠️',
    payment: 'Payment',
    amenities: 'Amenities',
    general: 'General',
  };
  return labels[category] ?? category;
}

export function loadMessages(): import('./types').Message[] {
  if (typeof window === 'undefined') return [];
  try {
    return JSON.parse(localStorage.getItem('ssb_chat_messages') ?? '[]');
  } catch {
    return [];
  }
}

export function saveMessages(messages: import('./types').Message[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem('ssb_chat_messages', JSON.stringify(messages.slice(-50)));
}
