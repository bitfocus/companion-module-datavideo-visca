import assert from 'node:assert/strict'
import { test } from 'node:test'
import { UpgradeScripts } from '../src/upgrades.js'

const upgrade = (props) =>
	UpgradeScripts[0]({ currentConfig: {} }, { config: null, secrets: null, actions: [], ...props })
const value = (v) => ({ isExpression: false, value: v })
const action = (actionId, options) => ({ id: 'a', controlId: 'c', actionId, options })

test('hex choices become numbers, and only where they were hex', () => {
	const { updatedActions } = upgrade({
		actions: [
			action('recallPset', { val: value('10') }),
			action('speedPset', { val: value('3f'), speed: value('0C') }),
			action('osd', { val: value('8') }),
			action('recallPset', { val: value(16) }),
			action('recallPset', { val: { isExpression: true, value: '10' } }),
		],
	})
	assert.deepEqual(
		updatedActions.map((a) => a.options),
		[{ val: value(16) }, { val: value(63), speed: value(12) }],
	)
})

test('the port becomes a number, and the status inquiry stays on', () => {
	const { updatedConfig } = upgrade({ config: { host: '10.0.0.1', port: '5002', deviceAddress: 2, feedback: '0' } })
	assert.deepEqual(updatedConfig, { host: '10.0.0.1', port: 5002, deviceAddress: 2, feedback: true })
	assert.equal(upgrade({ config: updatedConfig }).updatedConfig, null)
})
