import { Haptics, ImpactStyle } from '@capacitor/haptics';

export function tap(enabled: boolean) {
  if (enabled) Haptics.impact({ style: ImpactStyle.Light }).catch(() => {});
}

export function buzz(enabled: boolean) {
  if (enabled) Haptics.vibrate({ duration: 60 }).catch(() => {});
}
