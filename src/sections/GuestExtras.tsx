import { CandyTrail } from '../components/decorations/CandyTrail'
import { galleryImages } from '../config/gallery'
import { event } from '../config/event'
import { Closing } from './Closing'
import { Gallery } from './Gallery'
import { RSVP } from './RSVP'

export default function GuestExtras({ guest }: { guest: string }) {
  return (
    <>
      {event.features.gallery && galleryImages.length > 0 && <><CandyTrail /><Gallery photos={galleryImages} /></>}
      {event.features.rsvp && <RSVP />}
      <CandyTrail />
      <Closing guest={guest} />
    </>
  )
}
