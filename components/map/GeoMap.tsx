'use client'

import { useRef, useEffect, useState } from 'react'
import 'leaflet/dist/leaflet.css'
import type { Opportunity } from '@/types'
import { TIER_CONFIG, MINERAL_CONFIG } from '@/types'

/* ─── Tile presets (all free, no API key) ─── */

export const MAP_STYLES = {
  dark: {
    url: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
    attribution: '&copy; OSM &copy; CARTO',
  },
  satellite: {
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: '&copy; Esri, Maxar',
  },
  outdoors: {
    url: 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',
    attribution: '&copy; OSM &copy; CARTO',
  },
} as const

export type MapStyleKey = keyof typeof MAP_STYLES

/* ─── Props ─── */

export interface GeoMapProps {
  opportunities: Opportunity[]
  selectedId?: number | null
  onSelect?: (opp: Opportunity | null) => void
  showBuffers?: boolean
  showHeatmap?: boolean
  mapStyle?: MapStyleKey
}

/* ─── Popup builder ─── */

function buildPopupHTML(opp: Opportunity): string {
  const tierCfg = TIER_CONFIG[opp.score_tier]
  const mineralTags = opp.minerals
    .map((m) => {
      const cfg = MINERAL_CONFIG[m] ?? { color: '#6B7280' }
      return `<span style="display:inline-flex;align-items:center;gap:4px;padding:2px 8px;border-radius:999px;font-size:10px;font-family:'JetBrains Mono',monospace;background:${cfg.color}14;border:1px solid ${cfg.color}30;color:${cfg.color}"><span style="width:5px;height:5px;border-radius:50%;background:${cfg.color}"></span>${m}</span>`
    })
    .join(' ')
  const location = [opp.municipality, opp.state_province].filter(Boolean).join(', ')

  return `<div style="width:220px;padding:12px;font-family:'Plus Jakarta Sans',system-ui,sans-serif">
    <div style="display:flex;align-items:start;gap:8px;margin-bottom:8px">
      <div style="width:36px;height:36px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-family:'Playfair Display',Georgia,serif;font-weight:700;font-size:14px;border:2px solid ${tierCfg.color};background:${tierCfg.color}14;color:${tierCfg.color};flex-shrink:0">${opp.score_total}</div>
      <div style="min-width:0;flex:1">
        <div style="font-family:'Playfair Display',Georgia,serif;font-weight:500;color:#F0ECE6;font-size:14px;line-height:1.2;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${opp.project_name}</div>
        <div style="font-size:10px;color:#727E91;margin-top:2px">${opp.company}</div>
      </div>
    </div>
    <div style="display:flex;flex-wrap:wrap;gap:4px;margin-bottom:8px">${mineralTags}</div>
    ${location ? `<div style="font-size:10px;color:#505A6B;font-family:'JetBrains Mono',monospace;margin-bottom:8px">${location}</div>` : ''}
    <a href="/opportunities/${opp.filing_id}" style="display:block;text-align:center;font-size:11px;font-weight:500;color:#DEB550;text-decoration:none;padding:6px;border-radius:8px;background:rgba(200,154,45,0.1);border:1px solid rgba(200,154,45,0.15);transition:all 0.2s">Ver ficha completa &rarr;</a>
  </div>`
}

/* ─── Component ─── */

