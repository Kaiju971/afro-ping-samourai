import './menuMotion.css'
import { useEffect, useRef } from 'react'
import { MenuStage as Stage, type StageMode } from '../game/MenuStage'
import { AFROS, type Save } from '../game/save'
import { SWORDS } from '../game/swords'
import { getCharacter } from '../game/characters'

// Fond 3D des menus : le héros en grand + une courte fiche de son équipement.
export default function MenuStage({ mode, save }: { mode: StageMode; save: Save }) {
  const ref = useRef<HTMLDivElement>(null)
  const stage = useRef<Stage | null>(null)
  const sword = SWORDS.find(s => s.id === save.equipped) ?? SWORDS[0]
  const afro = AFROS.find(a => a.id === save.afro) ?? AFROS[0]

  useEffect(() => {
    const s = new Stage(ref.current!)
    stage.current = s
    s.setCharacter(getCharacter(save.character)) // avant init() : le bon personnage arrive dès le départ
    s.init().catch(console.error)
    return () => s.dispose()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps -- au montage seulement (le personnage de départ est lu une fois)
  useEffect(() => { stage.current?.setLook(sword.color, afro.color) }, [sword.color, afro.color])
  useEffect(() => { stage.current?.setMode(mode) }, [mode])
  useEffect(() => { stage.current?.setCharacter(getCharacter(save.character)) }, [save.character])

  return (
    <>
      <div className="stage" ref={ref} />
      <div className="vignette" />
    </>
  )
}

