import ResumeViewer from './ResumeViewer'

// The resume takes over the whole screen: no site header, no footer, nothing to
// scroll past. The viewer's own top bar carries the way back home.
export default function ResumePage() {
  return <ResumeViewer />
}
