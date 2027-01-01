import { Linking } from 'react-native';

/** True only in the public web demo (EXPO_PUBLIC_DEMO=1). */
export const DEMO = process.env.EXPO_PUBLIC_DEMO === '1';

/**
 * Opens a call, WhatsApp, UPI or web link.
 * The demo's sample students have made-up numbers, so there it shows
 * what would happen instead of calling or messaging anyone.
 */
export async function openLink(url: string): Promise<unknown> {
  if (DEMO && url.startsWith('tel:')) {
    window.alert('Demo: in the real app this calls the student.');
    return;
  }
  if (DEMO && url.startsWith('https://wa.me/')) {
    const text = url.includes('?text=') ? decodeURIComponent(url.split('?text=')[1]) : '';
    window.alert(text ? 'Demo: in the real app this opens WhatsApp with this message ready to send:\n\n' + text : 'Demo: in the real app this opens a WhatsApp chat.');
    return;
  }
  return Linking.openURL(url);
}
