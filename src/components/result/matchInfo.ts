import type { Recommendation } from '../../lib/recommend'
import type { Perfume } from '../../types'

/** 선물 모드: 데이터(호불호·세기)로 설명하는 한 줄. 예: "호불호가 적고 가벼운 향이에요" */
export function giftReason(p: Perfume): string {
  const taste = { low: '호불호가 적고', mid: '개성은 있지만 대중적이고', high: '취향이 갈릴 수 있고' }[p.polarizing]
  const strength = { light: '가벼운 향이에요', medium: '세기가 보통인 향이에요', strong: '진한 향이에요' }[p.intensity]
  return `${taste} ${strength}`
}

/** "분위기 3개 중 2개 · 향기 1개 중 1개가 맞아요" */
export function matchLine(rec: Recommendation): string {
  const parts: string[] = []
  if (rec.moodMatch.total > 0) parts.push(`분위기 ${rec.moodMatch.total}개 중 ${rec.moodMatch.matched}개`)
  if (rec.scentMatch.total > 0) parts.push(`향기 ${rec.scentMatch.total}개 중 ${rec.scentMatch.matched}개`)
  return parts.length > 0 ? `${parts.join(' · ')}가 맞아요` : '호불호가 적은 향 위주로 골랐어요'
}

export type FrontReason = { kind: 'chips'; items: string[] } | { kind: 'text'; text: string }

/** 앞면 "왜 추천됐는지": 고른 것 중 이 향수와 맞는 것만 ✓ 칩으로. 선물·닮은 향 찾기는 한 줄 문장 */
export function frontReason(rec: Recommendation, gift: boolean): FrontReason {
  if (gift) return { kind: 'text', text: giftReason(rec.perfume) }
  if (rec.similarTo) {
    return { kind: 'text', text: rec.reasons.length > 0 ? `닮은 점 · ${rec.reasons.join(' · ')}` : `닮은 향 · ${rec.similarTo.likedName}` }
  }
  const items = [...rec.moodDetail.filter((m) => m.weight > 0).map((m) => m.label), ...rec.scentLabels]
  if (items.length > 0) return { kind: 'chips', items }
  return { kind: 'text', text: rec.moodMatch.total + rec.scentMatch.total > 0 ? '고른 느낌과 비슷한 향을 함께 골랐어요' : matchLine(rec) }
}
