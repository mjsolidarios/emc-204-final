import { useEffect, useRef } from 'react'
import { useTheme } from '@/hooks/use-theme'

export function Aurora() {
    const canvasRef = useRef<HTMLCanvasElement>(null)
    const { theme } = useTheme()
    const timeRef = useRef(0)

    useEffect(() => {
        const canvas = canvasRef.current
        if (!canvas) return

        const ctx = canvas.getContext('2d')
        if (!ctx) return

        const resizeCanvas = () => {
            canvas.width = window.innerWidth
            canvas.height = window.innerHeight
        }
        resizeCanvas()
        window.addEventListener('resize', resizeCanvas)

        const isDark = () => theme === 'dark'

        const animate = () => {
            if (!ctx || !canvas) return
            timeRef.current += 0.005

            ctx.clearRect(0, 0, canvas.width, canvas.height)

            const dark = isDark()

            // Draw multiple aurora layers
            drawAuroraLayer(ctx, canvas, timeRef.current, dark ? 'rgba(45, 212, 191, 0.15)' : 'rgba(45, 212, 191, 0.05)', 0.5)
            drawAuroraLayer(ctx, canvas, timeRef.current * 0.8 + 10, dark ? 'rgba(99, 102, 241, 0.15)' : 'rgba(99, 102, 241, 0.05)', 0.7)
            drawAuroraLayer(ctx, canvas, timeRef.current * 1.2 + 20, dark ? 'rgba(168, 85, 247, 0.1)' : 'rgba(168, 85, 247, 0.03)', 0.9)

            requestAnimationFrame(animate)
        }

        const drawAuroraLayer = (
            ctx: CanvasRenderingContext2D,
            canvas: HTMLCanvasElement,
            time: number,
            color: string,
            baseHeight: number
        ) => {
            ctx.save()
            ctx.beginPath()
            ctx.moveTo(0, canvas.height)

            const segments = 20
            const segmentWidth = canvas.width / segments

            for (let i = 0; i <= segments; i++) {
                const x = i * segmentWidth
                const y = canvas.height * baseHeight +
                    Math.sin(time + i * 0.3) * 50 +
                    Math.cos(time * 0.5 + i * 0.5) * 30

                if (i === 0) {
                    ctx.lineTo(x, y)
                } else {
                    const prevX = (i - 1) * segmentWidth
                    const prevY = canvas.height * baseHeight +
                        Math.sin(time + (i - 1) * 0.3) * 50 +
                        Math.cos(time * 0.5 + (i - 1) * 0.5) * 30

                    const xc = (x + prevX) / 2
                    const yc = (y + prevY) / 2
                    ctx.quadraticCurveTo(prevX, prevY, xc, yc)
                }
            }

            ctx.lineTo(canvas.width, canvas.height)
            ctx.closePath()

            const gradient = ctx.createLinearGradient(0, canvas.height * (baseHeight - 0.2), 0, canvas.height)
            gradient.addColorStop(0, color)
            gradient.addColorStop(0.5, color.replace('0.15', '0.07').replace('0.1', '0.05').replace('0.05', '0.02').replace('0.03', '0.01'))
            gradient.addColorStop(1, 'transparent')

            ctx.fillStyle = gradient
            ctx.filter = 'blur(60px)'
            ctx.fill()
            ctx.restore()
        }

        const animationId = requestAnimationFrame(animate)

        return () => {
            window.removeEventListener('resize', resizeCanvas)
            cancelAnimationFrame(animationId)
        }
    }, [theme])

    return (
        <canvas
            ref={canvasRef}
            className="fixed inset-0 -z-5 h-full w-full pointer-events-none opacity-60"
            style={{ background: 'transparent' }}
        />
    )
}
