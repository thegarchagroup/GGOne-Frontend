/** Slow-drifting glowing blobs behind every page. Pure CSS, pointer-events off. */
export default function AuroraBackground({ dark = false }) {
  return (
    <div className={`aurora${dark ? ' aurora--dark' : ''}`} aria-hidden="true">
      <span className="aurora__blob aurora__blob--1" />
      <span className="aurora__blob aurora__blob--2" />
      <span className="aurora__blob aurora__blob--3" />
      <span className="aurora__grain" />
    </div>
  )
}
