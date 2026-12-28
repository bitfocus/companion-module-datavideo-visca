export const DEFAULT_PORT = 5002

export function getConfigFields() {
	return [
		{
			type: 'textinput',
			id: 'host',
			label: 'Camera IP address',
			width: 6,
			default: '',
			minLength: 1,
		},
		{
			type: 'number',
			id: 'port',
			label: 'Port',
			description: 'The camera default is 5002',
			width: 6,
			default: DEFAULT_PORT,
			min: 1,
			max: 65535,
		},
		{
			type: 'number',
			id: 'deviceAddress',
			label: 'Device Address (1-7)',
			width: 6,
			default: 1,
			min: 1,
			max: 7,
		},
		{
			type: 'checkbox',
			id: 'feedback',
			label: 'Full Status Inquiry',
			description: 'Asks the camera for its status every second and writes the replies to the debug log',
			width: 6,
			default: true,
		},
	]
}
