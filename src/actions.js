import {
	EXPOSURE_MODES,
	FOCUS_MODES,
	IRIS,
	OSD_BUTTONS,
	PAN_TILT_SPEEDS,
	PRESETS,
	SHUTTER,
	TALLY_COLOURS,
	ZOOM_SPEEDS,
} from './choices.js'

const dropdown = (id, label, choices, defaultId = choices[0].id) => ({
	type: 'dropdown',
	id,
	label,
	default: defaultId,
	choices,
})
const milliseconds = (id, label, defaultValue) => ({
	type: 'number',
	id,
	label,
	default: defaultValue,
	min: 0,
	max: 99999,
})
const preset = dropdown('val', 'Preset Nr.', PRESETS)

/** Actions that send one command, keyed by the id of the command */
const COMMAND_ACTIONS = {
	left: ['Pan Left'],
	right: ['Pan Right'],
	up: ['Tilt Up'],
	down: ['Tilt Down'],
	upLeft: ['Up Left'],
	upRight: ['Up Right'],
	downLeft: ['Down Left'],
	downRight: ['Down Right'],
	stop: ['P/T Stop'],
	home: ['P/T Home'],
	zoomI: ['Zoom In'],
	zoomO: ['Zoom Out'],
	zoomS: ['Zoom Stop'],
	focusN: ['Focus Near'],
	focusF: ['Focus Far'],
	focusS: ['Focus Stop'],
	focusM: ['Focus Mode', dropdown('bol', 'Auto / Manual Focus', FOCUS_MODES)],
	expM: ['Exposure Mode', dropdown('val', 'Mode setting', EXPOSURE_MODES)],
	irisU: ['Iris Up'],
	irisD: ['Iris Down'],
	irisS: ['Set Iris', dropdown('val', 'Iris setting', IRIS)],
	shutU: ['Shutter Up'],
	shutD: ['Shutter Down'],
	shutS: ['Set Shutter', dropdown('val', 'Shutter setting', SHUTTER)],
	savePset: ['Save Preset', preset],
	recallPset: ['Recall Preset', preset],
	speedPset: ['Preset Drive Speed', preset, dropdown('speed', 'Speed setting', PAN_TILT_SPEEDS, 12)],
	tally: ['Tally Colour', dropdown('val', 'Colour setting', TALLY_COLOURS)],
	osd: ['OSD Controls', dropdown('val', 'OSD button', OSD_BUTTONS)],
}

/** @param {import('./main.js').default} self */
export function getActions(self) {
	const actions = {
		ptSpeedS: {
			name: 'P/T Speed',
			options: [dropdown('speed', 'Speed setting', PAN_TILT_SPEEDS, 12)],
			callback: ({ options }) => self.setSpeed('panTiltSpeed', Number(options.speed)),
		},
		ptSpeedU: { name: 'P/T Speed Up', options: [], callback: () => self.changeSpeed('panTiltSpeed', 1) },
		ptSpeedD: { name: 'P/T Speed Down', options: [], callback: () => self.changeSpeed('panTiltSpeed', -1) },
		zoomSpeedS: {
			name: 'Zoom Speed',
			options: [dropdown('speed', 'Speed setting', ZOOM_SPEEDS, 7)],
			callback: ({ options }) => self.setSpeed('zoomSpeed', Number(options.speed)),
		},
		zoomSpeedU: { name: 'Zoom Speed Up', options: [], callback: () => self.changeSpeed('zoomSpeed', 1) },
		zoomSpeedD: { name: 'Zoom Speed Down', options: [], callback: () => self.changeSpeed('zoomSpeed', -1) },
		zoomTime: {
			name: 'Zoom Position In/Out (ms)',
			description: 'Zooms in, then out, for lenses that cannot be sent to a zoom position',
			options: [milliseconds('zIn', 'Zoom In (ms)', 2500), milliseconds('zOut', 'Zoom Out (ms)', 1000)],
			callback: ({ options }) =>
				self.camera?.zoomFor('in', options.zIn, () => self.camera?.zoomFor('out', options.zOut)),
		},
		zInMS: {
			name: 'Zoom In for ms',
			options: [milliseconds('ms', 'Zoom In (ms)', 1000)],
			callback: ({ options }) => self.camera?.zoomFor('in', options.ms),
		},
		zOutMS: {
			name: 'Zoom Out for ms',
			options: [milliseconds('ms', 'Zoom Out (ms)', 1000)],
			callback: ({ options }) => self.camera?.zoomFor('out', options.ms),
		},
		custom: {
			name: 'Custom command',
			options: [
				{
					type: 'textinput',
					id: 'custom',
					label: 'Custom command',
					description: 'Hex bytes, such as 81 01 04 07 00 FF. The camera address is added if you leave it out.',
					default: '',
					useVariables: true,
				},
			],
			callback: ({ options }) => {
				if (options.custom) self.camera?.sendCustom(options.custom)
			},
		},
	}
	for (const [id, [name, ...options]] of Object.entries(COMMAND_ACTIONS))
		actions[id] = { name, options, callback: ({ options }) => self.camera?.run(id, options) }
	return actions
}