export function GeoMap({
  opportunities,
  selectedId,
  onSelect,
  showBuffers = false,
  showHeatmap = false,
  mapStyle = 'dark',
}: GeoMapProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<L.Map | null>(null)
  const tileRef = useRef<L.TileLayer | null>(null)
  const markersGroupRef = useRef<L.LayerGroup | null>(null)
  const buffersGroupRef = useRef<L.LayerGroup | null>(null)
  const heatGroupRef = useRef<L.LayerGroup | null>(null)
  const [mapReady, setMapReady] = useState(false)

  const propsRef = useRef({ onSelect })
  propsRef.current = { onSelect }

  /* ─── Initialize map ─── */
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return
    let cancelled = false

    ;(async () => {
      const L = (await import('leaflet')).default
      if (cancelled || !containerRef.current) return

      const map = L.map(containerRef.current, {
        center: [-12, -52],
        zoom: 5,
        zoomControl: false,
        attributionControl: false,
      })

      L.control.zoom({ position: 'topright' }).addTo(map)
      L.control.scale({ position: 'bottomleft', metric: true, imperial: false }).addTo(map)

      const style = MAP_STYLES[mapStyle]
      tileRef.current = L.tileLayer(style.url, { attribution: style.attribution, maxZoom: 18 }).addTo(map)

      // Order matters: buffers → heat → markers (markers on top)
      buffersGroupRef.current = L.layerGroup().addTo(map)
      heatGroupRef.current = L.layerGroup().addTo(map)
      markersGroupRef.current = L.layerGroup().addTo(map)

      map.on('click', () => propsRef.current.onSelect?.(null))

      mapRef.current = map
      setMapReady(true) // triggers all dependent effects
    })()

    return () => {
      cancelled = true
      mapRef.current?.remove()
      mapRef.current = null
      setMapReady(false)
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  /* ─── Tile style switching ─── */
  useEffect(() => {
    if (!tileRef.current) return
    tileRef.current.setUrl(MAP_STYLES[mapStyle].url)
  }, [mapStyle])

  /* ─── Markers (re-render when opportunities or selection changes) ─── */
  useEffect(() => {
    if (!mapReady || !mapRef.current || !markersGroupRef.current) return
    const map = mapRef.current
    const group = markersGroupRef.current

    ;(async () => {
      const L = (await import('leaflet')).default
      group.clearLayers()

      const validOpps = opportunities.filter((o) => o.center_lat != null && o.center_lon != null)

      validOpps.forEach((opp) => {
        const tierColor = TIER_CONFIG[opp.score_tier]?.color ?? '#6B7280'
        const isSelected = opp.filing_id === selectedId
        const isExceptional = opp.score_tier === 'EXCEPTIONAL'
        const size = isSelected ? 46 : 36
        const fontSize = isSelected ? 15 : 12

        const glow = isExceptional ? `box-shadow:0 0 18px 6px ${tierColor}25,0 0 40px 12px ${tierColor}10;` : ''
        const ring = isSelected ? `box-shadow:0 0 0 4px ${tierColor}35,0 4px 20px rgba(0,0,0,0.5);` : ''

        const icon = L.divIcon({
          className: 'gmis-marker',
          iconSize: [size, size],
          iconAnchor: [size / 2, size / 2],
          popupAnchor: [0, -size / 2 - 4],
          html: `<div style="width:${size}px;height:${size}px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:${tierColor}14;border:2px solid ${tierColor}${isSelected ? '' : '80'};font-family:'Playfair Display',Georgia,serif;font-weight:700;font-size:${fontSize}px;color:${tierColor};cursor:pointer;transition:all 0.25s cubic-bezier(0.34,1.56,0.64,1);${glow}${ring}">${opp.score_total}</div>`,
        })

        const marker = L.marker([opp.center_lat!, opp.center_lon!], {
          icon,
          zIndexOffset: isSelected ? 1000 : isExceptional ? 500 : opp.score_total,
        })
          .bindPopup(buildPopupHTML(opp), {
            className: 'gmis-popup',
            closeButton: false,
            maxWidth: 250,
            offset: [0, -4] as [number, number],
          })

        marker.on('click', (e: L.LeafletMouseEvent) => {
          L.DomEvent.stopPropagation(e)
          propsRef.current.onSelect?.(opp)
        })

        marker.on('mouseover', () => {
          const el = marker.getElement()
          const inner = el?.querySelector('div') as HTMLElement | null
          if (inner) inner.style.transform = 'scale(1.18)'
        })
        marker.on('mouseout', () => {
          const el = marker.getElement()
          const inner = el?.querySelector('div') as HTMLElement | null
          if (inner) inner.style.transform = 'scale(1)'
        })

        group.addLayer(marker)
      })
    })()
  }, [mapReady, opportunities, selectedId])

  /* ─── Fly to selected opportunity ─── */
  useEffect(() => {
    if (!mapReady || !mapRef.current || !selectedId) return
    const opp = opportunities.find((o) => o.filing_id === selectedId)
    if (!opp?.center_lat || !opp?.center_lon) return
    mapRef.current.flyTo([opp.center_lat, opp.center_lon], Math.max(mapRef.current.getZoom(), 8), { duration: 0.8 })
  }, [mapReady, selectedId]) // only flies when selection changes, NOT when opportunities change

  /* ─── Auto-fit bounds (only on filter/data changes, not selection) ─── */
  useEffect(() => {
    if (!mapReady || !mapRef.current) return
    const map = mapRef.current

    ;(async () => {
      const L = (await import('leaflet')).default
      const validOpps = opportunities.filter((o) => o.center_lat != null && o.center_lon != null)
      if (validOpps.length > 1) {
        const bounds = L.latLngBounds(validOpps.map((o) => [o.center_lat!, o.center_lon!] as [number, number]))
        map.flyToBounds(bounds, { padding: [80, 80] as [number, number], maxZoom: 9, duration: 1.2 })
      } else if (validOpps.length === 1) {
        map.flyTo([validOpps[0].center_lat!, validOpps[0].center_lon!], 8, { duration: 1 })
      }
    })()
  }, [mapReady, opportunities]) // no selectedId dependency

  /* ─── Buffer zones ─── */
  useEffect(() => {
    if (!mapReady || !buffersGroupRef.current) return

    ;(async () => {
      const L = (await import('leaflet')).default
      buffersGroupRef.current!.clearLayers()
      if (!showBuffers) return

      opportunities
        .filter((o) => o.center_lat != null && o.center_lon != null && o.buffer_radius_km && !o.is_blocked)
        .forEach((opp) => {
          const tierColor = TIER_CONFIG[opp.score_tier]?.color ?? '#6B7280'
          L.circle([opp.center_lat!, opp.center_lon!], {
            radius: opp.buffer_radius_km! * 1000,
            color: tierColor,
            weight: 1.5,
            opacity: 0.35,
            dashArray: '8 6',
            fillColor: tierColor,
            fillOpacity: 0.06,
            interactive: false,
          }).addTo(buffersGroupRef.current!)
        })
    })()
  }, [mapReady, showBuffers, opportunities])

  /* ─── Heatmap (soft radial overlay) ─── */
  useEffect(() => {
    if (!mapReady || !heatGroupRef.current) return

    ;(async () => {
      const L = (await import('leaflet')).default
      heatGroupRef.current!.clearLayers()
      if (!showHeatmap) return

      opportunities
        .filter((o) => o.center_lat != null && o.center_lon != null && !o.is_blocked)
        .forEach((opp) => {
          const intensity = opp.score_total / 100
          L.circleMarker([opp.center_lat!, opp.center_lon!], {
            radius: 25 + intensity * 35,
            color: 'transparent',
            fillColor: `hsl(${35 + intensity * 10}, ${60 + intensity * 25}%, ${40 + intensity * 15}%)`,
            fillOpacity: 0.08 + intensity * 0.1,
            interactive: false,
          }).addTo(heatGroupRef.current!)
        })
    })()
  }, [mapReady, showHeatmap, opportunities])

  return <div ref={containerRef} className="absolute inset-0 z-0" />
}
