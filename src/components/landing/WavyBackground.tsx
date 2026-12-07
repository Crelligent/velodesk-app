'use client'

import React, { useEffect, useRef } from 'react'

interface WavyBackgroundProps {
  rotation?: number;
  opacity?: number;
  className?: string;
  gradientColors?: [string, string, string, string, string];
  scale?: number;
  offsetY?: string;
  animate?: boolean;
}

const DEFAULT_COLORS: [string, string, string, string, string] = [
  'rgba(123, 97, 255, 0)',     // Transparent #7B61FF
  'rgba(123, 97, 255, 0.7)',   // #7B61FF
  'rgba(91, 141, 239, 0.7)',   // #5B8DEF
  'rgba(56, 189, 248, 0.7)',   // #38BDF8
  'rgba(56, 189, 248, 0)',     // Transparent #38BDF8
]

const LOGICAL_WIDTH = 1440
const LOGICAL_HEIGHT = 1000
const LINE_COUNT = 70

export default function WavyBackground({
  rotation = 0,
  opacity = 0.6,
  className = '',
  scale = 1.0,
  offsetY = '-50%',
  gradientColors = DEFAULT_COLORS,
  animate = true,
}: WavyBackgroundProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const container = containerRef.current
    if (!canvas || !container) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = LOGICAL_WIDTH * dpr
    canvas.height = LOGICAL_HEIGHT * dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    const gradient = ctx.createLinearGradient(0, 0, LOGICAL_WIDTH, 0)
    gradient.addColorStop(0, gradientColors[0])
    gradient.addColorStop(0.2, gradientColors[1])
    gradient.addColorStop(0.5, gradientColors[2])
    gradient.addColorStop(0.8, gradientColors[3])
    gradient.addColorStop(1, gradientColors[4])

    const drawFrame = (t: number) => {
      ctx.clearRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT)
      ctx.strokeStyle = gradient
      ctx.lineWidth = 1.4

      for (let i = 0; i < LINE_COUNT; i++) {
        const w1 = Math.sin(t * 0.75 + i * 0.11)
        const w2 = Math.cos(t * 0.55 - i * 0.09)
        const w3 = Math.sin(t * 0.45 + i * 0.07 + 1.4)

        const startY = 150 + i * 14 + w1 * 26
        const cp1x = 400 + w2 * 55
        const cp1y = 400 - i * 9 + w1 * 52 + w3 * 22
        const cp2x = 900 - w1 * 55
        const cp2y = 700 + i * 19 + w2 * 60 - w3 * 20
        const endY = 250 + i * 12 + w3 * 28

        ctx.beginPath()
        ctx.moveTo(-100, startY)
        ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, 1540, endY)
        ctx.stroke()
      }
    }

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!animate || reducedMotion) {
      drawFrame(0)
      return
    }

    let rafId = 0
    let isVisible = true
    const startTime = performance.now()

    const tick = (now: number) => {
      if (!isVisible || document.hidden) {
        rafId = 0
        return
      }
      drawFrame((now - startTime) * 0.001)
      rafId = requestAnimationFrame(tick)
    }

    const startLoop = () => {
      if (!rafId && isVisible && !document.hidden) {
        rafId = requestAnimationFrame(tick)
      }
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting
        if (isVisible) startLoop()
      },
      { threshold: 0 }
    )
    observer.observe(container)

    const onVisibilityChange = () => {
      if (!document.hidden) startLoop()
    }
    document.addEventListener('visibilitychange', onVisibilityChange)

    startLoop()

    return () => {
      if (rafId) cancelAnimationFrame(rafId)
      observer.disconnect()
      document.removeEventListener('visibilitychange', onVisibilityChange)
    }
  }, [animate, gradientColors])

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`absolute inset-0 z-0 overflow-hidden pointer-events-none ${className}`}
      style={{ opacity }}
    >
      <canvas
        ref={canvasRef}
        className="absolute top-1/2 left-1/2 w-[1440px] h-[1000px]"
        style={{
          transform: `translate(-50%, ${offsetY}) rotate(${rotation}deg) scale(${scale})`,
          minWidth: '100vw',
          minHeight: '100vh',
        }}
      />
      {/* Top and Bottom Fade Masks */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#04060D] via-transparent to-[#04060D]" />
    </div>
  )
}
