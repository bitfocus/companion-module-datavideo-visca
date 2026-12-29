# Changelog

All notable changes to this module are documented here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this module uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [2.0.0]

Requires Companion 5.1 or later. Existing buttons keep working, except P/T Slow Mode, which never did anything and has been removed.

### Added

- Speeds, presets and the other choices can use variables and expressions.
- Custom commands can use variables.
- Hostnames can be used as the address.

### Changed

- Moved to the current Companion module API.
- The buttons for saving and recalling camera presets are numbered 0 to 63, the same as the actions. They were one higher.

### Fixed

- Set Iris and Set Shutter sent an incomplete command.
- The OSD Controls action did nothing unless it came from a ready-made button.
- Custom commands were sent with the camera address twice.
- The pan/tilt speed variable was one too low.

## [1.0.5]

- Maintenance release.

## [1.0.4]

- Maintenance release.

## [1.0.3]

- Added the device address setting, variable zoom speed and timed zoom.
