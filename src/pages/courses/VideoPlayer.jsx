import { CirclePlay, ExternalLink, Pause, Play, RotateCcw } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { clipFor } from '../../data/demo/courseVideos'
import { useI18n } from '../../i18n/I18nProvider'

// The stand-in player runs a whole lecture in this many seconds
const SIMULATED_SECONDS = 12
const TICK_MS = 250
// How long to wait for YouTube before showing the stand-in
const LOAD_TIMEOUT_MS = 10000

// YouTube's player script is loaded once, the first time a lecture is opened
let youtubeApi = null
function loadYouTube() {
  youtubeApi ??= new Promise((resolve, reject) => {
    if (window.YT?.Player) {
      resolve(window.YT)
      return
    }
    const script = document.createElement('script')
    const fail = () => {
      // Forget the failure, so the next lecture tries again
      youtubeApi = null
      script.remove()
      reject(new Error('YouTube did not load'))
    }
    const timer = setTimeout(fail, LOAD_TIMEOUT_MS)
    window.onYouTubeIframeAPIReady = () => {
      clearTimeout(timer)
      resolve(window.YT)
    }
    script.src = 'https://www.youtube.com/iframe_api'
    script.async = true
    script.onerror = () => {
      clearTimeout(timer)
      fail()
    }
    document.head.append(script)
  })
  return youtubeApi
}

function clock(seconds, num) {
  const m = Math.floor(seconds / 60)
  const s = Math.floor(seconds % 60)
  return `${num(m)}:${num(s).padStart(2, num(0))}`
}

// Stand-in shown when YouTube cannot be reached or a video was taken down: a poster with a simulated play bar, so watch progress still works
function Placeholder({ lecture, courseTitle, onWatched }) {
  const { t, L, num } = useI18n()
  const [progress, setProgress] = useState(0)
  const [playing, setPlaying] = useState(false)
  const reported = useRef(false)
  const total = Number(lecture.minutes) * 60

  // Playing stops by itself at the end
  const running = playing && progress < 1

  useEffect(() => {
    if (!running) return undefined
    const timer = setInterval(() => {
      setProgress((p) => Math.min(1, p + TICK_MS / 1000 / SIMULATED_SECONDS))
    }, TICK_MS)
    return () => clearInterval(timer)
  }, [running])

  useEffect(() => {
    if (progress < 1 || reported.current) return
    reported.current = true
    onWatched()
  }, [progress, onWatched])

  function toggle() {
    if (progress >= 1) {
      setProgress(0)
      setPlaying(true)
    } else {
      setPlaying(!playing)
    }
  }

  return (
    <div className="overflow-hidden rounded-2xl bg-brand text-brand-ink">
      <div className="relative grid aspect-video place-items-center p-5 text-center sm:p-8">
        <div className="max-w-md">
          <p className="text-xs font-semibold tracking-[0.12em] text-brand-ink/60 uppercase">{L(courseTitle)}</p>
          <p className="mt-2 font-display text-xl leading-tight font-semibold sm:text-3xl">{L(lecture.title)}</p>
          <p className="mt-2 text-sm text-brand-ink/70 tabular-nums">{t('courses.minutes', { n: num(Number(lecture.minutes)) })}</p>
          <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-ink">
            <CirclePlay className="size-3.5" /> {t('courses.player.placeholder')}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-3 border-t border-brand-ink/15 px-4 py-3">
        <button
          type="button"
          onClick={toggle}
          aria-label={running ? t('courses.player.pause') : progress >= 1 ? t('courses.player.replay') : t('courses.player.play')}
          className="grid size-10 shrink-0 place-items-center rounded-full bg-accent text-accent-ink"
        >
          {running ? <Pause className="size-5" /> : progress >= 1 ? <RotateCcw className="size-5" /> : <Play className="size-5" />}
        </button>
        <label className="min-w-0 flex-1">
          <span className="sr-only">{t('courses.player.seek')}</span>
          <input
            type="range"
            min="0"
            max="100"
            value={Math.round(progress * 100)}
            onChange={(e) => setProgress(Number(e.target.value) / 100)}
            className="w-full accent-[var(--accent)]"
          />
        </label>
        <span className="shrink-0 text-xs text-brand-ink/70 tabular-nums">
          {clock(progress * total, num)} / {clock(total, num)}
        </span>
      </div>
    </div>
  )
}

// Plays a few seconds of a public YouTube video for each lecture, with a credit to its channel.
// Falls back to the stand-in when the video cannot play.
export default function VideoPlayer({ courseId, lecture, courseTitle, onWatched }) {
  const { t } = useI18n()
  const [failed, setFailed] = useState(false)
  const holder = useRef(null)
  const watched = useRef(onWatched)
  const clip = useMemo(() => clipFor(courseId, lecture.id), [courseId, lecture.id])
  const label = t('courses.player.videoLabel')

  useEffect(() => {
    watched.current = onWatched
  }, [onWatched])

  useEffect(() => {
    if (failed) return undefined
    let player
    let gone = false
    // YouTube swaps this element for its iframe, so it is made here and not by React
    const slot = document.createElement('div')
    holder.current.append(slot)
    const box = holder.current

    loadYouTube()
      .then((YT) => {
        if (gone) return
        player = new YT.Player(slot, {
          host: 'https://www.youtube-nocookie.com',
          width: '100%',
          height: '100%',
          videoId: clip.id,
          playerVars: { start: clip.start, end: clip.end, playsinline: 1, rel: 0 },
          events: {
            onReady: () => {
              if (!gone) player.getIframe().title = label
            },
            onError: () => {
              if (!gone) setFailed(true)
            },
            onStateChange: ({ data }) => {
              if (gone || data !== YT.PlayerState.ENDED) return
              watched.current()
              // Ready the same clip again, so replay does not run the whole video
              player.cueVideoById({ videoId: clip.id, startSeconds: clip.start, endSeconds: clip.end })
            },
          },
        })
      })
      .catch(() => {
        if (!gone) setFailed(true)
      })

    return () => {
      gone = true
      player?.destroy?.()
      box.replaceChildren()
    }
  }, [clip, failed, label])

  if (failed) return <Placeholder lecture={lecture} courseTitle={courseTitle} onWatched={onWatched} />

  return (
    <div>
      <div ref={holder} className="aspect-video w-full overflow-hidden rounded-2xl bg-black [&>iframe]:size-full" />
      <p className="mt-2 text-xs break-words text-ink-2">
        {t('courses.player.clipFrom')}{' '}
        <a href={clip.url} target="_blank" rel="noreferrer" className="font-medium underline underline-offset-2 hover:text-ink">
          {clip.title} · {clip.channel} <ExternalLink className="inline size-3" aria-hidden="true" />
        </a>
      </p>
    </div>
  )
}
