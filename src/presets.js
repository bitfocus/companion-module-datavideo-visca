import { combineRgb } from '@companion-module/base'
import { PRESETS } from './choices.js'
import { ARROWS } from './images.js'

const BLACK = combineRgb(0, 0, 0)
const STYLE = { color: combineRgb(255, 255, 255), bgcolor: BLACK }

const action = (actionId, options = {}) => ({ actionId, options })
const osd = (val) => action('osd', { val })

const button = (name, text, size, down, up = [], extra) => ({
	type: 'simple',
	name,
	style: { ...STYLE, text, size },
	steps: [{ down: [down].flat(), up: [up].flat() }],
	feedbacks: [],
	...extra,
})

/** Alternates between two actions */
const latch = (name, text, first, second) =>
	button(name, text, 18, [], [], {
		steps: [
			{ down: [first], up: [] },
			{ down: [second], up: [] },
		],
	})

const arrow = (name, image, down, up) => {
	const preset = button(name, '', 18, down, up)
	Object.assign(preset.style, { png64: ARROWS[image], pngalignment: 'center:center' })
	return preset
}
const move = (name, id) => arrow(name, id, action(id), action('stop'))

const tally = (name, val, bgcolor) => {
	const preset = button(name, name.toUpperCase(), 18, action('tally', { val }))
	preset.style.bgcolor = bgcolor
	return preset
}

const presetTemplate = (name, text, actionId) =>
	button(
		name,
		`${text}\nPSET\n$(local:preset)`,
		14,
		action(actionId, { val: { isExpression: true, value: '$(local:preset)' } }),
		[],
		{ localVariables: [{ variableType: 'simple', variableName: 'preset', startupValue: 0 }] },
	)

const SECTIONS = [
	{
		id: 'panTilt',
		name: 'Pan/Tilt',
		presets: {
			up: move('Up', 'up'),
			down: move('Down', 'down'),
			left: move('Left', 'left'),
			right: move('Right', 'right'),
			upRight: move('Up Right', 'upRight'),
			upLeft: move('Up Left', 'upLeft'),
			downLeft: move('Down Left', 'downLeft'),
			downRight: move('Down Right', 'downRight'),
			home: button('Home', 'HOME', 18, action('home')),
			speedUp: button('Speed Up', 'SPEED\nUP', 18, action('ptSpeedU')),
			speedDown: button('Speed Down', 'SPEED\nDOWN', 18, action('ptSpeedD')),
		},
	},
	{
		id: 'lens',
		name: 'Lens',
		presets: {
			zoomIn: button('Zoom In', 'ZOOM\nIN', 18, action('zoomI'), action('zoomS')),
			zoomOut: button('Zoom Out', 'ZOOM\nOUT', 18, action('zoomO'), action('zoomS')),
			zoomSpeedUp: button('Zoom Speed Up', 'Z SPEED\nUP', 14, action('zoomSpeedU')),
			zoomSpeedDown: button('Zoom Speed Down', 'Z SPEED\nDOWN', 14, action('zoomSpeedD')),
			focusNear: button('Focus Near', 'FOCUS\nNEAR', 18, action('focusN'), action('focusS')),
			focusFar: button('Focus Far', 'FOCUS\nFAR', 18, action('focusF'), action('focusS')),
			autoFocus: latch(
				'Auto Focus / Manual Focus',
				'AUTO\nFOCUS',
				action('focusM', { bol: 0 }),
				action('focusM', { bol: 1 }),
			),
		},
	},
	{
		id: 'exposure',
		name: 'Exposure',
		presets: {
			exposureMode: latch(
				'Exposure Mode Auto / Manual',
				'EXP\nMODE',
				action('expM', { val: 0 }),
				action('expM', { val: 1 }),
			),
			irisUp: button('Iris Up', 'IRIS\nUP', 18, action('irisU')),
			irisDown: button('Iris Down', 'IRIS\nDOWN', 18, action('irisD')),
			shutterUp: button('Shutter Up', 'Shut\nUP', 18, action('shutU')),
			shutterDown: button('Shutter Down', 'Shut\nDOWN', 18, action('shutD')),
		},
	},
	{
		id: 'tally',
		name: 'Tally',
		presets: {
			tallyGreen: tally('Green', 1, combineRgb(0, 255, 0)),
			tallyRed: tally('Red', 0, combineRgb(255, 0, 0)),
			tallyOff: tally('Off', 2, BLACK),
		},
	},
	{
		id: 'osd',
		name: 'OSD',
		presets: {
			osdMenu: latch('OSD Menu On / Off', 'OSD', osd(0), osd(1)),
			osdEnter: button('Enter', 'ENTER', 18, osd(2)),
			osdBack: button('Back', 'BACK', 18, osd(3)),
			osdUp: arrow('Menu Up', 'up', osd(4), osd(8)),
			osdDown: arrow('Menu Down', 'down', osd(5), osd(8)),
			osdLeft: arrow('Menu Left', 'left', osd(6), osd(8)),
			osdRight: arrow('Menu Right', 'right', osd(7), osd(8)),
		},
	},
]

const presetGroup = (presetId, name) => ({
	id: presetId,
	name,
	type: 'template',
	presetId,
	templateVariableName: 'preset',
	templateValues: PRESETS.map(({ id }) => ({ name: `${name} ${id}`, value: id })),
})

export function getPresets() {
	return {
		structure: [
			...SECTIONS.map(({ id, name, presets }) => ({ id, name, definitions: Object.keys(presets) })),
			{
				id: 'cameraPresets',
				name: 'Camera presets',
				definitions: [presetGroup('recallPreset', 'Recall Preset'), presetGroup('savePreset', 'Save Preset')],
			},
		],
		presets: {
			...Object.assign({}, ...SECTIONS.map(({ presets }) => presets)),
			recallPreset: presetTemplate('Recall Preset', 'Recall', 'recallPset'),
			savePreset: presetTemplate('Save Preset', 'SAVE', 'savePset'),
		},
	}
}
