export function browserAlertPermission(): NotificationPermission | 'unsupported' {
  return typeof window !== 'undefined' && 'Notification' in window
    ? Notification.permission
    : 'unsupported'
}

export async function requestBrowserAlerts(): Promise<NotificationPermission | 'unsupported'> {
  if (browserAlertPermission() === 'unsupported') return 'unsupported'
  return Notification.requestPermission()
}

export function sendBrowserAlert(title: string, body: string, tag: string) {
  if (browserAlertPermission() !== 'granted') return
  new Notification(title, { body, tag })
}
