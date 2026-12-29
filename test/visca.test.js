import assert from 'node:assert/strict'
import { once } from 'node:events'
import net from 'node:net'
import { test } from 'node:test'
import { setTimeout as sleep } from 'node:timers/promises'
import { DatavideoCamera } from '../src/visca.js'

test('sends VISCA with a length prefix over TCP', async (t) => {
	let received = ''
	const server = net.createServer((socket) => socket.on('data', (data) => (received += data.toString('hex'))))
	server.listen(0, '127.0.0.1')
	await once(server, 'listening')

	const connected = Promise.withResolvers()
	const speeds = { panTiltSpeed: 24, zoomSpeed: 7 }
	const camera = new DatavideoCamera(
		{ host: '127.0.0.1', port: server.address().port, address: 2, poll: false, speeds },
		{ onStatus: (status) => status === 'ok' && connected.resolve(), onLog: () => {} },
	)
	t.after(() => {
		camera.destroy()
		server.close()
	})
	await connected.promise

	camera.run('upLeft')
	camera.run('irisS', { val: 17 })
	camera.sendCustom('81 01 04 07 00 FF')
	camera.sendCustom('01 04 07 00 FF')
	camera.zoomFor('in', 20)
	assert.throws(() => camera.sendCustom('81 0'))

	const expected = [
		'000b' + '8201060118140101ff',
		'000b' + '8201044b00000101ff',
		'0008' + '8101040700ff',
		'0008' + '8201040700ff',
		'0008' + '8201040727ff',
		'0008' + '8201040700ff',
	].join('')
	while (received.length < expected.length) await sleep(5)
	assert.equal(received, expected)
})
