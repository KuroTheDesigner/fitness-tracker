import { LocalNotifications } from '@capacitor/local-notifications'

// Android fires this alarm even when the screen is off or the app is closed.
async function schedule(time) {
  await LocalNotifications.cancel({ notifications: [{ id: 1 }] })
  if (!(time > Date.now())) return
  const { display } = await LocalNotifications.requestPermissions()
  if (display !== 'granted') return
  await LocalNotifications.createChannel({
    id: 'rest',
    name: 'Rest timer',
    importance: 4,
    vibration: true,
  })
  await LocalNotifications.schedule({
    notifications: [
      {
        id: 1,
        title: 'Rest over',
        body: 'Start your next set.',
        channelId: 'rest',
        schedule: { at: new Date(time), allowWhileIdle: true },
      },
    ],
  })
}

let last = Promise.resolve()
export const alertAt = (time) => {
  last = last.then(() => schedule(time)).catch(() => {})
}
