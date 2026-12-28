import { MAX_PAN_TILT_SPEED, MAX_ZOOM_SPEED } from './visca.js'

const range = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i)
const speedLabel = (n, max) =>
	`Speed ${String(n).padStart(2, '0')}${n === 0 ? ' (Default)' : n === 1 ? ' (Slow)' : n === max ? ' (Fast)' : ''}`

export const PAN_TILT_SPEEDS = range(1, MAX_PAN_TILT_SPEED).map((n) => ({
	id: n,
	label: speedLabel(n, MAX_PAN_TILT_SPEED),
}))
export const ZOOM_SPEEDS = range(0, MAX_ZOOM_SPEED).map((n) => ({ id: n, label: speedLabel(n, MAX_ZOOM_SPEED) }))
export const PRESETS = range(0, 63).map((n) => ({ id: n, label: `Preset ${n}` }))

const IRIS_LABELS = ['F11', 'F9.6', 'F8.0', 'F6.8', 'F5.6', 'F4.8', 'F4.0', 'F3.4', 'F2.8', 'F2.4', 'F2.0', 'F1.8']
export const IRIS = [...IRIS_LABELS.map((label, i) => ({ id: i + 6, label })).reverse(), { id: 0, label: 'CLOSED' }]

const SHUTTER_SPEEDS = [30, 60, 90, 100, 125, 180, 250, 350, 500, 725, 1000, 1500, 2000, 3000, 4000, 6000, 10000]
export const SHUTTER = SHUTTER_SPEEDS.map((speed, i) => ({ id: i + 1, label: `1/${speed}` })).reverse()

const named = (...labels) => labels.map((label, id) => ({ id, label }))
export const FOCUS_MODES = named('Auto Focus', 'Manual Focus')
export const EXPOSURE_MODES = named('Full auto', 'Manual', 'Shutter Pri', 'Iris Pri', 'Bright mode (manual)')
export const TALLY_COLOURS = named('Red', 'Green', 'Off')
export const OSD_BUTTONS = named('OSD ON', 'OSD OFF', 'ENTER', 'BACK', 'UP', 'DOWN', 'LEFT', 'RIGHT', 'STOP')
