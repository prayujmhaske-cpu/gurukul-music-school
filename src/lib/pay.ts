import { Linking } from 'react-native';
import { notify } from '../components/ui';
import { rupees } from './date';

/** Opens the phone's UPI app (GPay, PhonePe, Paytm…) with the amount pre-filled. The payer confirms in their UPI app. */
export function payByUpi(upi: string, payeeName: string, amount: number, note: string) {
  if (!upi) {
    notify('Online payment not set up yet', 'Please pay your Guru directly, or ask for the UPI ID.');
    return;
  }
  const url = `upi://pay?pa=${encodeURIComponent(upi)}&pn=${encodeURIComponent(payeeName)}&am=${amount}&cu=INR&tn=${encodeURIComponent(note)}`;
  Linking.openURL(url).catch(() => notify('No UPI app found on this device', `Pay ${rupees(amount)} to ${upi}`));
}
