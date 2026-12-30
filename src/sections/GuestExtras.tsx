import { event } from '../config/event'
import { Closing } from './Closing'
import { Gallery } from './Gallery'
import { RSVP } from './RSVP'

export default function GuestExtras() {
  return (
    <>
      {event.features.gallery && <Gallery paths={event.galleryPaths} />}
      {event.features.rsvp && <RSVP />}
      <Closing />
    </>
  )
}
