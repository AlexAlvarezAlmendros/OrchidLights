/**
 * The model, offered where the work is: a button next to the plain one.
 *
 * "Crear botonera" stays what it was; beside it, on a desk whose assistant is
 * set up, there is "Botonera con IA". This module is the two things every
 * such button shares: knowing whether there is an assistant to ask, and the
 * sheet in which the asking happens -- an optional word about what is wanted,
 * each thing the model does as it does it, a way to stop it, and what came of
 * it. A desk with no assistant shows none of this, rather than a button that
 * answers "set me up first".
 *
 * Light on purpose: the provider SDKs and the tasks themselves are loaded by
 * the caller's `hacer`, when somebody actually asks.
 */

import { useEffect, useRef, useState } from 'react'
import { type AiSettings, api } from './api'
import { t } from './i18n'
import { Sheet } from './ui'

/** Whether there is a model to ask. A local OpenAI-style one needs no key. */
export function asistenteListo(ajustes: AiSettings | null): ajustes is AiSettings {
  return (
    ajustes !== null && (ajustes.provider === 'openai' || ajustes.providers.anthropic.configured)
  )
}

/**
 * The assistant's settings when it is ready to be asked, null otherwise --
 * while loading, when it is not set up, and on a daemon that has none.
 */
export function useIA(): AiSettings | null {
  const [ajustes, setAjustes] = useState<AiSettings | null>(null)

  useEffect(() => {
    let vivo = true
    /* Inside the promise: a daemon from before the assistant has no such call
       to make, and that is "no assistant", not a crash. */
    Promise.resolve()
      .then(() => api.aiSettings())
      .then((leidos) => {
        if (vivo) setAjustes(asistenteListo(leidos) ? leidos : null)
      })
      .catch(() => {
        if (vivo) setAjustes(null)
      })
    return () => {
      vivo = false
    }
  }, [])

  return ajustes
}

export interface ControlDeTarea {
  signal: AbortSignal
  paso: (texto: string) => void
}

type Fase =
  | { tipo: 'pidiendo' }
  | { tipo: 'trabajando' }
  | { tipo: 'hecho'; resumen: string }
  | { tipo: 'fallo'; mensaje: string }

function esAbort(causa: unknown): boolean {
  return (
    causa instanceof Error && (causa.name === 'AbortError' || causa.name === 'APIUserAbortError')
  )
}

export function TareaIA({
  titulo,
  explicacion,
  etiqueta,
  ejemplo,
  obligatoria = false,
  hacer,
  onClose,
}: {
  titulo: string
  /** What it is going to do, in a sentence, before anything is spent. */
  explicacion: string
  /** The label of the one field: what the person may say about what they want. */
  etiqueta: string
  ejemplo?: string
  /** True when there is nothing to do without the person's words: a script. */
  obligatoria?: boolean
  /** Does the task and says, in a line, what came of it. */
  hacer: (instruccion: string, control: ControlDeTarea) => Promise<string>
  onClose: () => void
}) {
  const [instruccion, setInstruccion] = useState('')
  const [fase, setFase] = useState<Fase>({ tipo: 'pidiendo' })
  const [pasos, setPasos] = useState<string[]>([])
  const corte = useRef<AbortController | null>(null)
  const montado = useRef(true)

  /* Closing the sheet mid-task stops the task: one that kept going where
     nobody can see it would write to the console of somebody who had walked
     away from it. */
  useEffect(() => {
    montado.current = true
    return () => {
      montado.current = false
      corte.current?.abort()
    }
  }, [])

  const falta = obligatoria && instruccion.trim() === ''

  const empezar = () => {
    if (falta || fase.tipo === 'trabajando') return
    const control = new AbortController()
    corte.current = control
    setPasos([])
    setFase({ tipo: 'trabajando' })
    hacer(instruccion.trim(), {
      signal: control.signal,
      paso: (texto) => {
        if (montado.current) setPasos((antes) => [...antes, texto])
      },
    })
      .then((resumen) => {
        if (montado.current) setFase({ tipo: 'hecho', resumen })
      })
      .catch((causa: unknown) => {
        if (!montado.current) return
        if (control.signal.aborted || esAbort(causa)) setFase({ tipo: 'pidiendo' })
        else
          setFase({
            tipo: 'fallo',
            mensaje: causa instanceof Error ? causa.message : String(causa),
          })
      })
      .finally(() => {
        if (corte.current === control) corte.current = null
      })
  }

  const trabajando = fase.tipo === 'trabajando'

  return (
    /* While it works the sheet has to be answered with Parar: a stray tap on
       the dimmed page would otherwise throw away a task half done. */
    <Sheet label={titulo} size="m" onClose={onClose} className="ai-task" dismissable={!trabajando}>
      <form
        className="sheet-form"
        onSubmit={(event) => {
          event.preventDefault()
          empezar()
        }}
      >
        <h2>{titulo}</h2>
        <p className="hint">{explicacion}</p>

        {fase.tipo !== 'hecho' && (
          <label className="field">
            <span>
              {etiqueta}
              {!obligatoria && ` (${t('opcional')})`}
            </span>
            <textarea
              rows={3}
              value={instruccion}
              placeholder={ejemplo}
              disabled={trabajando}
              onChange={(event) => setInstruccion(event.target.value)}
            />
          </label>
        )}

        {pasos.length > 0 && (
          <ol className="ai-task-steps" aria-label={t('Lo que ha hecho')}>
            {pasos.map((paso, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: the list only grows; position is identity
              <li key={i}>{paso}</li>
            ))}
          </ol>
        )}

        {trabajando && (
          <output className="hint" aria-live="polite">
            {t('trabajando…')}
          </output>
        )}
        {fase.tipo === 'hecho' && (
          <output className="ai-task-result">
            {fase.resumen} <span className="hint">{t('Se deshace con Deshacer, de una vez.')}</span>
          </output>
        )}
        {fase.tipo === 'fallo' && (
          <p className="editor-error" role="alert">
            {fase.mensaje}
          </p>
        )}

        <div className="sheet-actions">
          {fase.tipo === 'hecho' ? (
            <button type="button" className="primary" onClick={onClose}>
              {t('Cerrar')}
            </button>
          ) : trabajando ? (
            <button type="button" className="danger" onClick={() => corte.current?.abort()}>
              {t('Parar')}
            </button>
          ) : (
            <>
              <button type="button" onClick={onClose}>
                {t('Cancelar')}
              </button>
              <button type="submit" className="primary" disabled={falta}>
                {fase.tipo === 'fallo' ? t('Probar otra vez') : t('Hacerlo')}
              </button>
            </>
          )}
        </div>
      </form>
    </Sheet>
  )
}
