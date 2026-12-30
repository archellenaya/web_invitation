import { CandySoundToggle } from '../components/decorations/CandyEffects'
import { Candy } from '../components/decorations/Candy'
import { Portrait } from '../components/ui/Portrait'
import { portraits } from '../config/assets'
import { event } from '../config/event'

export function InvitationMessage() {
  return (
    <section id="invitation" data-narration="invitation" className="keepsake" tabIndex={-1} aria-label="Invitation message">
      <div className="frame">
        <Portrait photo={portraits[0]} sizes="(max-width: 560px) 53vw, 280px" />
      </div>
      {event.messages.invitation.map(line => <p key={line}>{line}</p>)}
      <CandySoundToggle />
      <Candy name="rainbow" />
      <Candy name="candy-cane" />
      <Candy name="lollipop" />
      <Candy name="cupcake" />
    </section>
  )
}
