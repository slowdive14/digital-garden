// Interactive drawings inside notes (see noteWidget.inline.ts). Renders nothing
// itself; it only brings the script and styles.

import type { QuartzComponent, QuartzComponentConstructor } from "../quartz/components/types"
import script from "./noteWidget.inline"
import style from "./noteWidget.scss"

const NoteWidget: QuartzComponent = () => null

NoteWidget.css = style
NoteWidget.afterDOMLoaded = script

export default (() => NoteWidget) satisfies QuartzComponentConstructor
