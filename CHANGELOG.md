# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.8.0-26] - 2026-12-22

### Removed
- The `uuid` and `js-yaml` overrides in `package.json`, which are no longer needed: no package uses `uuid`, and the
  `js-yaml` 3 that nyc's config loader now gets has no advisory

### Fixed
- A request to a service the device doesn't have (one that isn't in the addresses from `getCapabilities()` or
  `getServices()`), e.g. `getEventBrokers()` on a device with no events service, returns the error
  `ONVIF service not supported by the device: <service>` without sending anything. It was sent to an invalid path, the
  service's name, so it failed with a misleading `HTTP Error 400 Bad Request` or a timeout

## [0.8.0-25] - 2026-12-09

### Added
- `getDiscoveryMode()` and `setDiscoveryMode(mode)`, to see and change whether the device answers WS-Discovery probes
  and sends Hello / Bye messages (`'Discoverable'` or `'NonDiscoverable'`). Other discovery protocols, such as Bonjour,
  aren't part of ONVIF
- Device calls to turn off what a device doesn't need: `getZeroConfiguration()` / `setZeroConfiguration()` (link-local
  addresses), `getIPAddressFilter()`, `setIPAddressFilter()`, `addIPAddressFilter()` and `removeIPAddressFilter()`,
  `getDynamicDNS()` / `setDynamicDNS()`, and `setNetworkProtocols()` to turn HTTP, HTTPS or RTSP on or off and set their
  ports. Each returns an error, without sending anything, if its argument is invalid

### Changed
- `setNetworkInterfaces()` sends an interface's manual address, `DHCP` and `AcceptRouterAdvert` only if they are given, so
  IPv6 can be turned off with `IPv6: {enabled: false}`. It sent `undefined` for a missing `DHCP` or
  `AcceptRouterAdvert`, and threw without a manual address

## [0.8.0-24] - 2026-12-01

### Changed
- `createOSD()` and `setOSD()` make the OSD's text persistent (`IsPersistentText="true"`) unless the new
  `persistentText` option is `false`. They always sent `false`, so a device could drop the text when it restarted: an
  Avigilon (firmware 5.42) then fails to create the empty plain text OSD and doesn't start streaming at all

## [0.8.0-23] - 2026-11-21

### Added
- Advanced Security calls to change the keystore: `createRSAKeyPair()`, `createECCKeyPair()`, `getKeyStatus()`,
  `deleteKey()`, `createPKCS10CSR()`, `createSelfSignedCertificate()`, `uploadCertificate()`,
  `uploadCertificateWithPrivateKeyInPKCS12()`, `deleteCertificate()`, `createCertificationPath()`,
  `deleteCertificationPath()`, `createCertPathValidationPolicy()`, `getCertPathValidationPolicy()` and
  `deleteCertPathValidationPolicy()`, e.g. to upload an MQTT broker's CA and make the policy `addEventBroker()`'s
  `certPathValidationPolicyID` needs, or to give the device a client certificate from a CSR
- Advanced Security calls for the certificates the device's TLS (HTTPS) server uses: `getAssignedServerCertificates()`,
  `addServerCertificateAssignment()`, `removeServerCertificateAssignment()` and `replaceServerCertificateAssignment()`
- The Device Management service's certificate calls, for devices without Advanced Security (e.g. Axis):
  `getCertificates()`, `getCACertificates()`, `getCertificatesStatus()`, `setCertificatesStatus()`,
  `getClientCertificateMode()`, `setClientCertificateMode()`, `createCertificate()`, `getPkcs10Request()`,
  `loadCertificates()`, `loadCACertificates()`, `loadCertificateWithPrivateKey()`, `getCertificateInformation()` and
  `deleteCertificates()`
- Certificates, keys and PKCS#12 files can be given as PEM, base64 DER or a Buffer. Each call that needs an argument
  returns an error, without sending anything, if it is missing

### Fixed
- `getServices()` records each service's address in `uri` whatever `media` is set to. With
  `media: 'ver10'` or `'ver20'` it recorded none, leaving only those from `getCapabilities()`,
  which has no Media2 service, so with `'ver20'` every Media2 call went to the path `media2` and
  failed (e.g. HTTP 400 from an Axis camera). It also meant a camera with `media` set and
  `autoconnect` on didn't get its profiles and video sources on connecting, as that needs the
  Media address. Finding Media2 still only turns on `media2Support` when `media` isn't set
