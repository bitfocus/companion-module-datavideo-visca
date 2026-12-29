import { DEFAULT_PORT } from './config.js'

const HEX_OPTIONS = {
	ptSpeedS: ['speed'],
	zoomSpeedS: ['speed'],
	speedPset: ['val', 'speed'],
	irisS: ['val'],
	shutS: ['val'],
	savePset: ['val'],
	recallPset: ['val'],
}

// Companion counts how many of these have run, so only ever append to this list
export const UpgradeScripts = [
	// 2.0.0: speeds, presets, iris and shutter were hex strings, and the port was text.
	// The status inquiry defaulted to '0', which counted as on.
	(_context, { config, actions }) => {
		const result = { updatedConfig: null, updatedSecrets: null, updatedActions: [], updatedFeedbacks: [] }
		if (typeof config?.port === 'string') {
			config.port = Number(config.port) || DEFAULT_PORT
			result.updatedConfig = config
		}
		if (typeof config?.feedback === 'string') {
			config.feedback = true
			result.updatedConfig = config
		}
		for (const action of actions) {
			let changed = false
			for (const id of HEX_OPTIONS[action.actionId] ?? []) {
				const option = action.options[id]
				if (!option || option.isExpression || typeof option.value !== 'string') continue
				const value = parseInt(option.value, 16)
				if (Number.isNaN(value)) continue
				option.value = value
				changed = true
			}
			if (changed) result.updatedActions.push(action)
		}
		return result
	},
]
