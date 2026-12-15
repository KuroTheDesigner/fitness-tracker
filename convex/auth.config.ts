import { googleClientId } from './googleClient'

export default {
  providers: googleClientId
    ? [{ domain: 'https://accounts.google.com', applicationID: googleClientId }]
    : [],
}