- A request to the device service (e.g. `getUsers()`, `setUsers()`, `getNetworkInterfaces()`)
  made before `getCapabilities()` or `getServices()`, e.g. with `autoconnect: false`, goes to
  the Cam's `path`. It went to the path `device`, which devices reject, e.g. with an HTTP 400
  HTML page

## [0.8.0-22] - 2026-11-19

### Added
- `deleteEventBroker()` deletes the MQTT event broker with an address (`url`), so a broker can
  be changed by deleting it and adding it again, as the address must be unique on the device.
  A broker from `getEventBrokers()` can be passed as it is

## [0.8.0-21] - 2026-11-18

### Added
- `getEventBrokers()` returns the device's MQTT event brokers (or, with `url`, the one with
  that address) with the same names `addEventBroker()` takes, so one can be read, changed and
  added again, plus its connection `status`. The device never returns the password
- `addEventBroker()` takes `certificateID` (the client certificate the device presents to the
  broker) and `certPathValidationPolicyID` (the CAs it trusts for the broker's certificate),
  both optional, for `mqtts` and `wss`

### Changed
- `AddEventBroker()` is renamed `addEventBroker()`, to match the other methods. The old name
  has been removed

### Fixed
- `addEventBroker()` sends the QoS as `QoS`, as the schema has it, not `Qos`, and sends a QoS
  of 0, which was left out
- `addEventBroker()` sends `username` and `password` each if it is given: a password was sent
  only with a user name, and a user name without a password was sent with `<Password>undefined`
- `addEventBroker()` XML-escapes its values, so a password containing `&` or `<` is sent correctly
- `addEventBroker()` wraps a `publishFilter` or `metadataFilter` that is a topic expression,
  e.g. `tns1:RuleEngine//.`, in a `TopicExpression` with the ConcreteSet dialect, as the schema
  needs. A filter starting with `<` is still sent as it is

## [0.8.0-20] - 2026-11-17

### Changed
- `setUsers()` matches the ONVIF schema: each user needs a `username` and `userLevel`, and the
  `password` is optional and left out of the request if it isn't given, so a level can be
  changed without sending the password. The schema doesn't say what a device does without
  one, so check each device model keeps the password. SetUser doesn't create users: a device
  returns a fault (`ter:UsernameMissing`) for one that doesn't exist
- `setUsers()` no longer reads the user list afterwards, and returns no data: call
  `getUsers()` if you need it. Only an Administrator can call GetUsers, so it failed once the
  current user had lowered its own level, and `setUsers()` returned an error although the
  change was made. It no longer waits 2 seconds after changing the current user

### Fixed
- `setUsers()` XML-escapes usernames, passwords and levels, so a password containing `&` or
  `<` is sent correctly

## [0.8.0-19] - 2026-11-16

### Added
- Advanced Security service: `hasAdvancedSecurity()`, `getAdvancedSecurityCapabilities()`,
  `getAllCertificates()`, `getCertificate()`, `getAllKeys()`, `getAllCertificationPaths()`,
  `getCertificationPath()` and `getAllCertPathValidationPolicies()`, to find the certificates a
  device has (including any loaded manually) and their IDs, e.g. for `AddEventBroker`. Certificates
  include their subject, issuer, validity and fingerprint. The service's address comes from
  GetServices, which is called if it hasn't been already

## [0.8.0-18] - 2026-11-06

### Fixed
- HTTP Digest auth: after a 401 the request is retried with the Digest credentials once, and only
  the retry's response is returned. The 401 was also returned to the callback first, so the caller
  saw `HTTP Error 401 Unauthorized` and then the real result, and with the wrong password the
  request was retried for ever

## [0.8.0-17] - 2026-11-04

### Fixed
- A SOAP Fault is returned as `ONVIF SOAP Fault: <reason>: <detail>` whatever the HTTP status.
  SOAP 1.2 sends faults with HTTP 400 or 500, so they were reported as just
  `HTTP Error 400 Bad Request`, without the reason the device gave

## [0.8.0-16] - 2026-11-04

### Fixed
- `setVideoEncoderConfiguration()` sends numeric values of 0 (e.g. `quality`, `bitrateLimit`,
  `govLength`), which were left out of the request. Missing, `null` or empty values are still
  left out
- `setVideoEncoderConfiguration()` returns the request error on a network error or timeout,
  rather than throwing a `TypeError` (which left the promise unsettled), and returns a SOAP
  fault rather than reporting it as a wrong response

## [0.8.0-15] - 2026-10-30

### Changed
- The discovery tests are skipped unless `TEST_DISCOVERY` is set, as they probe the real
  network and fail if there are any ONVIF devices on it

### Fixed
- `getStatus()` always returns `utcTime` as a `Date`, or `undefined` if it can't be read.
  It should be an `xs:dateTime`, but some cameras send epoch seconds (or ms), which
  were returned as a number, and a dateTime with an offset was returned as a string

## [0.8.0-14] - 2026-09-16

### Fixed
- `getSystemDateAndTime()` now recalculates `timeShift` on every call instead of only
  the first. Previously, if the device's clock drifted, was NTP-corrected, or the
  device rebooted after the first calculation, `timeShift` stayed stale for the life
  of the `Cam` object and every subsequent WS-Security-authenticated request would
  keep failing (seen as persistent 400 errors) until a new `Cam` was created.

## [0.8.0-13] - 2026-08-30

### Fixed
- Media/OSD operations
    - Spelling of `videoSourceConfigurationToken`
    - Don't test for `options.fontColor.X` etc as 0 is a valid value

## [0.8.0-12] - 2026-06-21

### Added
- Add support for AddEventBroker()

## [0.8.0-11] - 2026-04-17

### Fixed
- Fix tests

## [0.8.0-10] - 2025-06-26

### Changed
- Remove some odd workarounds in the PTZ commands that don't work with our cameras

## [0.8.0-9] - 2025-06-09

### Fixed
- Support xs:duration string for PTZ Continuous Move

## [0.8.0-8] - 2025-06-06

### Fixed
- error handling in getAudio*() functions

## [0.8.0-7] - 2025-06-02

### Added
- PTZ getNode()
- PTZ getConfiguration()
- PTZ getCompatibleConfigurations()

### Fixed
- PTZ getConfigurationOptions() should take an options object and not just a token

## [0.8.0-6] - 2025-05-16

### Fixed
- Include error message text when reporting http errors


## [0.8.0-5] - 2025-05-16

### Added
- Explicit control to force use of media ver10 or ver20 rather that adapting to what the camera supports.  We need this as we only want ver10 data to present on the high side

## [0.8.0-4] - 2025-05-13

### Added
- getCompatibleAudioEncoderConfigurations()
- getCompatibleAudioOutputConfigurations()
- getCompatibleAudioSourceConfigurations()
- getCompatibleMetadataConfigurations()
- getCompatibleVideoSourceConfigurations()
- getCompatibleVideoEncoderConfigurations() 

## [0.8.0-3] - 2025-05-13

### Added
- getAudioOutputConfigurationOptions()
- 

## [0.8.0-2] - 2025-04-23

### Fixed
- Issue with configuration tokens in added methods 

## [0.8.0-1] - 2025-04-22

### Added
- Added missing functions needed to generate the data required for onboarding
    - getVideoSourceConfigurationOptions()
    - getAudioSourceConfigurationOptions()
    - getMetadataConfigurations()
    - getMetadataConfigurationOptions()

### Fixed
- getAudioEncoderConfigurationOptions() to take options rather that just a token

[Unreleased]: https://github.com/ConfiguredThings/onvif/compare/v0.8.0-26...HEAD
[0.8.0-26]: https://github.com/ConfiguredThings/onvif/compare/v0.8.0-25...v0.8.0-26
[0.8.0-25]: https://github.com/ConfiguredThings/onvif/compare/v0.8.0-24...v0.8.0-25
[0.8.0-24]: https://github.com/ConfiguredThings/onvif/compare/v0.8.0-23...v0.8.0-24
[0.8.0-23]: https://github.com/ConfiguredThings/onvif/compare/v0.8.0-22...v0.8.0-23
[0.8.0-22]: https://github.com/ConfiguredThings/onvif/compare/v0.8.0-21...v0.8.0-22
[0.8.0-21]: https://github.com/ConfiguredThings/onvif/compare/v0.8.0-20...v0.8.0-21
[0.8.0-20]: https://github.com/ConfiguredThings/onvif/compare/v0.8.0-19...v0.8.0-20
[0.8.0-19]: https://github.com/ConfiguredThings/onvif/compare/v0.8.0-18...v0.8.0-19
[0.8.0-18]: https://github.com/ConfiguredThings/onvif/compare/v0.8.0-17...v0.8.0-18
[0.8.0-17]: https://github.com/ConfiguredThings/onvif/compare/v0.8.0-16...v0.8.0-17
[0.8.0-16]: https://github.com/ConfiguredThings/onvif/compare/v0.8.0-15...v0.8.0-16
[0.8.0-15]: https://github.com/ConfiguredThings/onvif/compare/v0.8.0-14...v0.8.0-15
[0.8.0-14]: https://github.com/ConfiguredThings/onvif/compare/v0.8.0-13...v0.8.0-14
[0.8.0-13]: https://github.com/ConfiguredThings/onvif/compare/v0.8.0-12...v0.8.0-13
[0.8.0-12]: https://github.com/ConfiguredThings/onvif/compare/v0.8.0-11...v0.8.0-12
[0.8.0-11]: https://github.com/ConfiguredThings/onvif/compare/v0.8.0-10...v0.8.0-11
[0.8.0-10]: https://github.com/ConfiguredThings/onvif/compare/v0.8.0-9...v0.8.0-10
[0.8.0-9]: https://github.com/ConfiguredThings/onvif/compare/v0.8.0-8...v0.8.0-9
[0.8.0-8]: https://github.com/ConfiguredThings/onvif/compare/v0.8.0-7...v0.8.0-8
[0.8.0-7]: https://github.com/ConfiguredThings/onvif/compare/v0.8.0-6...v0.8.0-7
[0.8.0-6]: https://github.com/ConfiguredThings/onvif/compare/v0.8.0-5...v0.8.0-6
[0.8.0-5]: https://github.com/ConfiguredThings/onvif/compare/v0.8.0-4...v0.8.0-5
[0.8.0-4]: https://github.com/ConfiguredThings/onvif/compare/v0.8.0-3...v0.8.0-4
[0.8.0-3]: https://github.com/ConfiguredThings/onvif/compare/v0.8.0-2...v0.8.0-3
[0.8.0-2]: https://github.com/ConfiguredThings/onvif/compare/v0.8.0-1...v0.8.0-2
[0.8.0-1]: https://github.com/ConfiguredThings/onvif/compare/v0.8.0...v0.8.0-1


## [0.8.0] Upstream master
- 0.6.6 A lot of fixes (@RogerHardiman). Stable and tested, next step for new version
- 0.6.5 Add MEDIA2 support, Profile T and GetServices XAddrs support for H265 cameras. Add support for HTTPS. Add Discovery.on('error') to examples. 
     Add flag to only send Zoom, or only send Pan/Tilt for some broken cameras (Sony XP1 Xiongmai). Fix bug in GetServices. Improve setNTP command. 
     API changed on getNetworkInterfaces and other methods that could return an Array or a Single Item. We now return an Array in all cases. 
     Add example converting library so it uses Promises with Promisify. Enable 3702 Discovery on Windows for MockServer. Add MockServer test cases)
- 0.6.1 Workaround for cams that don't send date-time
- 0.6.0 Refactor modules for proper import in electron-based environment
- 0.5.5 Added ptz.`gotoHomePosition`, ptz.`setHomePosition`. Fixed exceptions in ptz.`getConfigurations` and utils.`parseSOAPString`. 
     Added tests for ptz.`setPreset`, ptz.`removePreset`, ptz.`gotoHomePosition`, and ptz.`setHomePosition`.
- 0.5.4 Bumped for NPM.
- 0.5.3 Some fixes. Tests
- 0.5.2 `preserveAddress` property for NAT devices, discovery with multiple network interfaces (@Climax777)
- 0.5.1 Critical bugfix in SOAP-auth for some cams
- 0.5.0 Profile G support (@RogerHardiman), proper SOAP auth, nodejs support >= 0.12
- 0.4.2 Bugfixes
- 0.4.1 Improved discovery (@sousandrei, @RogerHardiman)
- 0.4.0 Encoder support (@chriswiggins), Imaging service (@EastL)
- 0.3.1 EventEmitter-based events
- 0.3.0 Refactoring, documentation, event service basics
- 0.2.7 WS-Discovery
