import { Play } from 'lucide-react'
import { useRef, useState } from 'react'
import observeCaptions from '../../assets/drain-observe.vtt?url'
import observePoster from '../../assets/drain-observe-poster.webp'
import observeVideo from '../../assets/drain-observe.mp4'
import surfaceCaptions from '../../assets/drain-surface.vtt?url'
import surfacePoster from '../../assets/drain-surface-poster.webp'
import surfaceVideo from '../../assets/drain-surface.mp4'
import trapCaptions from '../../assets/drain-trap.vtt?url'
import trapPoster from '../../assets/drain-trap-poster.webp'
import trapVideo from '../../assets/drain-trap.mp4'
import { lessons } from './guideContent'
import type { LessonId } from './guideContent'
import { GuideSteps } from './GuideSteps'

const media = {
  trap: { src: trapVideo, poster: trapPoster, captions: trapCaptions, seconds: 50 },
  surface: { src: surfaceVideo, poster: surfacePoster, captions: surfaceCaptions, seconds: 14 },
  observe: { src: observeVideo, poster: observePoster, captions: observeCaptions, seconds: 9 },
}

export function GuideVideo({ lessonId, initialStep, onStepChange }: {
  lessonId: LessonId
  initialStep?: number
  onStepChange?: (index: number) => void
}) {
  const { src, poster, captions, seconds } = media[lessonId]
  const { title, steps } = lessons[lessonId]
  const video = useRef<HTMLVideoElement>(null)
  const startingIndex = initialStep !== undefined && steps[initialStep] ? initialStep : 0
  const lastIndex = useRef(startingIndex)
  const [activeIndex, setActiveIndex] = useState(startingIndex)
  const [ready, setReady] = useState(false)
  const [showControls, setShowControls] = useState(false)
  const [failed, setFailed] = useState(false)

  function markStep(index: number) {
    if (lastIndex.current === index) return
    lastIndex.current = index
    setActiveIndex(index)
    onStepChange?.(index)
  }

  function seekToStep(index: number) {
    const player = video.current
    const step = steps[index]
    if (!player || !step || !ready || failed) return

    player.pause()
    player.currentTime = step.startsAt
    markStep(index)
  }

  return (
    <>
      <div className="guide-video">
        <div className="video-player">
          <video
            ref={video}
            aria-label={`${title}, ${seconds}-second animation`}
            controls={showControls}
            playsInline
            preload="metadata"
            src={src}
            poster={poster}
            width={960}
            height={600}
            onPlay={() => setShowControls(true)}
            onLoadedMetadata={(event) => {
              if (startingIndex > 0) event.currentTarget.currentTime = steps[startingIndex]?.startsAt ?? 0
              setReady(true)
            }}
            onError={() => setFailed(true)}
            onTimeUpdate={(event) => {
              const time = event.currentTarget.currentTime
              markStep(Math.max(0, steps.findLastIndex((step) => step.startsAt <= time)))
            }}
          >
            <track kind="captions" src={captions} srcLang="en" label="English" />
          </video>
          {!showControls && !failed && (
            <button
              className="video-play"
              type="button"
              aria-label="Play animation"
              onClick={() => {
                void video.current?.play().catch(() => setShowControls(true))
              }}
            >
              <Play size={24} fill="currentColor" aria-hidden="true" />
            </button>
          )}
        </div>
        {failed ? (
          <p className="video-error" role="status">The animation couldn’t load. You can follow the written steps below.</p>
        ) : (
          <div className="video-chapters" role="group" aria-label="Video chapters">
            {steps.map((step, index) => (
              <button
                key={step.startsAt}
                type="button"
                disabled={!ready}
                aria-pressed={index === activeIndex}
                onClick={() => seekToStep(index)}
              >
                {step.chapter}
              </button>
            ))}
          </div>
        )}
      </div>
      <GuideSteps steps={steps} activeIndex={ready && !failed ? activeIndex : null} onOpenStep={seekToStep} />
    </>
  )
}
