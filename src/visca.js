import { InstanceStatus, TCPHelper } from '@companion-module/base'

const POLL_INTERVAL = 1000
const FULL_STATUS_INQUIRY = [0x09, 0x7e, 0x7e, 0x70, 0xff]
const MAX_TILT_SPEED = 20
export const MAX_PAN_TILT_SPEED = 24
export const MAX_ZOOM_SPEED = 7

const ZOOM_IN = 0x20
const ZOOM_OUT = 0x30

const FOCUS_MODES = [0x02, 0x03]
const EXPOSURE_MODES = [0x00, 0x03, 0x0a, 0x0b, 0x0d]
const TALLY = [
	[0x02, 0x03],
	[0x03, 0x02],
	[0x03, 0x03],
]
const OSD = [
	[0x06, 0x06, 0x02],
	[0x06, 0x06, 0x03],
	[0x7e, 0x01, 0x02, 0x00, 0x01],
	[0x06, 0x01, 0x09, 0x09, 0x01, 0x03],
	[0x06, 0x01, 0x0a, 0x0a, 0x03, 0x01],
	[0x06, 0x01, 0x0a, 0x0a, 0x03, 0x02],
	[0x06, 0x01, 0x0a, 0x0a, 0x01, 0x03],
	[0x06, 0x01, 0x0a, 0x0a, 0x02, 0x03],
	[0x06, 0x01, 0x01, 0x01, 0x03, 0x03],
]

const setValue = (register, value) => [0x04, register, 0x00, 0x00, value >> 4, value & 0x0f]
const lookup = (table, index) => {
	if (!(index in table)) throw new Error(`${index} is not a valid choice`)
	return table[index]
}

/** Command bodies, keyed by action id. The camera address and 0x01 go before them and 0xff after. */
export const COMMANDS = {
	home: [0x06, 0x04],

	zoomI: (_options, { zoomSpeed }) => [0x04, 0x07, ZOOM_IN + zoomSpeed],
	zoomO: (_options, { zoomSpeed }) => [0x04, 0x07, ZOOM_OUT + zoomSpeed],
	zoomS: [0x04, 0x07, 0x00],

	focusN: [0x04, 0x08, 0x03],
	focusF: [0x04, 0x08, 0x02],
	focusS: [0x04, 0x08, 0x00],
	focusM: ({ bol }) => [0x04, 0x38, lookup(FOCUS_MODES, bol)],

	expM: ({ val }) => [0x04, 0x39, lookup(EXPOSURE_MODES, val)],
	irisU: [0x04, 0x0b, 0x02],
	irisD: [0x04, 0x0b, 0x03],
	irisS: ({ val }) => setValue(0x4b, val),
	shutU: [0x04, 0x0a, 0x02],
	shutD: [0x04, 0x0a, 0x03],
	shutS: ({ val }) => setValue(0x4a, val),

	savePset: ({ val }) => [0x04, 0x3f, 0x01, val],
	recallPset: ({ val }) => [0x04, 0x3f, 0x02, val],
	speedPset: ({ val, speed }) => [0x7e, 0x01, 0x0b, val, speed],

	tally: ({ val }) => [0x7e, 0x01, 0x0a, 0x00, ...lookup(TALLY, val)],
	osd: ({ val }) => lookup(OSD, val),
}

const DIRECTIONS = {
	left: [0x01, 0x03],
	right: [0x02, 0x03],
	up: [0x03, 0x01],
	down: [0x03, 0x02],
	upLeft: [0x01, 0x01],
	upRight: [0x02, 0x01],
	downLeft: [0x01, 0x02],
	downRight: [0x02, 0x02],
	stop: [0x03, 0x03],
}
for (const [id, direction] of Object.entries(DIRECTIONS))
	COMMANDS[id] = (_options, { panTiltSpeed }) => [
		0x06,
		0x01,
		panTiltSpeed,
		Math.min(panTiltSpeed, MAX_TILT_SPEED),
		...direction,
	]

/** DVIP: the length of the whole packet, then a VISCA message */
export function buildPacket(message) {
	const length = Buffer.alloc(2)
	length.writeUInt16BE(message.length + 2)
	return Buffer.concat([length, Buffer.from(message)])
}

export class DatavideoCamera {
	#tcp
	#address
	#speeds
	#events
	#pollTimer
	#zoomTimers = new Set()

	/**
	 * @param {{ host: string, port: number, address: number, poll: boolean, speeds: { panTiltSpeed: number, zoomSpeed: number } }} options
	 *   address is 1 to 7, and speeds is read for each move or zoom
	 * @param {{ onStatus: Function, onLog: Function }} events
	 */
	constructor({ host, port, address, poll, speeds }, events) {
		this.#address = 0x80 + address
		this.#speeds = speeds
		this.#events = events
		this.#tcp = new TCPHelper(host, port)
		this.#tcp.on('status_change', (status, message) => events.onStatus(status, message))
		this.#tcp.on('error', (err) => events.onStatus(InstanceStatus.ConnectionFailure, err.message))
		this.#tcp.on('data', (data) => events.onLog('debug', `Received ${data.toString('hex')}`))
		if (poll) {
			this.#pollTimer = setInterval(() => {
				if (this.#tcp.isConnected) this.#write(buildPacket([this.#address, ...FULL_STATUS_INQUIRY]))
			}, POLL_INTERVAL)
		}
	}

	destroy() {
		clearInterval(this.#pollTimer)
		for (const timer of this.#zoomTimers) clearTimeout(timer)
		this.#tcp.destroy()
	}

	run(command, options = {}) {
		const body = COMMANDS[command]
		const numbers = Object.fromEntries(Object.entries(options).map(([id, value]) => [id, Number(value)]))
		this.#sendCommand(typeof body === 'function' ? body(numbers, this.#speeds) : body)
	}

	/** Zooms at full speed, for lenses that can't be sent to a position */
	zoomFor(direction, ms, then = () => this.run('zoomS')) {
		this.#sendCommand([0x04, 0x07, (direction === 'in' ? ZOOM_IN : ZOOM_OUT) + MAX_ZOOM_SPEED])
		const timer = setTimeout(() => {
			this.#zoomTimers.delete(timer)
			then()
		}, ms)
		this.#zoomTimers.add(timer)
	}

	/** @param {string} text hex bytes. The camera address is added when they don't start with one */
	sendCustom(text) {
		const hex = text.replace(/\s+/g, '')
		if (!/^([0-9a-f]{2})+$/i.test(hex)) throw new Error('Enter hex bytes, such as 81 01 04 07 00 FF')
		const message = [...Buffer.from(hex, 'hex')]
		this.#send(message[0] >= 0x80 ? message : [this.#address, ...message])
	}

	#sendCommand(body) {
		this.#send([this.#address, 0x01, ...body, 0xff])
	}

	#send(message) {
		if (!this.#tcp.isConnected) {
			this.#events.onLog('warn', 'Not connected, so the command was not sent')
			return
		}
		const packet = buildPacket(message)
		this.#events.onLog('debug', `Sending ${packet.toString('hex')}`)
		this.#write(packet)
	}

	#write(packet) {
		this.#tcp.sendAsync(packet).catch((err) => this.#events.onLog('error', `Send failed: ${err.message}`))
	}
}
