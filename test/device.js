const synthTest = !process.env.HOSTNAME;

const assert = require('assert');
const onvif = require('../lib/onvif');

describe('Device', () => {
	let cam = null;
	before((done) => {
		const options = {
			hostname: process.env.HOSTNAME || 'localhost',
			username: process.env.USERNAME || 'admin',
			password: process.env.PASSWORD || '9999',
			port: process.env.PORT ? parseInt(process.env.PORT) : 10101,
		};
		cam = new onvif.Cam(options, done);
	});

	describe('getNTP', () => {
		it('should return NTP settings', (done) => {
			cam.getNTP((err) => {
				assert.strictEqual(err, null);
				done();
			});
		});
	});

	describe('setNTP', () => {
		if (synthTest) {
			it('should set NTP with ipv4', (done) => {
				cam.setNTP({
					fromDHCP: false,
					type: 'IPv4',
					ipv4Address: 'localhost',
				}, (err) => {
					assert.strictEqual(err, null);
					done();
				});
			});
			it('should set NTP with ipv6', (done) => {
				cam.setNTP({
					fromDHCP: false,
					type: 'IPv6',
					ipv6Address: '::1/128',
					dnsName: '8.8.8.8',
				}, (err) => {
					assert.strictEqual(err, null);
					done();
				});
			});
			it('should set NTP from DHCP', (done) =>
				cam.setNTP({
					fromDHCP: true
				}, (err) => {
					assert.strictEqual(err, null);
					done();
				})
			);
			it('should set multiple NTPs', (done) => {
				cam.setNTP({
					fromDHCP: false,
					NTPManual: [
						{
							type: 'IPv4',
							ipv4Address: 'localhost',
						},
						{
							type: 'IPv6',
							ipv6Address: '::1/128',
							dnsName: '8.8.8.8',
						},
					]
				}, (err) => {
					assert.strictEqual(err, null);
					done();
				});
			});
		}
	});

	describe('getNetworkInterfaces', () => {
		it('should return a NetworkInterface', (done) => {
			cam.getNetworkInterfaces((err, networkInterfaces) => {
				assert.strictEqual(err, null);
				assert.strictEqual(networkInterfaces[0].$.token, 'eth0'); // Defined in serverMockup/device.GetNetworkInterfaces.xml)
				done();
			});
		});
	});

	describe('setNetworkInterfaces', () => {
		it('should set manual IPv4, update the Cam object with the new IP and return RebootNeeded', (done) => {
			const currentIP = cam.hostname;
			cam.setNetworkInterfaces({
				interfaceToken: 'interfaceToken',
				networkInterface: {
					enabled: true,
					IPv4: {
						enabled: true,
						DHCP: false,
						manual: {
							address: '127.0.0.1',
							prefixLength: 24,
						}
					}
				}
			}, (err, data) => {
				const newIP = cam.hostname; // Save the new IP
				cam.hostname = currentIP; // Then set the original one for other tests
				assert.strictEqual(newIP, '127.0.0.1');
				assert.strictEqual(err, null);
				assert.strictEqual(data.rebootNeeded, false); // Defined in serverMockup/device.SetNetworkInterfaces.xml)
				done();
			});
		});
		it('should set manual IPv6, update the Cam object with the new IP and return RebootNeeded', (done) => {
			const currentIP = cam.hostname;
			cam.setNetworkInterfaces({
				interfaceToken: 'interfaceToken',
				networkInterface: {
					enabled: true,
					IPv6: {
						enabled: true,
						DHCP: false,
						manual: {
							address: '::1',
							prefixLength: 24,
						}
					}
				}
			}, (err, data) => {
				const newIP = cam.hostname; // Save the new IP
				cam.hostname = currentIP; // Then set the original one for other tests
				assert.strictEqual(newIP, '::1');
				assert.strictEqual(err, null);
				assert.strictEqual(data.rebootNeeded, false); // Defined in serverMockup/device.SetNetworkInterfaces.xml)
				done();
			});
		});
	});

	describe('getNetworkDefaultGateway', () => {
		it('should return a NetworkGateway', (done) =>
			cam.getNetworkDefaultGateway((err, data) => {
				assert.strictEqual(err, null);
				assert.strictEqual(data.IPv4Address, '192.168.0.1');
				assert.strictEqual(data.IPv6Address, '');
				done();
			})
		);
	});

	describe('setNetworkDefaultGateway', () => {
		it('should set IPv4 address and return a NetworkGateway', (done) => {
			cam.setNetworkDefaultGateway({
				IPv4Address: '192.168.0.2',
			}, (err, data) => {
				assert.strictEqual(err, null);
				assert.strictEqual(typeof data.IPv4Address, 'string'); // Impossible to test the set values as the response is hard written in serverMockup/device.GetNetworkDefaultGateway.xml
				assert.strictEqual(typeof data.IPv6Address, 'string');
				done();
			});
		});
		it('should set IPv6 address and return a NetworkGateway', (done) => {
			cam.setNetworkDefaultGateway({
				IPv6Address: '::2',
			}, (err, data) => {
				assert.strictEqual(err, null);
				assert.strictEqual(typeof data.IPv4Address, 'string'); // Impossible to test the set values as the response is hard written in serverMockup/device.GetNetworkDefaultGateway.xml
				assert.strictEqual(typeof data.IPv6Address, 'string');
				done();
			});
		});
	});

	describe('getDNS', () => {
		it('should return a DNSInformation', (done) => {
			cam.getDNS((err, data) => {
				assert.strictEqual(err, null);
				assert.strictEqual(data.fromDHCP, false); // Values defined in serverMockup/device.GetDNS.xml
				assert.ok(Array.isArray(data.DNSManual));
				assert.strictEqual(data.DNSManual[0].type, 'IPv4');
				assert.strictEqual(data.DNSManual[0].IPv4Address, '4.4.4.4');
				assert.strictEqual(data.DNSManual[1].type, 'IPv4');
				assert.strictEqual(data.DNSManual[1].IPv4Address, '8.8.8.8');
				done();
			});
		});
	});

	describe('setDNS', () => {
		it('should set IPv4 address and return a DNSInformation', (done) => {
			cam.setDNS({
				fromDHCP: false,
				DNSManual: [
					{
						type: 'IPv4',
						IPv4Address: '5.5.5.5',
					},
					{
						type: 'IPv4',
						IPv4Address: '9.9.9.9',
					}
				]
			}, (err, data) => {
				assert.strictEqual(err, null);
				assert.ok(Array.isArray(data.DNSManual)); // Impossible to test the set values as the response is hard written in serverMockup/device.GetNetworkDefaultGateway.xml
				done();
			});
		});
		it('should set IPv6 address and return a DNSInformation', (done) => {
			cam.setDNS({
				fromDHCP: false,
				DNSManual: [
					{
						type: 'IPv6',
						IPv6Address: '2001:4860:4860::8888',
					},
					{
						type: 'IPv6',
						IPv6Address: '2001:4860:4860::8844',
					}
				]
			}, (err, data) => {
				assert.strictEqual(err, null);
				assert.ok(Array.isArray(data.DNSManual)); // Impossible to test the set values as the response is hard written in serverMockup/device.GetNetworkDefaultGateway.xml
				done();
			});
		});
	});

	describe('getDiscoveryMode / setDiscoveryMode', () => {
		it('getDiscoveryMode should return the mode', (done) => {
			cam.getDiscoveryMode((err, mode) => {
				assert.strictEqual(err, null);
				assert.ok(['Discoverable', 'NonDiscoverable'].includes(mode));
				assert.strictEqual(cam.discoveryMode, mode);
				done();
			});
		});
		if (synthTest) {
			it('setDiscoveryMode should send the mode', (done) => {
				const request = cam._request;
				let body;
				cam._request = function(options, callback) {
					body = options.body;
					return request.call(this, options, callback);
				};
				cam.setDiscoveryMode('NonDiscoverable', (err) => {
					cam._request = request;
					assert.strictEqual(err, null);
					assert.ok(body.includes('<SetDiscoveryMode xmlns="http://www.onvif.org/ver10/device/wsdl">' +
						'<DiscoveryMode>NonDiscoverable</DiscoveryMode></SetDiscoveryMode>'));
					assert.strictEqual(cam.discoveryMode, 'NonDiscoverable');
					done();
				});
			});
		}
		it('setDiscoveryMode should give an error, without sending anything, for another value', (done) => {
			const request = cam._request;
			let sent = false;
			cam._request = function() {
				sent = true;
			};
			cam.setDiscoveryMode('off', (err) => {
				cam._request = request;
				assert.ok(err instanceof Error);
				assert.strictEqual(sent, false);
				done();
			});
		});
	});

	describe('network hardening', () => {
		if (!synthTest) {
			return;
		}
		const DEVICE = 'xmlns="http://www.onvif.org/ver10/device/wsdl"';
		const TT = 'xmlns="http://www.onvif.org/ver10/schema"';
		let bodies = [];
		let request;
		beforeEach(() => {
			bodies = [];
			request = cam._request;
			cam._request = function(options, callback) {
				bodies.push(options.body);
				return request.call(this, options, callback);
			};
		});
		afterEach(() => {
			cam._request = request;
		});
		const lastBody = () => bodies[bodies.length - 1].replace(/^.*<s:Body[^>]*>|<\/s:Body>.*$/g, '');
		// Call method with args, and check it gives an error without sending anything
		const rejects = (method, ...args) => (done) => {
			cam[method](...args, (err) => {
				assert.ok(err instanceof Error);
				assert.strictEqual(bodies.length, 0);
				done();
			});
		};

		describe('zero configuration', () => {
			it('getZeroConfiguration should return the settings, with addresses as an array', (done) => {
				cam.getZeroConfiguration((err, zc) => {
					assert.strictEqual(err, null);
					assert.deepStrictEqual(zc, { interfaceToken: 'eth0', enabled: true, addresses: ['192.168.1.11'] });
					assert.strictEqual(cam.zeroConfiguration, zc);
					done();
				});
			});
			it('setZeroConfiguration should send the interface and Enabled', (done) => {
				cam.setZeroConfiguration({ interfaceToken: 'eth0', enabled: false }, (err) => {
					assert.strictEqual(err, null);
					assert.strictEqual(lastBody(), `<SetZeroConfiguration ${DEVICE}>` +
						'<InterfaceToken>eth0</InterfaceToken><Enabled>false</Enabled></SetZeroConfiguration>');
					done();
				});
			});
			it('setZeroConfiguration should give an error without an interface',
				rejects('setZeroConfiguration', { enabled: false }));
			it('setZeroConfiguration should give an error for enabled that is not a boolean',
				rejects('setZeroConfiguration', { interfaceToken: 'eth0', enabled: 'no' }));
		});

		describe('IP address filter', () => {
			const filter = {
				type: 'Allow',
				IPv4Address: [{ address: '10.0.0.0', prefixLength: 8 }, { address: '192.168.1.5', prefixLength: 32 }],
				IPv6Address: [{ address: 'fd00::', prefixLength: 8 }],
			};
			const filterXml = `<IPAddressFilter><Type ${TT}>Allow</Type>` +
				`<IPv4Address ${TT}><Address>10.0.0.0</Address><PrefixLength>8</PrefixLength></IPv4Address>` +
				`<IPv4Address ${TT}><Address>192.168.1.5</Address><PrefixLength>32</PrefixLength></IPv4Address>` +
				`<IPv6Address ${TT}><Address>fd00::</Address><PrefixLength>8</PrefixLength></IPv6Address>` +
				'</IPAddressFilter>';

			it('getIPAddressFilter should return the filter, with arrays of addresses', (done) => {
				cam.getIPAddressFilter((err, result) => {
					assert.strictEqual(err, null);
					assert.deepStrictEqual(result, {
						type: 'Allow',
						IPv4Address: [{ address: '192.168.1.0', prefixLength: 24 }],
						IPv6Address: [],
					});
					assert.strictEqual(cam.IPAddressFilter, result);
					done();
				});
			});
			['set', 'add', 'remove'].forEach((op) => {
				const method = op + 'IPAddressFilter';
				const element = op[0].toUpperCase() + op.slice(1) + 'IPAddressFilter';
				it(`${method} should send the filter`, (done) => {
					cam[method](filter, (err) => {
						assert.strictEqual(err, null);
						assert.strictEqual(lastBody(), `<${element} ${DEVICE}>${filterXml}</${element}>`);
						done();
					});
				});
			});
			it('setIPAddressFilter should send just the type for an empty filter', (done) => {
				cam.setIPAddressFilter({ type: 'Deny' }, (err) => {
					assert.strictEqual(err, null);
					assert.strictEqual(lastBody(), `<SetIPAddressFilter ${DEVICE}><IPAddressFilter><Type ${TT}>Deny</Type>` +
						'</IPAddressFilter></SetIPAddressFilter>');
					done();
				});
			});
			it('should give an error for another type', rejects('setIPAddressFilter', { type: 'Block' }));
			it('should give an error for an address without a prefix length',
				rejects('addIPAddressFilter', { type: 'Allow', IPv4Address: [{ address: '10.0.0.1' }] }));
			it('should give an error for an IPv4 prefix length over 32',
				rejects('removeIPAddressFilter', { type: 'Allow', IPv4Address: [{ address: '10.0.0.1', prefixLength: 33 }] }));
		});

		describe('dynamic DNS', () => {
			it('getDynamicDNS should return the settings', (done) => {
				cam.getDynamicDNS((err, info) => {
					assert.strictEqual(err, null);
					assert.deepStrictEqual(info, { type: 'NoUpdate' });
					assert.strictEqual(cam.dynamicDNS, info);
					done();
				});
			});
			it('setDynamicDNS should send only what it is given', (done) => {
				cam.setDynamicDNS({ type: 'NoUpdate' }, (err) => {
					assert.strictEqual(err, null);
					assert.strictEqual(lastBody(), `<SetDynamicDNS ${DEVICE}><Type>NoUpdate</Type></SetDynamicDNS>`);
					done();
				});
			});
			it('setDynamicDNS should send a name and TTL', (done) => {
				cam.setDynamicDNS({ type: 'ClientUpdates', name: 'cam1.example.com', TTL: 'PT1H' }, (err) => {
					assert.strictEqual(err, null);
					assert.strictEqual(lastBody(), `<SetDynamicDNS ${DEVICE}><Type>ClientUpdates</Type>` +
						'<Name>cam1.example.com</Name><TTL>PT1H</TTL></SetDynamicDNS>');
					done();
				});
			});
			it('setDynamicDNS should give an error for another type', rejects('setDynamicDNS', { type: 'Off' }));
		});

		describe('setNetworkProtocols', () => {
			it('should send each protocol, with one or more ports', (done) => {
				cam.setNetworkProtocols([
					{ name: 'HTTP', enabled: false, port: 80 },
					{ name: 'HTTPS', enabled: true, port: [443, 8443] },
				], (err) => {
					assert.strictEqual(err, null);
					assert.strictEqual(lastBody(), `<SetNetworkProtocols ${DEVICE}>` +
						`<NetworkProtocols><Name ${TT}>HTTP</Name><Enabled ${TT}>false</Enabled><Port ${TT}>80</Port></NetworkProtocols>` +
						`<NetworkProtocols><Name ${TT}>HTTPS</Name><Enabled ${TT}>true</Enabled><Port ${TT}>443</Port>` +
						`<Port ${TT}>8443</Port></NetworkProtocols></SetNetworkProtocols>`);
					done();
				});
			});
			it('should take a single protocol', (done) => {
				cam.setNetworkProtocols({ name: 'RTSP', enabled: true, port: 554 }, (err) => {
					assert.strictEqual(err, null);
					assert.ok(lastBody().includes(`<Name ${TT}>RTSP</Name>`));
					done();
				});
			});
			it('should give an error for another protocol', rejects('setNetworkProtocols', [{ name: 'FTP', enabled: false, port: 21 }]));
			it('should give an error for a port out of range', rejects('setNetworkProtocols', [{ name: 'HTTP', enabled: true, port: 70000 }]));
			it('should give an error for no protocols', rejects('setNetworkProtocols', []));
		});

		describe('setNetworkInterfaces', () => {
			it('should turn IPv6 off without a manual address', (done) => {
				cam.setNetworkInterfaces({
					interfaceToken: 'eth0',
					networkInterface: { enabled: true, IPv6: { enabled: false } },
				}, (err) => {
					assert.strictEqual(err, null);
					assert.ok(lastBody().includes(`<IPv6 ${TT}><Enabled>false</Enabled></IPv6>`));
					done();
				});
			});
		});
	});

	describe('setSystemFactoryDefault', () => {
		it('should request a soft factory default', (done) => {
			cam.setSystemFactoryDefault((err) => {
				assert.strictEqual(err, null);
				done();
			});
		});
		it('should request a hard factory default', (done) => {
			cam.setSystemFactoryDefault(true, (err) => {
				assert.strictEqual(err, null);
				done();
			});
		});
	});

	describe('getUsers', () => {
		it('should return a list of user', (done) => {
			cam.getUsers((err, data) => {
				assert.strictEqual(err, null);
				assert.ok(Array.isArray(data));
				assert.strictEqual(data[0].username, 'admin');
				assert.strictEqual(data[0].password, 'admin');
				assert.strictEqual(data[0].userLevel, 'Administrator');
				done();
			});
		});
	});

	describe('device service requests before getCapabilities', () => {
		it('go to the path the Cam was given', (done) => {
			const http = require('http');
			const camera = new onvif.Cam({
				hostname: process.env.HOSTNAME || 'localhost',
				username: process.env.USERNAME || 'admin',
				password: process.env.PASSWORD || '9999',
				port: process.env.PORT ? parseInt(process.env.PORT) : 10101,
				path: '/onvif/device_service',
				autoconnect: false,
			});
			const request = http.request;
			const paths = [];
			http.request = function(options, ...rest) {
				paths.push(options.path);
				return request.call(this, options, ...rest);
			};
			camera.getUsers((err) => {
				http.request = request;
				assert.deepStrictEqual(paths, ['/onvif/device_service']);
				assert.strictEqual(camera.uri, undefined);
				assert.strictEqual(err, null);
				done();
			});
		});
	});

	describe('createUsers', () => {
		it('should create users', (done) => {
			cam.createUsers([
				{
					username: 'username1',
					password: 'password1',
					userLevel: 'User',
				},
				{
					username: 'username2',
					password: 'password2',
					userLevel: 'User',
				},
			], (err, data) => {
				assert.strictEqual(err, null);
				assert.ok(Array.isArray(data));
				done();
			});
		});
	});

	describe('setUsers', () => {
		// Capture the request body sent to the device
		const capture = (fn) => {
			const request = cam._request;
			let body = null;
			cam._request = function(options, callback) {
				body = options.body;
				return request.call(this, options, callback);
			};
			return new Promise((resolve) => fn((err, data) => {
				cam._request = request;
				resolve({ err, data, body });
			}));
		};

		it('should set several users', async () => {
			const { err, data, body } = await capture((cb) => cam.setUsers([
				{ username: 'username1', password: 'password1', userLevel: 'User' },
				{ username: 'username2', userLevel: 'Operator' },
			], cb));
			assert.strictEqual(err, null);
			assert.strictEqual(data, null);
			assert.strictEqual(body.split('<User>').length - 1, 2);
			assert.ok(body.includes('>password1</Password>'));
		});

		it('should set the level without a password', async () => {
			const { err, data, body } = await capture((cb) => cam.setUsers([
				{ username: 'username1', userLevel: 'Operator' },
			], cb));
			assert.strictEqual(err, null);
			assert.strictEqual(data, null);
			assert.ok(body.includes('<SetUser '));
			assert.ok(body.includes('>username1</Username>'));
			assert.ok(body.includes('>Operator</UserLevel>'));
			assert.ok(!body.includes('<Password xmlns="http://www.onvif.org/ver10/schema"'));
		});

		it('should send and escape a password if given', async () => {
			const { err, body } = await capture((cb) => cam.setUsers([
				{ username: 'a&b', password: 'p<w>"\'&', userLevel: 'User' },
			], cb));
			assert.strictEqual(err, null);
			assert.ok(body.includes('>a&amp;b</Username>'));
			assert.ok(body.includes('>p&lt;w&gt;&quot;&apos;&amp;</Password>'));
		});

		it('should not read the users afterwards', async () => {
			const getUsers = cam.getUsers;
			let called = false;
			cam.getUsers = () => { called = true; };
			const { err } = await capture((cb) => cam.setUsers([
				{ username: cam.username, userLevel: 'Operator' },
			], cb));
			cam.getUsers = getUsers;
			assert.strictEqual(err, null);
			assert.strictEqual(called, false);
		});

		it('should keep the current password if none is given', async () => {
			const password = cam.password;
			await capture((cb) => cam.setUsers([{ username: cam.username, userLevel: 'Operator' }], cb));
			assert.strictEqual(cam.password, password);
		});

		it('should use a new password for the current user', async () => {
			const password = cam.password;
			await capture((cb) => cam.setUsers([
				{ username: cam.username, password: 'newpass', userLevel: 'Administrator' },
			], cb));
			assert.strictEqual(cam.password, 'newpass');
			cam.password = password;
		});

		it('should reject a user with no username or level', (done) => {
			cam.setUsers([{ username: 'username1' }], (err, data) => {
				assert.ok(err instanceof Error);
				assert.strictEqual(data, null);
				done();
			});
		});
	});

	describe('deleteUsers', () => {
		it('should delete users', (done) => {
			cam.deleteUsers([
				{
					username: 'username1',
					password: 'password1',
					userLevel: 'User',
				},
				'username2',
			], (err, data) => {
				assert.strictEqual(err, null);
				assert.ok(Array.isArray(data));
				done();
			});
		});
	});
	describe('SendAuxiliaryCommand', () => {
		it('should send auxiliary command', (done) => {
			cam.sendAuxiliaryCommand({
				data: "tt:Wiper|On"
			}, (err) => {
				assert.strictEqual(err, null);
				done();
			});
		});
	});
});
