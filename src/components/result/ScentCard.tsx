import { useEffect, useRef, useState } from 'react'
import flipIcon from '../../assets/icons/result/flip.svg'
import { formatPrice } from '../../lib/price'
import type { Recommendation } from '../../lib/recommend'
import type { Perfume } from '../../types'
import PerfumeImage from '../PerfumeImage'
import CardBack from './CardBack'
import { frontReason } from './matchInfo'
import { INTENSITY_FRONT_KO } from './noteInfo'

interface Props {
  index: number
  rec: Recommendation
  hasMemo: boolean
  /** 이미 시향 노트에 남긴 별점(있으면 "이미 맡아본 향" 표시) */
  triedRating?: number
  /** 선물 모드: 호불호 적은 향이면 앞면에 배지를 보여준다 */
  gift?: boolean
  onMemo: (p: Perfume) => void
}

export default function ScentCard({ index, rec, hasMemo, triedRating, gift, onMemo }: Props) {
  const p = rec.perfume
  const [flipped, setFlipped] = useState(false)
  const frontTitle = useRef<HTMLHeadingElement>(null)
  const backTitle = useRef<HTMLHeadingElement>(null)
  const no = String(index + 1).padStart(2, '0')
  const price = formatPrice(p)
  const reason = frontReason(rec, !!gift)

  // 뒤집는 동안에는 두 면이 모두 높이를 차지하고, 끝나면 안 보이는 면은 높이에서 뺀다 → 카드 높이가 보이는 면에 맞는다
  const [collapsed, setCollapsed] = useState<'front' | 'back' | null>('back')
  const collapseTimer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(collapseTimer.current), [])

  const flip = (to: boolean) => {
    setFlipped(to)
    setCollapsed(null)
    window.clearTimeout(collapseTimer.current)
    collapseTimer.current = window.setTimeout(() => setCollapsed(to ? 'front' : 'back'), 450)
    // 뒤집은 뒤 포커스는 보이는 면의 제목으로
    window.setTimeout(() => (to ? backTitle : frontTitle).current?.focus({ preventScroll: true }), 50)
  }

  const face = (side: 'front' | 'back') =>
    `${collapsed === side ? 'absolute inset-0' : 'col-start-1 row-start-1'} flex flex-col rounded-card border p-[25px] [backface-visibility:hidden]`
  const faceStyle = {
    background: `var(--${p.family}-tint)`,
    borderColor: `color-mix(in srgb, var(--${p.family}), transparent 55%)`,
  }

  return (
    <article className="flex-1 [perspective:1400px]" aria-label={`${no}번 시향 후보 ${p.brandKo} ${p.nameKo}`}>
      <div
        className="relative grid h-full grid-rows-1 transition-transform duration-[400ms] ease-out [transform-style:preserve-3d]"
        style={{ transform: flipped ? 'rotateY(180deg)' : 'none' }}
      >
        {/* 앞면: 몇 번째로 맡을지 · 어떤 향인지 · 왜 추천됐는지 */}
        <div className={face('front')} style={faceStyle} inert={flipped} aria-hidden={flipped}>
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-ink font-mono text-[11px] font-bold text-white">{no}</span>
            <span className="text-[15px] font-medium text-ink">{INTENSITY_FRONT_KO[p.intensity]}</span>
            {triedRating !== undefined && (
              <span
                className="ml-auto flex items-center gap-1 rounded-full border bg-card px-2 py-0.5 text-[11px] tracking-[0.2px] text-ink"
                style={{ borderColor: `color-mix(in srgb, var(--${p.family}), var(--ink) 25%)` }}
                aria-label={`이미 맡아본 향, 별점 ${triedRating}점`}
              >
                맡아본 향
                <span aria-hidden="true" className="text-[11px] text-citrus-deep">
                  {'★'.repeat(triedRating)}
                </span>
              </span>
            )}
          </div>

          <div className="flex flex-1 flex-col justify-center gap-4 py-4">
            <div className="mx-auto flex h-72 w-[216px] items-center justify-center overflow-hidden rounded-xl bg-card shadow-[0_1px_2px_rgba(0,0,0,0.05)]">
              <PerfumeImage perfume={p} />
            </div>

            <div className="flex flex-col items-center gap-1 text-center">
              <p className="text-[13px] leading-5 text-slate">{p.brandKo}</p>
              <h2
                ref={frontTitle}
                tabIndex={-1}
                className="min-h-[52px] text-xl font-medium leading-[26px] tracking-[-0.18px] text-ink outline-none"
              >
                {p.nameKo}
              </h2>
            </div>

            <p className="min-h-[39px] text-center text-sm leading-[19.25px] text-ink">"{p.summary}"</p>

            <div className="flex min-h-[58px] flex-wrap content-start justify-center gap-1.5" aria-label="추천 이유">
              {reason.kind === 'chips' ? (
                reason.items.map((t) => (
                  <span key={t} className="rounded-full bg-card px-2.5 py-1 text-[13px] leading-5 text-ink">
                    ✓ {t}
                  </span>
                ))
              ) : (
                <p className="line-clamp-2 text-center text-[13px] leading-5 text-ink">{reason.text}</p>
              )}
            </div>

            <p className={`${price.hasPrice ? 'font-mono font-bold' : ''} border-t border-line/40 pt-3 text-center text-[12px] tracking-[0.55px] text-ink`}>{price.main}</p>
          </div>

          <button
            type="button"
            onClick={() => flip(true)}
            className="flex h-11 items-center justify-center gap-1.5 rounded-xl bg-card/90 text-sm text-ink shadow-[0_1px_2px_rgba(0,0,0,0.05)] hover:bg-card"
          >
            시향 팁 보기 <img src={flipIcon} alt="" width={10.67} height={10.67} />
          </button>
        </div>

        {/* 뒷면 */}
        <CardBack
          className={`${face('back')} justify-between [transform:rotateY(180deg)]`}
          style={{ ...faceStyle, background: `color-mix(in srgb, var(--${p.family}-tint), var(--${p.family}) 30%)` }}
          hidden={!flipped}
          index={index}
          perfume={p}
          hasMemo={hasMemo}
          rec={rec}
          gift={gift}
          titleRef={backTitle}
          onMemo={() => onMemo(p)}
          onFlipBack={() => flip(false)}
        />
      </div>
    </article>
  )
}
