# Datavideo cameras

Controls Datavideo PTZ cameras and heads with DVIP (VISCA over IP).

## Setting up the connection

- **Camera IP address**
- **Port**: 5002 unless you changed it on the camera.
- **Device address**: 1 unless you changed it on the camera.
- **Full Status Inquiry**: asks the camera for its status every second and writes the replies to the debug log.

## Actions

| Group    | Actions                                                                                           |
| -------- | ------------------------------------------------------------------------------------------------- |
| Pan/Tilt | Move in 8 directions, stop, home, set or step the speed from 1 (slow) to 24 (fast)                |
| Zoom     | In, out, stop, set or step the speed from 1 (slow) to 7 (fast), zoom for a number of milliseconds |
| Focus    | Near, far, stop, auto or manual                                                                   |
| Exposure | Mode, iris, shutter                                                                               |
| Presets  | Save and recall presets 0 to 63, set the speed for recalling a preset                             |
| Other    | Tally colour, on-screen menu, custom command                                                      |

Zoom for a number of milliseconds is meant for lenses that can't be sent to a zoom position.

A custom command is a VISCA message as hex bytes, such as `81 01 04 07 00 FF`. The camera address is added if you leave it out.

## Variables

- Pan/tilt speed
- Zoom speed
