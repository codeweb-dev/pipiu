"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { Surface, Volume2, VolumeX, cn } from "@pipiu/ui"
import { useWebAudioActions } from "./providers"

const LAUNCH_VIDEO_SRC = "/videos/pipiu-launch.mp4"

export function HomeLaunchVideo() {
  const { beginMediaPlayback } = useWebAudioActions()

  const videoRef = useRef<HTMLVideoElement | null>(null)
  const releaseMediaRef = useRef<(() => void) | null>(null)
  const soundOnRef = useRef(false)

  const [soundOn, setSoundOn] = useState(false)
  const [announcement, setAnnouncement] = useState("")

  const releaseMediaSuppression = useCallback(() => {
    const release = releaseMediaRef.current
    if (release) {
      releaseMediaRef.current = null
      release()
    }
  }, [])

  const muteVideo = useCallback(
    (announce?: string) => {
      const video = videoRef.current
      soundOnRef.current = false
      setSoundOn(false)
      releaseMediaSuppression()
      if (video) {
        video.muted = true
        video.loop = true
      }
      if (announce) {
        setAnnouncement(announce)
      }
    },
    [releaseMediaSuppression],
  )

  const claimMediaSuppression = useCallback(() => {
    if (!releaseMediaRef.current) {
      releaseMediaRef.current = beginMediaPlayback(() => {
        muteVideo("Launch video muted")
      })
    }
  }, [beginMediaPlayback, muteVideo])

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    video.defaultMuted = true
    video.muted = true
    video.loop = true
    if (video.paused) {
      void video.play().catch(() => {})
    }

    function handleVisibilityChange() {
      if (document.visibilityState === "visible" && video && video.paused) {
        if (!soundOnRef.current) {
          video.muted = true
          video.loop = true
        }
        void video.play().catch(() => {})
      }
    }

    document.addEventListener("visibilitychange", handleVisibilityChange)

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange)
      soundOnRef.current = false
      releaseMediaSuppression()
      if (!video.paused) {
        video.pause()
      }
    }
  }, [releaseMediaSuppression])

  const handleToggleSound = useCallback(() => {
    const video = videoRef.current
    if (!video) return

    if (soundOnRef.current) {
      muteVideo("Launch video muted")
      if (video.paused) {
        void video.play().catch(() => {})
      }
      return
    }

    soundOnRef.current = true
    setSoundOn(true)
    claimMediaSuppression()

    video.loop = false
    video.muted = false
    video.currentTime = 0
    setAnnouncement("Watching launch video with sound from the beginning")

    const playPromise = video.play()
    if (playPromise && typeof playPromise.catch === "function") {
      void playPromise.catch(() => {
        muteVideo("Unable to play with sound. Video muted")
        if (video.paused) {
          void video.play().catch(() => {})
        }
      })
    }
  }, [claimMediaSuppression, muteVideo])

  const handleEnded = useCallback(() => {
    const video = videoRef.current
    if (!video) return

    if (soundOnRef.current) {
      muteVideo("Launch video finished and returned to muted playback")
    } else {
      video.muted = true
      video.loop = true
    }

    video.currentTime = 0
    void video.play().catch(() => {})
  }, [muteVideo])

  const handleVolumeChange = useCallback(() => {
    const video = videoRef.current
    if (!video) return
    const isEffectivelyMuted = video.muted || video.volume === 0
    if (isEffectivelyMuted && soundOnRef.current) {
      muteVideo("Launch video muted")
    }
  }, [muteVideo])

  return (
    <section className="home-launch-video mt-12 sm:mt-14" aria-label="Pipiu launch video">
      <Surface
        variant="default"
        padding="none"
        radius="2xl"
        className="launch-video-shell overflow-hidden border-black/[0.08] bg-background"
      >
        <div className="relative aspect-video w-full bg-background">
          <video
            ref={videoRef}
            className="pointer-events-none block size-full bg-background object-contain select-none"
            autoPlay
            muted
            loop={!soundOn}
            playsInline
            preload="auto"
            disablePictureInPicture
            width={1920}
            height={1080}
            aria-label="Pipiu launch motion graphic demonstrating 24 procedural UI sounds and native spatial audio"
            onEnded={handleEnded}
            onVolumeChange={handleVolumeChange}
            onError={() => {
              if (soundOnRef.current) {
                muteVideo()
              }
            }}
          >
            <source src={LAUNCH_VIDEO_SRC} type="video/mp4" />
          </video>
        </div>
      </Surface>

      <div className="mt-3 flex justify-center">
        <button
          type="button"
          onClick={handleToggleSound}
          aria-pressed={soundOn}
          aria-label={
            soundOn
              ? "Sound on. Mute launch video"
              : "Watch with sound. Restart launch video with audio"
          }
          className={cn(
            "launch-video-sound-toggle inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-full px-3.5 py-1.5 transition-[color,transform] duration-150 ease-[var(--motion-ease-out)] active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100",
            soundOn ? "text-foreground" : "text-muted-foreground hover:text-foreground",
          )}
        >
          <span key={soundOn ? "on" : "off"} className="icon-swap inline-flex">
            {soundOn ? (
              <Volume2 className="size-4 text-foreground" aria-hidden="true" />
            ) : (
              <VolumeX className="size-4" aria-hidden="true" />
            )}
          </span>
          <span>{soundOn ? "Sound on" : "Watch with sound"}</span>
        </button>
      </div>

      <div className="sr-only" role="status" aria-live="polite">
        {announcement}
      </div>
    </section>
  )
}
