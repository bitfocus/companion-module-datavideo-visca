import { InstanceBase, InstanceStatus } from '@companion-module/base'
import { getActions } from './actions.js'
import { DEFAULT_PORT, getConfigFields } from './config.js'
import { getPresets } from './presets.js'
import { UpgradeScripts } from './upgrades.js'
import { getVariableValues, VARIABLES } from './variables.js'
import { DatavideoCamera, MAX_PAN_TILT_SPEED, MAX_ZOOM_SPEED } from './visca.js'

export { UpgradeScripts }

const MAX_SPEED = { panTiltSpeed: MAX_PAN_TILT_SPEED, zoomSpeed: MAX_ZOOM_SPEED }

export default class DatavideoInstance extends InstanceBase {
	/** @type {DatavideoCamera | undefined} */
	camera
	/** Used by the next move or zoom */
	speeds = { panTiltSpeed: 12, zoomSpeed: MAX_ZOOM_SPEED }

	async init(config) {
		this.setActionDefinitions(getActions(this))
		this.setVariableDefinitions(VARIABLES)
		this.setVariableValues(getVariableValues(this.speeds))
		const { structure, presets } = getPresets()
		this.setPresetDefinitions(structure, presets)
		await this.configUpdated(config)
	}

	async configUpdated(config) {
		await this.destroy()

		if (!config.host) {
			this.updateStatus(InstanceStatus.BadConfig, 'Enter the IP address of the camera')
			return
		}
		this.updateStatus(InstanceStatus.Connecting)
		this.camera = new DatavideoCamera(
			{
				host: config.host,
				port: config.port || DEFAULT_PORT,
				address: config.deviceAddress || 1,
				poll: config.feedback === true,
				speeds: this.speeds,
			},
			{
				onStatus: (status, message) => this.updateStatus(status, message),
				onLog: (level, message) => this.log(level, message),
			},
		)
	}

	setSpeed(id, speed) {
		this.speeds[id] = speed
		this.setVariableValues(getVariableValues(this.speeds))
	}

	changeSpeed(id, step) {
		// Zoom speed 0 can only be chosen directly
		const lowest = Math.min(1, this.speeds[id])
		this.setSpeed(id, Math.min(MAX_SPEED[id], Math.max(lowest, this.speeds[id] + step)))
	}

	async destroy() {
		this.camera?.destroy()
		this.camera = undefined
	}

	getConfigFields() {
		return getConfigFields()
	}
}
