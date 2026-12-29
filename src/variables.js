export const VARIABLES = {
	pt_speed: { name: 'Pan/Tilt Speed' },
	zoom_speed: { name: 'Zoom Speed' },
}

export const getVariableValues = ({ panTiltSpeed, zoomSpeed }) => ({ pt_speed: panTiltSpeed, zoom_speed: zoomSpeed })
