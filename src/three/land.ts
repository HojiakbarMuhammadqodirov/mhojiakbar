import * as topojson from 'topojson-client'
import type { Topology, GeometryCollection } from 'topojson-specification'

/**
 * Builds the globe's land point-cloud.
 *
 * Natural Earth land polygons are rasterised once into an offscreen canvas in
 * equirectangular space, then a Fibonacci sphere is filtered against it. That
 * gives evenly-spaced dots that sit only on land, with no texture to download
 * at runtime and no per-point polygon test.
 */

const MASK_W = 2048
const MASK_H = 1024

let maskPromise: Promise<Uint8Array> | null = null

async function buildLandMask(): Promise<Uint8Array> {
  const topo = (await import('world-atlas/land-110m.json')).default as unknown as Topology

  const cv = document.createElement('canvas')
  cv.width = MASK_W
  cv.height = MASK_H
  const ctx = cv.getContext('2d', { willReadFrequently: true })!
  ctx.fillStyle = '#000'
  ctx.fillRect(0, 0, MASK_W, MASK_H)
  ctx.fillStyle = '#fff'

  const project = (lon: number, lat: number): [number, number] => [
    ((lon + 180) / 360) * MASK_W,
    ((90 - lat) / 180) * MASK_H,
  ]

  /**
   * Traces one polygon — outer ring plus holes — as a single path so the
   * even-odd/nonzero fill punches the holes out instead of filling them in.
   * A ring that steps more than 180° of longitude has crossed the antimeridian,
   * and drawing straight through would smear a band across the whole map, so
   * the subpath is broken and restarted on the far side.
   */
  const tracePolygon = (rings: GeoJSON.Position[][]) => {
    ctx.beginPath()
    for (const ring of rings) {
      let started = false
      let prevLon = 0
      for (const [lon, lat] of ring) {
        if (started && Math.abs(lon - prevLon) > 180) {
          ctx.closePath()
          started = false
        }
        const [x, y] = project(lon, lat)
        if (!started) {
          ctx.moveTo(x, y)
          started = true
        } else {
          ctx.lineTo(x, y)
        }
        prevLon = lon
      }
      ctx.closePath()
    }
    ctx.fill()
  }

  // A TopoJSON GeometryCollection comes back as a FeatureCollection, so this
  // walks the features rather than expecting a single MultiPolygon.
  const collection = topojson.feature(
    topo,
    topo.objects.land as GeometryCollection,
  ) as unknown as GeoJSON.FeatureCollection | GeoJSON.Feature

  const geometries: GeoJSON.Geometry[] =
    collection.type === 'FeatureCollection'
      ? collection.features.map((f) => f.geometry)
      : [(collection as GeoJSON.Feature).geometry]

  for (const geom of geometries) {
    if (geom.type === 'Polygon') {
      tracePolygon(geom.coordinates)
    } else if (geom.type === 'MultiPolygon') {
      for (const poly of geom.coordinates) tracePolygon(poly)
    }
  }

  const rgba = ctx.getImageData(0, 0, MASK_W, MASK_H).data
  const mask = new Uint8Array(MASK_W * MASK_H)
  for (let i = 0, p = 0; i < mask.length; i++, p += 4) mask[i] = rgba[p] > 110 ? 1 : 0
  return mask
}

export function landMask(): Promise<Uint8Array> {
  if (!maskPromise) maskPromise = buildLandMask()
  return maskPromise
}

export function isLand(mask: Uint8Array, lon: number, lat: number): boolean {
  const x = Math.min(MASK_W - 1, Math.max(0, ((lon + 180) / 360) * MASK_W) | 0)
  const y = Math.min(MASK_H - 1, Math.max(0, ((90 - lat) / 180) * MASK_H) | 0)
  return mask[y * MASK_W + x] === 1
}

/** Lat/lon in degrees to a point on a unit sphere, matching the mask's orientation. */
export function toVec3(lat: number, lon: number, radius = 1): [number, number, number] {
  const phi = (90 - lat) * (Math.PI / 180)
  const theta = (lon + 180) * (Math.PI / 180)
  return [
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta),
  ]
}

export type LandPoints = {
  positions: Float32Array
  /** Per-point randomness, so the twinkle isn't in lockstep. */
  seeds: Float32Array
  count: number
}

/**
 * Fibonacci sphere filtered against the land mask. `samples` is the number of
 * candidates tested; roughly 29% survive, since that's how much of Earth is land.
 */
export async function buildLandPoints(samples: number): Promise<LandPoints> {
  const mask = await landMask()
  const golden = Math.PI * (3 - Math.sqrt(5))

  const pos: number[] = []
  const seeds: number[] = []

  for (let i = 0; i < samples; i++) {
    const y = 1 - (i / (samples - 1)) * 2
    const r = Math.sqrt(Math.max(0, 1 - y * y))
    const theta = golden * i

    const x = Math.cos(theta) * r
    const z = Math.sin(theta) * r

    const lat = Math.asin(y) * (180 / Math.PI)
    const lon = Math.atan2(z, -x) * (180 / Math.PI) - 180
    const wrapped = ((lon + 540) % 360) - 180

    if (!isLand(mask, wrapped, lat)) continue

    // Jitter along the sphere, otherwise the Fibonacci spiral shows through as
    // moiré rings near the poles.
    const j = 0.0075
    const jx = x + (Math.random() - 0.5) * j
    const jy = y + (Math.random() - 0.5) * j
    const jz = z + (Math.random() - 0.5) * j
    const len = Math.hypot(jx, jy, jz)

    pos.push(jx / len, jy / len, jz / len)
    seeds.push(Math.random())
  }

  return {
    positions: new Float32Array(pos),
    seeds: new Float32Array(seeds),
    count: seeds.length,
  }
}
